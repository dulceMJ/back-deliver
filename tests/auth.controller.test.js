const { test, describe, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const authService = require('../src/modules/auth/auth.service');
const authController = require('../src/modules/auth/auth.controller');

const originalLogin = authService.login;
const createResponse = () => {
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    }
  };
  return res;
};

afterEach(() => {
  authService.login = originalLogin;
});

describe('auth.controller - login', () => {
  test('debe responder 200 cuando el login es exitoso', async () => {
    const result = { token: 'token-prueba', user: { username: 'usuario' } };
    authService.login = async () => result;

    const req = { body: { username: 'usuario', password: '123456' } };
    const res = createResponse();

    await authController.login(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, result);
  });

  test('debe responder con el código del error cuando el login falla', async () => {
    authService.login = async () => {
      const error = new Error('Credenciales incorrectas');
      error.statusCode = 401;
      throw error;
    };

    const req = { body: { username: 'usuario', password: 'incorrecta' } };
    const res = createResponse();

    await authController.login(req, res);

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.body, { msg: 'Credenciales incorrectas' });
  });

  test('debe responder 500 ante errores inesperados', async () => {
    const originalError = console.error;
    console.error = () => {};

    try {
      authService.login = async () => {
        throw new Error('Error inesperado');
      };

      const req = { body: { username: 'usuario', password: '123456' } };
      const res = createResponse();

      await authController.login(req, res);

      assert.equal(res.statusCode, 500);
      assert.deepEqual(res.body, { msg: 'Error en el servidor' });
    } finally {
      console.error = originalError;
    }
  });
});
