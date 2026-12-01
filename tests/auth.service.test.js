
const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const authRepository = require('../src/modules/auth/auth.postgres.repository');
const authService = require('../src/modules/auth/auth.service');

const originalFindByUsername = authRepository.findByUsername;
const originalCompare = bcrypt.compare;
const originalSecret = process.env.JWT_SECRET;

describe('auth.service - login', () => {

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    
    authRepository.findByUsername = async () => null;
    bcrypt.compare = async () => false;
  });

  afterEach(() => {
    authRepository.findByUsername = originalFindByUsername;
    bcrypt.compare = originalCompare;

    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  test('debe rechazar usuario o contraseña vacíos', async () => {
    await assert.rejects(
      authService.login('', ''),
      error => error.statusCode === 400
    );
  });

  test('debe rechazar usuarios inexistentes', async () => {
    await assert.rejects(
      authService.login('usuario', 'password123'),
      error => error.statusCode === 401
    );
  });

  test('debe rechazar contraseñas incorrectas', async () => {
    authRepository.findByUsername = async () => ({
      id: '123456789012345678901234',
      username: 'usuario',
      password: 'hash',
      role: 'admin'
    });

    bcrypt.compare = async () => false;

    await assert.rejects(
      authService.login('usuario', 'incorrecta'),
      error => error.statusCode === 401
    );
  });

  test('debe rechazar el inicio de sesión si JWT_SECRET no está configurado', async () => {
    authRepository.findByUsername = async () => ({
      id: '123456789012345678901234',
      username: 'usuario',
      password: 'hash',
      role: 'admin'
    });

    bcrypt.compare = async () => true;

    delete process.env.JWT_SECRET;

    await assert.rejects(
      authService.login('usuario', 'password123'),
      /JWT_SECRET/
    );
  });

  test('debe iniciar sesión correctamente y generar un JWT válido', async () => {
    const user = {
      id: '123456789012345678901234',
      username: 'usuario',
      password: 'hash',
      role: 'admin'
    };

    authRepository.findByUsername = async () => user;
    bcrypt.compare = async () => true;

    const result = await authService.login('usuario', 'password123');

    assert.ok(result.token);
    assert.deepEqual(result.user, {
      _id: user.id,
      username: user.username,
      role: user.role
    });

    const decoded = jwt.verify(result.token, process.env.JWT_SECRET);

    assert.equal(decoded._id, user.id);
    assert.equal(decoded.username, user.username);
    assert.equal(decoded.role, user.role);
  });

});
