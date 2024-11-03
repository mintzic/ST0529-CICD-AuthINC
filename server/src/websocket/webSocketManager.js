class WebSocketManager {
  constructor(wss) {
    this.wss = wss;
    this.setup();
  }

  // setting up the connection
  setup() {
    this.wss.on('connection', (ws) => {
      this.handleConnection(ws);
    });
  }

  handleConnection(ws) {
    ws.on('message', async (message) => {
      const data = JSON.parse(message);

      switch (data.type) {
        case 'join':
          this.handleJoin(ws, data);
          break;
        case 'message':
          await this.handleMessage(ws, data);
          break;
        case 'typing':
          this.handleTyping(ws, data);
          break;
      }
    });
  }

  handleJoin(ws, data) {
    ws.chatId = data.chatId;
  }

  async handleMessage(ws, data) {
    try {
      const message = await MessageModel.create(data);
      this.broadcast(data.chatId, {
        type: 'message',
        message,
      });
    } catch (error) {
      ws.send(
        JSON.stringify({
          type: 'error',
          error: error.message,
        })
      );
    }
  }

  handleTyping(ws, data) {
    this.broadcast(
      data.chatId,
      {
        type: 'typing',
        sender: data.sender,
      },
      ws
    );
  }

  broadcast(chatId, data, excludeWs = null) {
    this.wss.clients.forEach((client) => {
      if (client.chatId === chatId && client !== excludeWs) {
        client.send(JSON.stringify(data));
      }
    });
  }
}

module.exports = WebSocketManager;
