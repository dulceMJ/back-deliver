
const { Server } = require('socket.io');
const { registerSocketEvents } = require('./socket.events');

const initializeSocketServer = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*'
    }
  });

  registerSocketEvents(io);

  return io;
};

module.exports = { initializeSocketServer };
