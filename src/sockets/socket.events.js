
const { ObjectId } = require('mongodb');
const { getDb } = require('../../utils/mongo');

const connectedUsers = {};

// Guardar ubicaciones en MongoDB
const saveLocationToDB = async (userId, coords, timestamp) => {
  try {
    const db = getDb();

    await db.collection('locations').insertOne({
      userId: new ObjectId(userId),
      coords,
      timestamp
    });

    console.log(`Ubicación guardada para userId ${userId}`);
  } catch (error) {
    console.error('Error al guardar ubicación en DB:', error);
  }
};

// Registrar los eventos de Socket.IO
const registerSocketEvents = (io) => {
  io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    // Unir usuario a su sala
    socket.on('join', ({ userId, role }) => {
      console.log(`Join recibido: userId=${userId}, role=${role}`);

      connectedUsers[userId] = socket.id;

      socket.userId = userId;
      socket.role = role;

      socket.join(`user-${userId}`);

      console.log(`Usuario ${userId} unido al room user-${userId}`);

      if (role === 'admin') {
        socket.join('admins');

        console.log(`Admin ${userId} conectado`);

        Object.keys(connectedUsers).forEach((connectedUserId) => {
          const connectedSocket = io.sockets.sockets.get(
            connectedUsers[connectedUserId]
          );

          if (connectedSocket && connectedSocket.role === 'delivery') {
            io.to('admins').emit('statusUpdate', {
              userId: connectedUserId,
              status: 'working'
            });

            console.log(
              `Emitido estado inicial para Delivery ${connectedUserId}: working`
            );
          }
        });

      } else if (role === 'delivery') {
        console.log(`Delivery ${userId} conectado`);

        io.to('admins').emit('statusUpdate', {
          userId,
          status: 'working'
        });

        console.log(`Emitido statusUpdate para ${userId}: working`);
      }
    });

    // Recibir y distribuir ubicaciones
    socket.on('locationUpdate', ({ userId, coords }) => {
      const timestamp = new Date();

      console.log(`Ubicación recibida de ${userId}:`, coords);

      io.to('admins').emit('locationUpdate', {
        userId,
        coords,
        timestamp
      });

      saveLocationToDB(userId, coords, timestamp);
    });

    // Notificar cambios de estado de paquetes
    socket.on('packageUpdate', ({ packageId, newStatus }) => {
      console.log(
        `Actualización de paquete recibida: ID=${packageId}, status=${newStatus}`
      );

      io.to('admins').emit('packageUpdate', {
        packageId,
        newStatus
      });
    });

    // Notificar asignación de paquetes
    socket.on('newPackageAssigned', ({ deliveryId, packageData }) => {
      console.log(
        `Nuevo paquete asignado recibido para Delivery ${deliveryId}:`,
        packageData
      );

      io.to(`user-${deliveryId}`).emit('newPackageAssigned', {
        packageData
      });

      console.log(`Emitido newPackageAssigned a user-${deliveryId}`);
    });

    // Desconexión
    socket.on('disconnect', () => {
      console.log('Cliente desconectado:', socket.id);

      if (socket.userId && socket.role === 'delivery') {
        io.to('admins').emit('statusUpdate', {
          userId: socket.userId,
          status: 'off'
        });

        console.log(`Emitido statusUpdate para ${socket.userId}: off`);
      }

      if (socket.userId) {
        delete connectedUsers[socket.userId];
      }
    });
  });
};

module.exports = { registerSocketEvents };
