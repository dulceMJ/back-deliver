const { Server } = require('socket.io');
const { registerSocketEvents } = require('./socket.events');
const socketAuthMiddleware = require('../middleware/socketAuthMiddleware');

const initializeSocketServer = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*'
    }
  });

  // Validar el JWT antes de permitir la conexión
  io.use(socketAuthMiddleware);

  registerSocketEvents(io);

  return io;
};

module.exports = { initializeSocketServer };

