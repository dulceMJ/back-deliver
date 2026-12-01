
const { test, describe, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { ObjectId } = require('mongodb');

const packageRepository = require('../src/modules/packages/package.repository');
const userRepository = require('../src/modules/users/user.repository');
const packageService = require('../src/modules/packages/package.service');

const originalCreate = packageRepository.create;
const originalFindById = packageRepository.findById;
const originalUpdateStatus = packageRepository.updateStatus;
const originalFindByDelivery = packageRepository.findByDelivery;
const originalFindAll = packageRepository.findAll;
const originalUserFindById = userRepository.findById;

beforeEach(() => {
  packageRepository.create = async (data) => data;
  packageRepository.findById = async () => null;
  packageRepository.updateStatus = async (id, status) => ({ id, status });
  packageRepository.findByDelivery = async () => [];
  packageRepository.findAll = async () => [];
  userRepository.findById = async () => null;
});

afterEach(() => {
  packageRepository.create = originalCreate;
  packageRepository.findById = originalFindById;
  packageRepository.updateStatus = originalUpdateStatus;
  packageRepository.findByDelivery = originalFindByDelivery;
  packageRepository.findAll = originalFindAll;
  userRepository.findById = originalUserFindById;
});

describe('package.service - createPackage', () => {
  test('debe rechazar datos obligatorios faltantes', async () => {
    await assert.rejects(
      packageService.createPackage({}),
      { message: 'Faltan datos del paquete', statusCode: 400 }
    );
  });

  test('debe rechazar un ID de repartidor inválido', async () => {
    await assert.rejects(
      packageService.createPackage({
        recipientName: 'Juan',
        address: 'Querétaro',
        assignedTo: '123'
      }),
      { statusCode: 400 }
    );
  });

  test('debe rechazar un repartidor inexistente', async () => {
    await assert.rejects(
      packageService.createPackage({
        recipientName: 'Juan',
        address: 'Querétaro',
        assignedTo: new ObjectId().toString()
      }),
      { message: 'El repartidor no existe', statusCode: 404 }
    );
  });

  test('debe rechazar usuarios que no sean repartidores', async () => {
    const deliveryId = new ObjectId().toString();

    userRepository.findById = async () => ({
      id: deliveryId,
      role: 'admin'
    });

    await assert.rejects(
      packageService.createPackage({
        recipientName: 'Juan',
        address: 'Querétaro',
        assignedTo: deliveryId
      }),
      { message: 'El usuario seleccionado no es un repartidor', statusCode: 400 }
    );
  });

  test('debe crear un paquete con estado Pendiente', async () => {
    const deliveryId = new ObjectId().toString();

    userRepository.findById = async () => ({
      id: deliveryId,
      role: 'delivery'
    });

    const result = await packageService.createPackage({
      recipientName: 'Juan',
      address: 'Querétaro',
      assignedTo: deliveryId
    });

    assert.equal(result.recipientName, 'Juan');
    assert.equal(result.address, 'Querétaro');
    assert.equal(result.status, 'Pendiente');
    assert.ok(result.createdAt instanceof Date);
    assert.equal(result.assignedTo.toString(), deliveryId);
  });
});

describe('package.service - updatePackageStatus', () => {
  test('debe rechazar un ID de paquete inválido', async () => {
    await assert.rejects(
      packageService.updatePackageStatus('123', 'Entregado', new ObjectId().toString()),
      { statusCode: 400 }
    );
  });

  test('debe rechazar un estado no permitido', async () => {
    await assert.rejects(
      packageService.updatePackageStatus(
        new ObjectId().toString(),
        'Cancelado',
        new ObjectId().toString()
      ),
      { message: 'Estado no válido', statusCode: 400 }
    );
  });

  test('debe rechazar paquetes inexistentes', async () => {
    await assert.rejects(
      packageService.updatePackageStatus(
        new ObjectId().toString(),
        'Entregado',
        new ObjectId().toString()
      ),
      { message: 'Paquete no encontrado', statusCode: 404 }
    );
  });

  test('debe impedir modificar paquetes de otro repartidor', async () => {
    const packageId = new ObjectId().toString();
    const assignedId = new ObjectId().toString();
    const anotherUserId = new ObjectId().toString();

    packageRepository.findById = async () => ({
      _id: packageId,
      assignedTo: assignedId
    });

    await assert.rejects(
      packageService.updatePackageStatus(packageId, 'Entregado', anotherUserId),
      { message: 'No tienes permiso para modificar este paquete', statusCode: 403 }
    );
  });

  test('debe actualizar el estado de un paquete asignado', async () => {
    const packageId = new ObjectId().toString();
    const deliveryId = new ObjectId().toString();

    packageRepository.findById = async () => ({
      _id: packageId,
      assignedTo: deliveryId
    });

    const result = await packageService.updatePackageStatus(
      packageId,
      'Entregado',
      deliveryId
    );

    assert.equal(result.status, 'Entregado');
    assert.equal(result.id, packageId);
  });
});
