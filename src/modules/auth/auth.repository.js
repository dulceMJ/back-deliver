
const prisma = require('../../database/postgresql/prisma.connection');

const findDeliveryUsers = async () => {
  const users = await prisma.user.findMany({
    where: { role: 'delivery' },
    select: {
      id: true,
      username: true,
      role: true
    }
  });

  return users.map(user => ({
    _id: user.id,
    username: user.username,
    role: user.role
  }));
};

const findById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      role: true
    }
  });

  if (!user) return null;

  return {
    _id: user.id,
    username: user.username,
    role: user.role
  };
};

module.exports = {
  findDeliveryUsers,
  findById
};
