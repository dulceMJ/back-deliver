const { getDb } = require('../utils/mongo');

exports.getAllUsers = async (req, res) => {
  try {
    const db = getDb();

    const deliveryUsers = await db
      .collection('users')
      .find({ role: 'delivery' })
      .toArray();

    const usersWithoutPasswords = deliveryUsers.map(({ password, ...rest }) => rest);

    res.json(usersWithoutPasswords);
  } catch (err) {
    console.error('Error al obtener usuarios delivery:', err);
    res.status(500).json({ msg: 'Error al obtener usuarios delivery' });
  }
};
