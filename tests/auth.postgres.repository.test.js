
const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const prisma = require('../src/database/postgresql/prisma.connection');
const authRepository = require('../src/modules/auth/auth.postgres.repository');

const originalFindUnique = prisma.user.findUnique;

describe('auth.postgres.repository', () => {

  beforeEach(() => {
    prisma.user.findUnique = async () => null;
  });

  afterEach(() => {
    prisma.user.findUnique = originalFindUnique;
  });

  test('debe buscar un usuario por nombre de usuario', async () => {
    let receivedUsername;

    prisma.user.findUnique = async ({ where }) => {
      receivedUsername = where.username;

      return {
        id: '123456789012345678901234',
        username: 'admin1',
        password: 'hash',
        role: 'admin'
      };
    };

    const user = await authRepository.findByUsername('admin1');

    assert.equal(receivedUsername, 'admin1');
    assert.equal(user.username, 'admin1');
    assert.equal(user.role, 'admin');
  });

  test('debe devolver null cuando el usuario no existe', async () => {
    prisma.user.findUnique = async () => null;

    const user = await authRepository.findByUsername('inexistente');

    assert.equal(user, null);
  });

});
