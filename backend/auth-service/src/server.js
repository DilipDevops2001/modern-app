const http = require('http');
const app = require('./app');
const config = require('./config');
const db = require('./db');

const server = http.createServer(app);

server.listen(config.port, () => {
  console.log(`Auth Service listening on port ${config.port}`);
});

function shutdown() {
  console.log('Shutting down server...');
  server.close(() => {
    db.end().then(() => process.exit(0));
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
