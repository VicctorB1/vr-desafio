import { Component } from '@angular/core';
import { NotificacaoComponent } from './notificacao/notificacao';

@Component({
  selector: 'app-root',
  imports: [NotificacaoComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
