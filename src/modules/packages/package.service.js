const { ObjectId } = require('mongodb');
const packageRepository = require('./package.repository');
const userRepository = require('../users/user.repository');


const validStatuses = [
  'Pendiente',
  'En transito',
  'Entregado',
  'Regresado'
];


const createPackage = async (data) => {
  const { recipientName, address, assignedTo } = data;

  // Validar campos obligatorios
  if (!recipientName || !address || !assignedTo) {
    const error = new Error('Faltan datos del paquete');
    error.statusCode = 400;
    throw error;
  }

  // Validar formato del ObjectId
  if (!ObjectId.isValid(assignedTo)) {
    const error = new Error('El identificador del repartidor no es válido');
    error.statusCode = 400;
    throw error;
  }

  // Buscar usuario asignado
  const deliveryUser = await userRepository.findById(assignedTo);

  // Comprobar que exista
  if (!deliveryUser) {
    const error = new Error('El repartidor no existe');
    error.statusCode = 404;
    throw error;
  }

  // Comprobar que tenga el rol correcto
  if (deliveryUser.role !== 'delivery') {
    const error = new Error('El usuario seleccionado no es un repartidor');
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
  // Validar ID del paquete
  if (!ObjectId.isValid(id)) {
    const error = new Error('El identificador del paquete no es válido');
    error.statusCode = 400;
    throw error;
  }

  // Validar ID del usuario
  if (!ObjectId.isValid(userId)) {
    const error = new Error('El identificador del usuario no es válido');
    error.statusCode = 400;
    throw error;
  }

  // Validar estado
  if (!validStatuses.includes(status)) {
    const error = new Error('Estado no válido');
    error.statusCode = 400;
    throw error;
  }

  // Buscar paquete
  const packageData = await packageRepository.findById(id);

  if (!packageData) {
    const error = new Error('Paquete no encontrado');
    error.statusCode = 404;
    throw error;
  }

  // Comprobar asignación
  if (String(packageData.assignedTo) !== String(userId)) {
    const error = new Error(
      'No tienes permiso para modificar este paquete'
    );
    error.statusCode = 403;
    throw error;
  }

  return await packageRepository.updateStatus(id, status);
};


module.exports = {
  createPackage,
  getAllPackages,
  getMyPackages,
  updatePackageStatus
};
