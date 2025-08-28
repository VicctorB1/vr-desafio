const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { connect } = require('./rabbitmq');
const { v4: uuidv4 } = require('uuid');
const { startConsumer, startStatusUpdater } = require('./consumer');

const app = express();
app.use(cors({ origin: ["http://localhost:4200", "http://127.0.0.1:4200"] }));
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:4200", "http://127.0.0.1:4200"],
    methods: ["GET", "POST"]
  }
});

const port = 3000;
const messageStatus = new Map();

app.use(express.json());

let rabbitmqChannel;

connect().then(({ channel }) => {
    rabbitmqChannel = channel;
    startConsumer(channel, messageStatus);
    startStatusUpdater(channel, messageStatus, (statusUpdate) => {
      io.emit('status-update', statusUpdate);
    });
}).catch(console.error);

io.on('connection', (socket) => {
  console.log('Client connected via Socket.IO');
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

app.post('/api/notificar', (req, res) => {
    if (!rabbitmqChannel) {
        return res.status(503).send({ error: 'Serviço indisponível. Conexão com o broker de mensagens não estabelecida.' });
    }

    const { mensagemId, conteudoMensagem } = req.body;

    if (!conteudoMensagem) {
        return res.status(400).send('A mensagem não pode ser vazia.');
    }

    const id = mensagemId || uuidv4();
    const queueName = 'fila.notificacao.entrada.victor-sarmento';
    const msg = {
        mensagemId: id,
        conteudoMensagem: conteudoMensagem
    };

    try {
        rabbitmqChannel.assertQueue(queueName, { durable: true });
        rabbitmqChannel.sendToQueue(queueName, Buffer.from(JSON.stringify(msg)), { persistent: true });
        
        messageStatus.set(id, 'PENDENTE');
        console.log(`[x] Mensagem enviada para a fila '${queueName}': ${JSON.stringify(msg)}`);
        
        res.status(202).send({ mensagemId: id, status: 'Mensagem recebida e pendente de processamento.' });
    } catch (error) {
        console.error('Erro ao publicar mensagem no RabbitMQ:', error);
        res.status(500).send({ error: 'Falha ao processar a mensagem.' });
    }
});

app.get('/api/status/:mensagemId', (req, res) => {
    const { mensagemId } = req.params;
    const status = messageStatus.get(mensagemId);

    if (!status) {
        return res.status(404).send({ error: 'Mensagem não encontrada.' });
    }

    res.status(200).send({ mensagemId, status });
});

app.get('/', (req, res) => {
    res.send('Hello World!');
});

server.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
