import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { ApiService } from '../services/api.service';
import { WebSocketService } from '../services/websocket.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Notificacao {
  mensagemId: string;
  conteudoMensagem: string;
  status: string;
}

@Component({
  selector: 'app-notificacao',
  templateUrl: './notificacao.html',
  styleUrls: ['./notificacao.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class NotificacaoComponent implements OnInit, OnDestroy {
  conteudoMensagem: string = '';
  notificacoes: Notificacao[] = [];
  private statusSubscription: Subscription | undefined;

  constructor(
    private apiService: ApiService,
    private webSocketService: WebSocketService,
    private cdr: ChangeDetectorRef
  ) { }

  trackByFn(index: number, item: Notificacao): string {
    return item.mensagemId;
  }

  ngOnInit() {
    this.statusSubscription = this.webSocketService.statusUpdate.subscribe((statusUpdate: any) => {
      const index = this.notificacoes.findIndex(n => n.mensagemId === statusUpdate.mensagemId);
      if (index !== -1) {
        this.notificacoes = this.notificacoes.map((notificacao, i) => {
          if (i === index) {
            return { ...notificacao, status: statusUpdate.status };
          }
          return notificacao;
        });

        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy() {
    if (this.statusSubscription) {
      this.statusSubscription.unsubscribe();
    }
  }

  enviarNotificacao() {
    if (this.conteudoMensagem.trim()) {
      const notificacao: Notificacao = {
        mensagemId: uuidv4(),
        conteudoMensagem: this.conteudoMensagem,
        status: 'AGUARDANDO PROCESSAMENTO'
      };

      this.notificacoes = [...this.notificacoes, notificacao];
      this.conteudoMensagem = '';

      this.apiService.sendMessage(notificacao.mensagemId, notificacao.conteudoMensagem).subscribe({
        next: (res) => {
          console.log('Notificação enviada com sucesso', res);
        },
        error: (err) => {
          console.error('Erro ao enviar notificação', err);
          const index = this.notificacoes.findIndex(n => n.mensagemId === notificacao.mensagemId);
          if (index !== -1) {
            this.notificacoes = this.notificacoes.map((n, i) => {
              if (i === index) {
                return { ...n, status: 'ERRO AO ENVIAR' };
              }
              return n;
            });
            this.cdr.detectChanges();
          }
        }
      });
    }
  }
}
