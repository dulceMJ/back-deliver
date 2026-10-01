const locationRepository = require('../database/mongodb/repositories/location.repository');

const connectedUsers = {};


// Registrar eventos de Socket.IO
const registerSocketEvents = (io) => {
  io.on('connection', (socket) => {
    // Identidad obtenida exclusivamente del JWT validado
    const userId = String(socket.user._id);
    const role = socket.user.role;

    socket.userId = userId;
    socket.role = role;

    console.log(`Cliente conectado: ${socket.id}`);
    console.log(`Usuario autenticado: ${userId}, rol: ${role}`);

    // Unir automáticamente al usuario a su sala
    connectedUsers[userId] = socket.id;
    socket.join(`user-${userId}`);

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
        }
      });

    } else if (role === 'delivery') {
      console.log(`Delivery ${userId} conectado`);

      io.to('admins').emit('statusUpdate', {
        userId,
        status: 'working'
      });
    }

    // Recibir y distribuir ubicaciones
    socket.on('locationUpdate', (data) => {
    const coords = data?.coords;

    if (socket.role !== 'delivery') {
        return socket.emit('socketError', {
        message: 'No tienes permiso para enviar ubicaciones'
        });
    }

  if (!coords) {
    return socket.emit('socketError', {
      message: 'Las coordenadas son obligatorias'
    });
  }

  if (
    typeof coords.lat !== 'number' ||
    typeof coords.lng !== 'number' ||
    !Number.isFinite(coords.lat) ||
    !Number.isFinite(coords.lng) ||
    coords.lat < -90 ||
    coords.lat > 90 ||
    coords.lng < -180 ||
    coords.lng > 180
  ) {
    return socket.emit('socketError', {
      message: 'Las coordenadas no son válidas'
    });
  }

  const timestamp = new Date();

  console.log(`Ubicación recibida de ${userId}:`, coords);

  io.to('admins').emit('locationUpdate', {
    userId,
    coords,
    timestamp
  });

  locationRepository.create(userId, coords, timestamp)
    .catch((error) => {
      console.error('Error al guardar ubicación:', error);
    });
});

    // Notificar cambios de estado de paquetes
    /*socket.on('packageUpdate', ({ packageId, newStatus }) => {
      if (!['admin', 'delivery'].includes(socket.role)) {
        return socket.emit('socketError', {
          message: 'No tienes permiso para actualizar paquetes'
        });
      }

      console.log(
        `Actualización de paquete recibida: ID=${packageId}, status=${newStatus}`
      );

      io.to('admins').emit('packageUpdate', {
        packageId,
        newStatus
      });
    });

    // Notificar asignación de paquetes: solo administradores
    socket.on('newPackageAssigned', ({ deliveryId, packageData }) => {
      if (socket.role !== 'admin') {
        return socket.emit('socketError', {
          message: 'Solo un administrador puede asignar paquetes'
        });
      }

      if (!ObjectId.isValid(deliveryId)) {
        return socket.emit('socketError', {
          message: 'El identificador del repartidor no es válido'
        });
      }

      console.log(
        `Nuevo paquete asignado para Delivery ${deliveryId}:`,
        packageData
      );

      io.to(`user-${deliveryId}`).emit('newPackageAssigned', {
        packageData
      });
    });*/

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

      // Evitar eliminar una conexión más reciente del mismo usuario
      if (connectedUsers[socket.userId] === socket.id) {
        delete connectedUsers[socket.userId];
      }
    });
  });
};

module.exports = { registerSocketEvents };
