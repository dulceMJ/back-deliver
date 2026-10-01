
const prisma = require('../../database/postgresql/prisma.connection');

const createMany = async (users) => {
  return await prisma.user.createMany({
    data: users
  });
};

const findAll = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      role: true
    }
  });
};

module.exports = {
  createMany,
  findAll
};
