
require('dotenv').config();

const http = require('http');

const app = require('./src/app');
const { connectToMongo } = require('./src/database/mongodb/mongo.connection');
const {
  initializeSocketServer
} = require('./src/sockets/socket.server');

const PORT = process.env.PORT || 4000;

// Crear servidor HTTP
const server = http.createServer(app);

// Inicializar Socket.IO
const io = initializeSocketServer(server);

// Compartir Socket.IO con los controladores de Express
app.set('io', io);

// Iniciar aplicación
const startServer = async () => {
  try {
    await connectToMongo();

    server.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error(
      'No se pudo iniciar el servidor por error en MongoDB:',
      error
    );

    process.exit(1);
  }
};

startServer();
