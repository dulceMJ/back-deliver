
const { ObjectId } = require('mongodb');
const { getDb } = require('../../../utils/mongo');

const create = async (packageData) => {
  const db = getDb();

  const result = await db.collection('packages').insertOne(packageData);

  return {
    ...packageData,
    _id: result.insertedId
  };
};

const findAll = async () => {
  const db = getDb();

  return await db.collection('packages').aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'assignedTo',
        foreignField: '_id',
        as: 'assignedToUser'
      }
    },
    {
      $unwind: '$assignedToUser'
    },
    {
      $project: {
        recipientName: 1,
        address: 1,
        status: 1,
        createdAt: 1,
        assignedTo: '$assignedToUser._id',
        assignedUsername: '$assignedToUser.username',
        assignedRole: '$assignedToUser.role'
      }
    }
  ]).toArray();
};

const findByDelivery = async (deliveryId) => {
  const db = getDb();

  return await db.collection('packages')
    .find({ assignedTo: new ObjectId(deliveryId) })
    .toArray();
};

const findById = async (id) => {
  const db = getDb();

  return await db.collection('packages')
    .findOne({ _id: new ObjectId(id) });
};

const updateStatus = async (id, status) => {
  const db = getDb();

  return await db.collection('packages').updateOne(
    { _id: new ObjectId(id) },
    { $set: { status } }
  );
};

module.exports = {
  create,
  findAll,
  findByDelivery,
  findById,
  updateStatus
};
