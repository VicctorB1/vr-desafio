const { connect } = require('./rabbitmq');

const entradaQueue = 'fila.notificacao.entrada.victor-sarmento';
const statusQueue = 'fila.notificacao.status.victor-sarmento';

async function startConsumer(channel, messageStatus) {
    try {
        await channel.assertQueue(entradaQueue, { durable: true });
        await channel.assertQueue(statusQueue, { durable: true });
        
        console.log(`[*] Aguardando mensagens na fila '${entradaQueue}'.`);

        channel.consume(entradaQueue, async (msg) => {
            if (msg !== null) {
                const message = JSON.parse(msg.content.toString());
                console.log(`[.] Mensagem recebida: ${JSON.stringify(message)}`);
                
                try {
                    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

                    const success = Math.random() > 0.2;
                    const status = success ? 'PROCESSADO_SUCESSO' : 'FALHA_PROCESSAMENTO';

                    const statusMessage = {
                        mensagemId: message.mensagemId,
                        status: status
                    };

                    channel.sendToQueue(statusQueue, Buffer.from(JSON.stringify(statusMessage)), { persistent: true });
                    console.log(`[v] Status enviado para a fila '${statusQueue}': ${JSON.stringify(statusMessage)}`);

                    channel.ack(msg);
                } catch (error) {
                    console.error('Erro ao processar mensagem:', error);
                    channel.nack(msg, false, false);
                }
            }
        }, {
            noAck: false
        });
    } catch (error) {
        console.error('Erro ao iniciar o consumidor:', error);
    }
}

async function startStatusUpdater(channel, messageStatus, broadcast) {
    try {
        await channel.assertQueue(statusQueue, { durable: true });

        console.log(`[*] Aguardando atualizações de status na fila '${statusQueue}'.`);

        channel.consume(statusQueue, (msg) => {
            if (msg !== null) {
                try {
                    const statusUpdate = JSON.parse(msg.content.toString());
                    messageStatus.set(statusUpdate.mensagemId, statusUpdate.status);
                    console.log(`[i] Status da mensagem '${statusUpdate.mensagemId}' atualizado para '${statusUpdate.status}'.`);
                    
                    broadcast(statusUpdate);

                    channel.ack(msg);
                } catch (error) {
                    console.error('Erro ao atualizar status:', error);
                    channel.nack(msg, false, false);
                }
            }
        }, {
            noAck: false
        });
    } catch (error) {
        console.error('Erro ao iniciar o atualizador de status:', error);
    }
}

module.exports = { startConsumer, startStatusUpdater };
