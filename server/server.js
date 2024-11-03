require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const WebSocketManager = require('./websocket/WebSocketManager');

const port = process.env.PORT || 3000;

const server = http.createServer(app);
const wss = new Server({ server });

// initalising websocket
new WebSocketManager(wss);

server.listen(port, function () {
  // eslint-disable-next-line no-console
  console.log(`App listening on port ${port}`);
});
