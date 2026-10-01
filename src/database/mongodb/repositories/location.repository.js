
const { ObjectId } = require('mongodb');
const { getDb } = require('../mongo.connection');

const create = async (userId, coords, timestamp) => {
  const db = getDb();

  return await db.collection('locations').insertOne({
    userId: new ObjectId(userId),
    coords,
    timestamp
  });
};

module.exports = {
  create
};
