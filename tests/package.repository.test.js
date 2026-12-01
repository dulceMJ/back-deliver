
const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const prisma = require('../src/database/postgresql/prisma.connection');
const packageRepository = require('../src/modules/packages/package.repository');

const originalCreate = prisma.package.create;
const originalFindMany = prisma.package.findMany;
const originalFindUnique = prisma.package.findUnique;
const originalUpdate = prisma.package.update;

describe('package.repository', () => {

  beforeEach(() => {
    prisma.package.create = async ({ data }) => ({
      ...data,
      delivery: {
        username: 'repartidor1',
        role: 'delivery'
      }
    });

    prisma.package.findMany = async () => [];
    prisma.package.findUnique = async () => null;
    prisma.package.update = async ({ where, data }) => ({
      id: where.id,
      recipientName: 'Cliente',
      address: 'Direccion de prueba',
      assignedTo: '123456789012345678901234',
      status: data.status,
      createdAt: new Date()
    });
  });

  afterEach(() => {
    prisma.package.create = originalCreate;
    prisma.package.findMany = originalFindMany;
    prisma.package.findUnique = originalFindUnique;
    prisma.package.update = originalUpdate;
  });

  test('debe crear un paquete y devolver su información formateada', async () => {
    const result = await packageRepository.create({
      recipientName: 'Cliente',
      address: 'Direccion de prueba',
      assignedTo: '123456789012345678901234',
      status: 'Pendiente',
      createdAt: new Date()
    });

    assert.ok(result._id);
    assert.equal(result.recipientName, 'Cliente');
    assert.equal(result.address, 'Direccion de prueba');
    assert.equal(result.assignedTo, '123456789012345678901234');
    assert.equal(result.status, 'Pendiente');
    assert.equal(result.assignedUsername, 'repartidor1');
    assert.equal(result.assignedRole, 'delivery');
  });

  test('debe consultar todos los paquetes', async () => {
    prisma.package.findMany = async () => [
      {
        id: '123456789012345678901234',
        recipientName: 'Cliente 1',
        address: 'Direccion 1',
        assignedTo: '123456789012345678901234',
        status: 'Pendiente',
        createdAt: new Date()
      }
    ];

    const result = await packageRepository.findAll();

    assert.equal(result.length, 1);
    assert.equal(result[0]._id, '123456789012345678901234');
    assert.equal(result[0].recipientName, 'Cliente 1');
  });

  test('debe consultar paquetes por repartidor', async () => {
    let receivedDeliveryId;

    prisma.package.findMany = async ({ where }) => {
      receivedDeliveryId = where.assignedTo;
      return [];
    };

    await packageRepository.findByDelivery('123456789012345678901234');

    assert.equal(receivedDeliveryId, '123456789012345678901234');
  });

  test('debe encontrar un paquete por su ID', async () => {
    prisma.package.findUnique = async ({ where }) => ({
      id: where.id,
      recipientName: 'Cliente',
      address: 'Direccion de prueba',
      assignedTo: '123456789012345678901234',
      status: 'Pendiente',
      createdAt: new Date()
    });

    const result = await packageRepository.findById(
      '123456789012345678901234'
    );

    assert.equal(result._id, '123456789012345678901234');
    assert.equal(result.recipientName, 'Cliente');
  });

  test('debe devolver null cuando el paquete no existe', async () => {
    prisma.package.findUnique = async () => null;

    const result = await packageRepository.findById(
      '123456789012345678901234'
    );

    assert.equal(result, null);
  });

  test('debe actualizar el estado de un paquete', async () => {
    const result = await packageRepository.updateStatus(
      '123456789012345678901234',
      'Entregado'
    );

    assert.equal(result._id, '123456789012345678901234');
    assert.equal(result.status, 'Entregado');
  });

});
