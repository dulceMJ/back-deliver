
const test = require('node:test');
const assert = require('node:assert/strict');

// Evitar el error al cargar los módulos de MongoDB.
// No se realizará una conexión real.
process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017';

const locationRepository = require('../src/database/mongodb/repositories/location.repository');
const { registerSocketEvents } = require('../src/sockets/socket.events');

test('socket.events', async (t) => {
  const emittedEvents = [];
  const connections = new Map();
  let connectionHandler;

  const io = {
    on: (event, callback) => {
      if (event === 'connection') {
        connectionHandler = callback;
      }
    },

    sockets: {
      sockets: connections
    },

    to: (room) => ({
      emit: (event, data) => {
        emittedEvents.push({ room, event, data });
      }
    })
  };

  const createSocket = (id, user) => {
    const handlers = {};
    const emitted = [];
    const rooms = [];

    const socket = {
      id,
      user,

      on: (event, callback) => {
        handlers[event] = callback;
      },

      emit: (event, data) => {
        emitted.push({ event, data });
      },

      join: (room) => {
        rooms.push(room);
      },

      trigger: (event, data) => handlers[event]?.(data),

      emitted,
      rooms
    };

    connections.set(id, socket);

    return socket;
  };

  registerSocketEvents(io);

  await t.test('debe registrar el evento de conexión', () => {
    assert.equal(typeof connectionHandler, 'function');
  });

  await t.test('debe conectar un administrador a sus salas', () => {
    const admin = createSocket('socket-admin', {
      _id: 'admin-123',
      role: 'admin'
    });

    connectionHandler(admin);

    assert.ok(admin.rooms.includes('user-admin-123'));
    assert.ok(admin.rooms.includes('admins'));
    assert.equal(admin.role, 'admin');
    assert.equal(admin.userId, 'admin-123');
  });

  await t.test('debe conectar un repartidor a su sala', () => {
    const delivery = createSocket('socket-delivery', {
      _id: 'delivery-123',
      role: 'delivery'
    });

    connectionHandler(delivery);

    assert.ok(delivery.rooms.includes('user-delivery-123'));
    assert.equal(delivery.role, 'delivery');
    assert.equal(delivery.userId, 'delivery-123');

    assert.ok(
      emittedEvents.some(
        (item) =>
          item.event === 'statusUpdate' &&
          item.data.userId === 'delivery-123' &&
          item.data.status === 'working'
      )
    );
  });

  await t.test('debe rechazar ubicaciones enviadas por administradores', () => {
    const admin = createSocket('socket-admin-2', {
      _id: 'admin-456',
      role: 'admin'
    });

    connectionHandler(admin);

    admin.trigger('locationUpdate', {
      coords: { lat: 20, lng: -100 }
    });

    assert.ok(
      admin.emitted.some(
        (item) =>
          item.event === 'socketError' &&
          item.data.message.includes('No tienes permiso')
      )
    );
  });

  await t.test('debe rechazar ubicaciones sin coordenadas', () => {
    const delivery = createSocket('socket-delivery-2', {
      _id: 'delivery-456',
      role: 'delivery'
    });

    connectionHandler(delivery);
    delivery.trigger('locationUpdate', {});

    assert.ok(
      delivery.emitted.some(
        (item) =>
          item.event === 'socketError' &&
          item.data.message.includes('obligatorias')
      )
    );
  });

  await t.test('debe rechazar coordenadas inválidas', () => {
    const delivery = createSocket('socket-delivery-3', {
      _id: 'delivery-789',
      role: 'delivery'
    });

    connectionHandler(delivery);

    delivery.trigger('locationUpdate', {
      coords: { lat: 120, lng: -100 }
    });

    assert.ok(
      delivery.emitted.some(
        (item) =>
          item.event === 'socketError' &&
          item.data.message.includes('no son válidas')
      )
    );
  });

  await t.test('debe distribuir y guardar ubicaciones válidas', async (t) => {
    const delivery = createSocket('socket-delivery-4', {
      _id: 'delivery-999',
      role: 'delivery'
    });

    const originalCreate = locationRepository.create;
    let savedLocation;

    locationRepository.create = async (userId, coords, timestamp) => {
      savedLocation = { userId, coords, timestamp };
    };

    t.after(() => {
      locationRepository.create = originalCreate;
    });

    connectionHandler(delivery);

    const coords = { lat: 20.5888, lng: -100.3899 };

    delivery.trigger('locationUpdate', { coords });

    await new Promise((resolve) => setImmediate(resolve));

    const locationEvent = emittedEvents.find(
      (item) =>
        item.room === 'admins' &&
        item.event === 'locationUpdate' &&
        item.data.userId === 'delivery-999'
    );

    assert.ok(locationEvent);
    assert.deepEqual(locationEvent.data.coords, coords);
    assert.equal(savedLocation.userId, 'delivery-999');
    assert.deepEqual(savedLocation.coords, coords);
    assert.ok(savedLocation.timestamp instanceof Date);
  });

  await t.test('debe notificar cuando un repartidor se desconecta', () => {
    const delivery = createSocket('socket-delivery-5', {
      _id: 'delivery-off',
      role: 'delivery'
    });

    connectionHandler(delivery);
    delivery.trigger('disconnect');

    assert.ok(
      emittedEvents.some(
        (item) =>
          item.room === 'admins' &&
          item.event === 'statusUpdate' &&
          item.data.userId === 'delivery-off' &&
          item.data.status === 'off'
      )
    );
  });
});
