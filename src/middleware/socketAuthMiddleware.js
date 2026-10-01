
const jwt = require('jsonwebtoken');

const socketAuthMiddleware = (socket, next) => {
  const authToken = socket.handshake.auth?.token;

  const authorization = socket.handshake.headers.authorization;

  const headerToken = authorization?.startsWith('Bearer ')
    ? authorization.split(' ')[1]
    : null;

  const token = authToken || headerToken;

  if (!token) {
    return next(new Error('Token no proporcionado'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.user = decoded;

    next();
  } catch (error) {
    next(new Error('Token inválido o expirado'));
  }
};

module.exports = socketAuthMiddleware;
