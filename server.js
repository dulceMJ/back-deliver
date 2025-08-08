require('dotenv').config(); 
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { connectToMongo } = require('./utils/mongo'); 

const authRoutes = require('./routes/authRoutes');
const packageRoutes = require('./routes/packageRoutes');
const locationRoutes = require('./routes/locationRoutes');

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

app.use('/api/auth', authRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/location', locationRoutes);

// Sockets
const connectedUsers = {};

io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  socket.on('join', ({ token }) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const { _id, role } = decoded;

      connectedUsers[_id] = socket.id;
      socket.userId = _id;
      socket.role = role;

      if (role === 'admin') {
        socket.join('admins');
      } else if (role === 'delivery') {
        socket.join(`delivery-${_id}`);
      }

      console.log(`🧍 Usuario ${_id} (${role}) conectado`);
    } catch (err) {
      console.log('⚠️ Token inválido');
      socket.disconnect();
    }
  });

  socket.on('locationUpdate', ({ userId, coords }) => {
    io.to('admins').emit('locationUpdate', { userId, coords });
  });

  socket.on('disconnect', () => {
    console.log(' Cliente desconectado:', socket.id);
    if (socket.userId) delete connectedUsers[socket.userId];
  });
});

const PORT = process.env.PORT || 4000;

connectToMongo().then(() => {
  server.listen(PORT, () => {
    console.log(` Servidor corriendo en http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error(' No se pudo iniciar el servidor por error en MongoDB:', err);
});
