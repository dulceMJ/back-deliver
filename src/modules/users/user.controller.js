const userService = require('./user.service');

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllDeliveryUsers();

    return res.json(users);

  } catch (error) {
    console.error('Error al obtener usuarios delivery:', error);

    return res.status(500).json({
      msg: 'Error al obtener usuarios delivery'
    });
  }
};

module.exports = {
  getAllUsers
};