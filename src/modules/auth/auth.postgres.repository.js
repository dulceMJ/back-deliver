const prisma = require('../../database/postgresql/prisma.connection');

const findByUsername = async (username) => {
  return await prisma.user.findUnique({
    where: { username }
  });
};

module.exports = { findByUsername };