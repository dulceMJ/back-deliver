
const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const userRepository = require('../src/modules/users/user.repository');
const userService = require('../src/modules/users/user.service');

const originalFindDeliveryUsers = userRepository.findDeliveryUsers;

describe('user.service - getAllDeliveryUsers', () => {

  beforeEach(() => {
    userRepository.findDeliveryUsers = async () => [];
  });

  afterEach(() => {
    userRepository.findDeliveryUsers = originalFindDeliveryUsers;
  });

  test('debe consultar los usuarios repartidores', async () => {
    let repositoryCalled = false;

    userRepository.findDeliveryUsers = async () => {
      repositoryCalled = true;
      return [];
    };

    await userService.getAllDeliveryUsers();

    assert.equal(repositoryCalled, true);
  });

  test('debe devolver los usuarios con el campo _id', async () => {
    userRepository.findDeliveryUsers = async () => [
      {
        id: '123456789012345678901234',
        username: 'repartidor1',
        role: 'delivery'
      }
    ];

    const users = await userService.getAllDeliveryUsers();

    assert.deepEqual(users, [
      {
        _id: '123456789012345678901234',
        username: 'repartidor1',
        role: 'delivery'
      }
    ]);
  });

  test('no debe exponer las contraseñas', async () => {
    userRepository.findDeliveryUsers = async () => [
      {
        id: '123456789012345678901234',
        username: 'repartidor1',
        password: 'hash-secreto',
        role: 'delivery'
      }
    ];

    const users = await userService.getAllDeliveryUsers();

    assert.equal(users[0].password, undefined);
  });

  test('debe devolver un arreglo vacío cuando no existen repartidores', async () => {
    userRepository.findDeliveryUsers = async () => [];

    const users = await userService.getAllDeliveryUsers();

    assert.deepEqual(users, []);
  });

});

