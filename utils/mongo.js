// utils/mongo.js
require('dotenv').config({ path: '../../gateway/.env' });
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

let db;

async function connectToMongo() {
  try {
    await client.connect();
    db = client.db('deliverydb'); 
    console.log('✅ Conectado a MongoDB');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error);
    throw error;
  }
}

function getDb() {
  if (!db) {
    throw new Error('❌ No se ha conectado a la base de datos aún');
  }
  return db;
}

module.exports = { connectToMongo, getDb };
