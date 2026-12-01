
const test = require('node:test');
const assert = require('node:assert/strict');
const { ObjectId } = require('mongodb');

// Configuración necesaria para cargar el módulo sin conectar a MongoDB.
process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017';

const mongoConnection = require('../src/database/mongodb/mongo.connection');

let insertedDocument;
let requestedCollection;

const expectedResult = {
  acknowledged: true,
  insertedId: new ObjectId()
};

// Simular la conexión antes de importar el repositorio.
mongoConnection.getDb = () => ({
  collection: (name) => {
    requestedCollection = name;

    return {
      insertOne: async (document) => {
        insertedDocument = document;
        return expectedResult;
      }
    };
  }
});

const locationRepository = require('../src/database/mongodb/repositories/location.repository');

test('debe guardar una ubicación en MongoDB', async () => {
  const userId = '507f1f77bcf86cd799439011';
  const coords = { lat: 20.5888, lng: -100.3899 };
  const timestamp = new Date();

  const result = await locationRepository.create(
    userId,
    coords,
    timestamp
  );

  assert.equal(requestedCollection, 'locations');
  assert.ok(insertedDocument.userId instanceof ObjectId);
  assert.equal(insertedDocument.userId.toString(), userId);
  assert.deepEqual(insertedDocument.coords, coords);
  assert.equal(insertedDocument.timestamp, timestamp);
  assert.equal(result, expectedResult);
});
