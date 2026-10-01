
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI;

if (!uri) {
  throw new Error('MONGO_URI no está configurado');
}

const client = new MongoClient(uri);

let db;

const connectToMongo = async () => {
  try {
    await client.connect();

    db = client.db('deliverydb');

    console.log('Conectado a MongoDB');

    return db;
  } catch (error) {
    console.error('Error conectando a MongoDB:', error);
    throw error;
  }
};

const getDb = () => {
  if (!db) {
    throw new Error('No se ha conectado a MongoDB todavía');
  }

  return db;
};

const closeMongoConnection = async () => {
  await client.close();
  db = null;
};

module.exports = {
  connectToMongo,
  getDb,
  closeMongoConnection
};
