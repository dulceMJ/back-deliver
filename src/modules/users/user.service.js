const userRepository = require('./user.repository');

const getAllDeliveryUsers = async () => {
  const users = await userRepository.findDeliveryUsers();

  return users.map(({ id, password, ...user }) => ({
    ...user,
    _id: id
  }));
};

module.exports = {
  getAllDeliveryUsers
};