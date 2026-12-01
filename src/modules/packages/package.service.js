
const { ObjectId } = require('mongodb');
const packageRepository = require('./package.repository');

const validStatuses = [
  'Pendiente',
  'En transito',
  'Entregado',
  'Regresado'
];

const createPackage = async (data) => {
  const { recipientName, address, assignedTo } = data;

  if (!recipientName || !address || !assignedTo) {
    const error = new Error('Faltan datos del paquete');
    error.statusCode = 400;
    throw error;
  }

  if (!ObjectId.isValid(assignedTo)) {
    const error = new Error('Identificador de repartidor no válido');
    error.statusCode = 400;
    throw error;
  }

  const newPackage = {
    recipientName,
    address,
    assignedTo: new ObjectId(assignedTo),
    status: 'Pendiente',
    createdAt: new Date()
  };

  return await packageRepository.create(newPackage);
};

const getAllPackages = async () => {
  return await packageRepository.findAll();
};

const getMyPackages = async (userId) => {
  return await packageRepository.findByDelivery(userId);
};

const updatePackageStatus = async (id, status, userId) => {
  if (!ObjectId.isValid(id)) {
    const error = new Error('Identificador de paquete no válido');
    error.statusCode = 400;
    throw error;
  }

  if (!validStatuses.includes(status)) {
    const error = new Error('Estado no válido');
    error.statusCode = 400;
    throw error;
  }

  const packageFound = await packageRepository.findById(id);

  if (!packageFound) {
    const error = new Error('Paquete no encontrado');
    error.statusCode = 404;
    throw error;
  }

  if (String(packageFound.assignedTo) !== String(userId)) {
    const error = new Error(
      'No tienes permiso para modificar este paquete'
    );
    error.statusCode = 403;
    throw error;
  }

  await packageRepository.updateStatus(id, status);

  return {
    ...packageFound,
    status
  };
};

module.exports = {
  createPackage,
  getAllPackages,
  getMyPackages,
  updatePackageStatus
};
