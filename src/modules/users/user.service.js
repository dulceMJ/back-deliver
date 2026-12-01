const userRepository = require('./user.repository');

const getAllDeliveryUsers = async () => {
  const users = await userRepository.findDeliveryUsers();

  return users.map(({ password, ...user }) => user);
};

module.exports = {
  getAllDeliveryUsers
};