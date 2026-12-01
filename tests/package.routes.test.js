const {
  describe,
  test,
  before,
  after,
  beforeEach,
  afterEach
} = require('node:test');

const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { once } = require('node:events');

process.env.JWT_SECRET = 'test-secret-for-routes';

const app = require('../src/app');
const packageService = require('../src/modules/packages/package.service');

const originalMethods = {
  createPackage: packageService.createPackage,
  getAllPackages: packageService.getAllPackages,
  getMyPackages: packageService.getMyPackages,
  updatePackageStatus: packageService.updatePackageStatus
};

const createToken = (role) => {
  return jwt.sign(
    { _id: `${role}-id`, role },
    process.env.JWT_SECRET
  );
};

const getHeaders = (role) => ({
  Authorization: `Bearer ${createToken(role)}`,
  'Content-Type': 'application/json'
});

describe('Rutas HTTP de paquetes', () => {
  let server;
  let baseUrl;
  let emittedEvents;

  before(async () => {
    server = app.listen(0);
    await once(server, 'listening');

    const port = server.address().port;
    baseUrl = `http://localhost:${port}`;
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close(error => {
        if (error) reject(error);
        else resolve();
      });
    });
  });

  beforeEach(() => {
    emittedEvents = [];

    app.set('io', {
      to: (room) => ({
        emit: (event, data) => {
          emittedEvents.push({ room, event, data });
        }
      })
    });

    packageService.createPackage = async data => ({
      id: 'package-123',
      ...data
    });

    packageService.getAllPackages = async () => [
      { id: 'package-123', status: 'Pendiente' }
    ];

    packageService.getMyPackages = async () => [
      { id: 'package-123', status: 'Pendiente' }
    ];

    packageService.updatePackageStatus = async (id, status) => ({
      id,
      status
    });
  });

  afterEach(() => {
    Object.assign(packageService, originalMethods);
  });

  test('Debe rechazar solicitudes sin token', async () => {
    const response = await fetch(`${baseUrl}/api/packages/all`);

    assert.equal(response.status, 401);

    const body = await response.json();
    assert.equal(body.msg, 'Token no proporcionado');
  });

  test('Debe rechazar tokens inválidos', async () => {
    const response = await fetch(`${baseUrl}/api/packages/all`, {
      headers: {
        Authorization: 'Bearer token-invalido'
      }
    });

    assert.equal(response.status, 401);
  });

  test('Debe impedir que delivery consulte todos los paquetes', async () => {
    const response = await fetch(`${baseUrl}/api/packages/all`, {
      headers: getHeaders('delivery')
    });

    assert.equal(response.status, 403);
  });

  test('Debe impedir que admin consulte los paquetes asignados', async () => {
    const response = await fetch(`${baseUrl}/api/packages/assigned`, {
      headers: getHeaders('admin')
    });

    assert.equal(response.status, 403);
  });

  test('Admin debe poder consultar todos los paquetes', async () => {
    const response = await fetch(`${baseUrl}/api/packages/all`, {
      headers: getHeaders('admin')
    });

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].status, 'Pendiente');
  });

  test('Delivery debe poder consultar sus paquetes', async () => {
    const response = await fetch(`${baseUrl}/api/packages/assigned`, {
      headers: getHeaders('delivery')
    });

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.length, 1);
  });

  test('Admin debe poder crear un paquete', async () => {
    const response = await fetch(`${baseUrl}/api/packages/add`, {
      method: 'POST',
      headers: getHeaders('admin'),
      body: JSON.stringify({
        recipientName: 'Juan Pérez',
        address: 'Querétaro',
        assignedTo: 'delivery-id'
      })
    });

    assert.equal(response.status, 201);

    const body = await response.json();
    assert.equal(body.package.id, 'package-123');

    assert.equal(emittedEvents.length, 1);
    assert.equal(emittedEvents[0].room, 'user-delivery-id');
    assert.equal(emittedEvents[0].event, 'newPackageAssigned');
  });

  test('Delivery debe poder actualizar el estado de un paquete', async () => {
    const response = await fetch(
      `${baseUrl}/api/packages/package-123/status`,
      {
        method: 'PUT',
        headers: getHeaders('delivery'),
        body: JSON.stringify({
          status: 'Entregado'
        })
      }
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.paquete.status, 'Entregado');

    assert.equal(emittedEvents.length, 1);
    assert.equal(emittedEvents[0].room, 'admins');
    assert.equal(emittedEvents[0].event, 'packageUpdate');
  });

  test('Debe responder 404 para rutas inexistentes', async () => {
    const response = await fetch(`${baseUrl}/api/ruta-inexistente`);

    assert.equal(response.status, 404);
  });
});