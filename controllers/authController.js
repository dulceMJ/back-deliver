const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getDb } = require('../utils/mongo'); 

exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const db = getDb(); 
    const user = await db.collection('users').findOne({ username });

    if (!user) return res.status(401).json({ msg: 'Usuario no encontrado' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ msg: 'Contraseña incorrecta' });

    const payload = {
      _id: user._id,
      username: user.username,
      role: user.role
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

    res.json({ token, user: payload });

  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
