const { ObjectId } = require('mongodb');
const { getDb } = require('../utils/mongo');

exports.updateLocation = async (req, res) => {
  const { lat, lng } = req.body;
  const userId = req.user._id;

  if (lat == null || lng == null) {
    return res.status(400).json({ msg: 'Faltan coordenadas' });
  }

  try {
    const db = getDb();
    const newLocation = {
      userId: new ObjectId(userId),
      coords: { lat, lng },
      timestamp: new Date()
    };

    const result = await db.collection('locations').insertOne(newLocation);

    // Emitir a admins por Socket.IO
    req.io.to('admins').emit('locationUpdate', {
      userId,
      coords: { lat, lng },
      timestamp: newLocation.timestamp
    });

    res.json({ msg: 'Ubicación actualizada correctamente' });
  } catch (err) {
    console.error('❌ Error al actualizar ubicación:', err);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};
