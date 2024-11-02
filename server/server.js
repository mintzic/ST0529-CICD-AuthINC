require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const setupWebsocket = require('./src/websocket/socket');

const port = process.env.PORT || 3000;

const server = http.createServer(app);

setupWebsocket(server);

server.listen(port, function () {
  // eslint-disable-next-line no-console
  console.log(`App listening on port ${port}`);
});
