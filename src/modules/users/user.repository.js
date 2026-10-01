
const prisma = require('../../database/postgresql/prisma.connection');

const findDeliveryUsers = async () => {
  return await prisma.user.findMany({
    where: { role: 'delivery' },
    select: {
      id: true,
      username: true,
      role: true
    }
  });
};

const findById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      role: true
    }
  });
};

const findByIds = async (ids) => {
  return await prisma.user.findMany({
    where: {
      id: { in: ids }
    },
    select: {
      id: true,
      username: true,
      role: true
    }
  });
};

module.exports = {
  findDeliveryUsers,
  findById,
  findByIds
};
