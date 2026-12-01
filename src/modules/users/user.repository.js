const { getDb } = require('../../../utils/mongo');

const findDeliveryUsers = async () => {
  const db = getDb();

  return await db
    .collection('users')
    .find({ role: 'delivery' })
    .toArray();
};

module.exports = {
  findDeliveryUsers
};