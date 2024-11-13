const dotenv = require('dotenv');
const envPath = `.env.${process.env.NODE_ENV || ''}`;
dotenv.config({ path: envPath });
const http = require('http');
const app = require('./src/app');
const setupWebsocket = require('./src/socket');

const port = process.env.PORT || 8080;
const server = http.createServer(app);

setupWebsocket(server);

console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);

server.listen(port, function () {
  console.log(`App listening on port ${port}`);
});

