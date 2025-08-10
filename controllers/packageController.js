const { ObjectId } = require('mongodb');
const { getDb } = require('../utils/mongo');

exports.createPackage = async (req, res) => {
  const { recipientName, address, assignedTo } = req.body;

  if (!recipientName || !address || !assignedTo) {
    return res.status(400).json({ msg: 'Faltan datos del paquete' });
  }

  try {
    const db = getDb();
    const newPackage = {
      recipientName,
      address,
      assignedTo: new ObjectId(assignedTo),
      status: 'pendiente',
      createdAt: new Date()
    };

    const result = await db.collection('packages').insertOne(newPackage);

    res.status(201).json({ msg: 'Paquete creado y asignado correctamente', package: { ...newPackage, _id: result.insertedId } });
  } catch (err) {
    console.error('Error creando paquete:', err);
    res.status(500).json({ msg: 'Error al crear paquete' });
  }
};

exports.getAllPackages = async (req, res) => {
  try {
    const db = getDb();
    const packages = await db.collection('packages').aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'assignedTo',
          foreignField: '_id',
          as: 'assignedToUser'
        }
      },
      {
        $unwind: '$assignedToUser'
      },
      {
        $project: {
          recipientName: 1,
          address: 1,
          status: 1,
          createdAt: 1,
          'assignedTo': '$assignedToUser._id',
          'assignedUsername': '$assignedToUser.username',
          'assignedRole': '$assignedToUser.role'
        }
      }
    ]).toArray();

    res.json(packages);
  } catch (err) {
    console.error('Error al obtener paquetes:', err);
    res.status(500).json({ msg: 'Error al obtener paquetes' });
  }
};

exports.getMyPackages = async (req, res) => {
  try {
    const db = getDb();
    const myPackages = await db.collection('packages').find({ assignedTo: new ObjectId(req.user._id) }).toArray();
    res.json(myPackages);
  } catch (err) {
    console.error('Error al obtener paquetes del delivery:', err);
    res.status(500).json({ msg: 'Error al obtener tus paquetes' });
  }
};

exports.updatePackageStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pendiente', 'En transito', 'Entregado', 'Regresado'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ msg: 'Estado no válido' });
  }

  try {
    const db = getDb();
    const paquete = await db.collection('packages').findOne({ _id: new ObjectId(id) });

    if (!paquete) return res.status(404).json({ msg: 'Paquete no encontrado' });
    if (String(paquete.assignedTo) !== req.user._id) {
      return res.status(403).json({ msg: 'No tienes permiso para modificar este paquete' });
    }

    await db.collection('packages').updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    res.json({ msg: 'Estado actualizado', paquete: { ...paquete, status } });
  } catch (err) {
    console.error('Error actualizando estado:', err);
    res.status(500).json({ msg: 'Error al actualizar estado' });
  }
};
