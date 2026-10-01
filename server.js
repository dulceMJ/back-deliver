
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

/*require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { connectToMongo, getDb } = require('./utils/mongo');
const { ObjectId } = require('mongodb');
const authRoutes = require('./routes/authRoutes');
const packageRoutes = require('./routes/packageRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.use(cors());
app.use(express.json());

app.use('/api', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/packages', packageRoutes);

const connectedUsers = {};

async function saveLocationToDB(userId, coords, timestamp) {
  try {
    const db = getDb();
    await db.collection('locations').insertOne({
      userId: new ObjectId(userId),
      coords,
      timestamp
    });
    console.log(`Ubicación guardada para userId ${userId}`);
  } catch (err) {
    console.error('Error al guardar ubicación en DB:', err);
  }
}

io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  socket.on('join', ({ userId, role }) => {
    console.log(`Join recibido: userId=${userId}, role=${role}`);
    connectedUsers[userId] = socket.id;
    socket.userId = userId;
    socket.role = role;

    socket.join(`user-${userId}`);
    console.log(`Usuario ${userId} unido al room user-${userId}`);

  if (role === 'admin') {
    socket.join('admins');
    console.log(` admin ${userId} conectado`);
    Object.keys(connectedUsers).forEach((connectedUserId) => {
      const connectedSocket = io.sockets.sockets.get(connectedUsers[connectedUserId]);
      if (connectedSocket && connectedSocket.role === 'delivery') {
        io.to('admins').emit('statusUpdate', { userId: connectedUserId, status: 'working' });
        console.log(`Emitido estado inicial para Delivery ${connectedUserId}: working`);
      }
    });
  } else if (role === 'delivery') {
    console.log(`delivery ${userId} conectado`);
    io.to('admins').emit('statusUpdate', { userId, status: 'working' });
    console.log(`Emitido statusUpdate para ${userId}: working`);
  }
});

  socket.on('locationUpdate', ({ userId, coords }) => {
    const timestamp = new Date();
    console.log(`Ubicación recibida de ${userId}:`, coords);
    io.to('admins').emit('locationUpdate', { userId, coords, timestamp });
    console.log(`Emitido locationUpdate para ${userId}:`, coords);
    saveLocationToDB(userId, coords, timestamp);
  });

  socket.on('packageUpdate', ({ packageId, newStatus }) => {
    console.log(`Actualización de paquete recibida: ID=${packageId}, status=${newStatus}`);
    io.to('admins').emit('packageUpdate', { packageId, newStatus });
  });


socket.on('newPackageAssigned', ({ deliveryId, packageData }) => {
  console.log(`Nuevo paquete asignado recibido para Delivery ${deliveryId}:`, packageData);
  io.to(`user-${deliveryId}`).emit('newPackageAssigned', { packageData });
  console.log(`Emitido newPackageAssigned a user-${deliveryId}`);
});

  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
    if (socket.userId && socket.role === 'delivery') {
      io.to('admins').emit('statusUpdate', { userId: socket.userId, status: 'off' });
      console.log(`Emitido statusUpdate para ${socket.userId}: off`);
    }
    if (socket.userId) delete connectedUsers[socket.userId];
  });
});

const PORT = process.env.PORT || 4000;

connectToMongo().then(() => {
  server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error('No se pudo iniciar el servidor por error en MongoDB:', err);
});*/