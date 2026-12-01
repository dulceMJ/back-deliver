
const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const prisma = require('../src/database/postgresql/prisma.connection');
const userRepository = require('../src/modules/users/user.postgres.repository');

const originalCreateMany = prisma.user.createMany;
const originalFindMany = prisma.user.findMany;

describe('user.postgres.repository', () => {

  beforeEach(() => {
    prisma.user.createMany = async () => ({ count: 0 });
    prisma.user.findMany = async () => [];
  });

  afterEach(() => {
    prisma.user.createMany = originalCreateMany;
    prisma.user.findMany = originalFindMany;
  });

  test('debe insertar varios usuarios', async () => {
    const users = [
      {
        id: '123456789012345678901234',
        username: 'admin1',
        password: 'hash1',
        role: 'admin'
      },
      {
        id: '234567890123456789012345',
        username: 'repartidor1',
        password: 'hash2',
        role: 'delivery'
      }
    ];

    let receivedUsers;

    prisma.user.createMany = async ({ data }) => {
      receivedUsers = data;
      return { count: data.length };
    };

    const result = await userRepository.createMany(users);

    assert.deepEqual(receivedUsers, users);
    assert.equal(result.count, 2);
  });

  test('debe consultar usuarios sin devolver contraseñas', async () => {
    let receivedSelect;

    prisma.user.findMany = async ({ select }) => {
      receivedSelect = select;

      return [
        {
          id: '123456789012345678901234',
          username: 'admin1',
          role: 'admin'
        }
      ];
    };

    const users = await userRepository.findAll();

    assert.deepEqual(receivedSelect, {
      id: true,
      username: true,
      role: true
    });

    assert.equal(users.length, 1);
    assert.equal(users[0].username, 'admin1');
    assert.equal(users[0].password, undefined);
  });

});
