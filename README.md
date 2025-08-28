# Desafio VR - Sistema de Notificações

Sistema de notificações em tempo real utilizando Angular, Node.js, Express.js, RabbitMQ e Socket.IO.

## 🚀 Funcionalidades

- ✅ Envio de mensagens via frontend Angular
- ✅ Processamento assíncrono via RabbitMQ
- ✅ Atualização de status em tempo real com Socket.IO
- ✅ Interface reativa com detecção de mudanças

## 🛠️ Tecnologias Utilizadas

### Frontend
- **Angular 20** - Framework frontend
- **TypeScript** - Linguagem de programação
- **Socket.IO Client** - Comunicação em tempo real
- **RxJS** - Programação reativa
- **UUID** - Geração de IDs únicos

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Socket.IO** - WebSockets em tempo real
- **RabbitMQ (amqplib)** - Message broker
- **CORS** - Cross-origin resource sharing

## 📁 Estrutura do Projeto

```
desafio-vr/
├── backend/
│   ├── src/
│   │   ├── app.js          # Servidor Express e Socket.IO
│   │   ├── rabbitmq.js     # Conexão com RabbitMQ
│   │   └── consumer.js     # Consumidores de filas
│   └── package.json
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── services/   # ApiService, WebSocketService
│   │       └── notificacao/ # NotificacaoComponent
│   └── package.json
└── README.md
```

## 🏃‍♂️ Como Executar

### Pré-requisitos
- Node.js 18+
- Angular CLI
- Acesso ao RabbitMQ (CloudAMQP configurado)

### Backend
```bash
cd backend
npm install
node src/app.js
```

### Frontend
```bash
cd frontend
npm install
ng serve
```

## 🔄 Fluxo de Funcionamento

1. **Envio**: Frontend envia mensagem via API REST
2. **Enfileiramento**: Backend coloca mensagem na fila RabbitMQ
3. **Processamento**: Consumer processa mensagem assincronamente
4. **Status**: Status é atualizado via WebSocket em tempo real
5. **UI**: Interface é atualizada automaticamente

## ✨ Destaques Técnicos

- **Comunicação Reativa**: Socket.IO + RxJS para updates em tempo real
- **Tratamento de Erros**: Try-catch em pontos críticos
- **Detecção de Mudanças**: NgZone + ChangeDetectorRef para UI responsiva
- **Arquitetura Desacoplada**: Frontend e Backend independentes
- **Message Broker**: RabbitMQ para processamento assíncrono confiável

## 🎯 Requisitos Atendidos

- ✅ Funcionalidade completa (envio, processamento, status)
- ✅ RabbitMQ configurado (produtores e consumidores)
- ✅ Estrutura organizada (services, components, módulos)
- ✅ Tratamento de erros básico
- ✅ Código limpo e legível
- ✅ Angular com componentes e comunicação reativa
- ✅ Node.js com APIs RESTful e async/await
