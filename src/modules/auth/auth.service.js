const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authRepository = require('./auth.postgres.repository');

const login = async (username, password) => {
  if (!username || !password) {
    const error = new Error('Usuario y contraseña son obligatorios');
    error.statusCode = 400;
    throw error;
  }

  const user = await authRepository.findByUsername(username);

  if (!user) {
    const error = new Error('Usuario no encontrado');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    const error = new Error('Contraseña incorrecta');
    error.statusCode = 401;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET no está configurado');
  }

  const payload = {
    _id: user.id,
    username: user.username,
    role: user.role
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '8h'
  });

  return { token, user: payload };
};

module.exports = { login };