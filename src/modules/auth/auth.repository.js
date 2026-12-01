const { getDb } = require('../../../utils/mongo');

const findByUsername = async (username) => {
  const db = getDb();

  return await db.collection('users').findOne({ username });
};

module.exports = {
  findByUsername
};