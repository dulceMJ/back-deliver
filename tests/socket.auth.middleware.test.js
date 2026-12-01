
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const socketAuthMiddleware = require('../src/middleware/socketAuthMiddleware');

test('rechaza la conexión cuando no se proporciona un token', () => {
  const socket = {
    handshake: {
      auth: {},
      headers: {}
    }
  };

  let receivedError;

  socketAuthMiddleware(socket, (error) => {
    receivedError = error;
  });

  assert.ok(receivedError);
  assert.equal(receivedError.message, 'Token no proporcionado');
});

test('rechaza un token inválido', () => {
  process.env.JWT_SECRET = 'test-secret';

  const socket = {
    handshake: {
      auth: {
        token: 'token-invalido'
      },
      headers: {}
    }
  };

  let receivedError;

  socketAuthMiddleware(socket, (error) => {
    receivedError = error;
  });

  assert.ok(receivedError);
  assert.equal(receivedError.message, 'Token inválido o expirado');
});

test('acepta un token válido enviado mediante auth', () => {
  process.env.JWT_SECRET = 'test-secret';

  const payload = {
    _id: '123456789012345678901234',
    username: 'repartidor',
    role: 'delivery'
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET);

  const socket = {
    handshake: {
      auth: { token },
      headers: {}
    }
  };

  let nextCalled = false;

  socketAuthMiddleware(socket, (error) => {
    assert.equal(error, undefined);
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(
  { _id: socket.user._id, username: socket.user.username, role: socket.user.role },
  payload
);
assert.equal(typeof socket.user.iat, 'number');
});

test('acepta un token válido enviado mediante Authorization Bearer', () => {
  process.env.JWT_SECRET = 'test-secret';

  const payload = {
    _id: '123456789012345678901234',
    username: 'admin',
    role: 'admin'
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET);

  const socket = {
    handshake: {
      auth: {},
      headers: {
        authorization: `Bearer ${token}`
      }
    }
  };

  let nextCalled = false;

  socketAuthMiddleware(socket, (error) => {
    assert.equal(error, undefined);
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(
  {
    _id: socket.user._id,
    username: socket.user.username,
    role: socket.user.role
  },
  payload
);

assert.equal(typeof socket.user.iat, 'number');
});
