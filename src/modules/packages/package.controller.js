
const packageService = require('./package.service');

const createPackage = async (req, res) => {
  const packageData = await packageService.createPackage(req.body);

  const io = req.app.get('io');
  const deliveryId = String(packageData.assignedTo);

  io.to(`user-${deliveryId}`).emit('newPackageAssigned', {
    packageData
  });

  return res.status(201).json({
    msg: 'Paquete creado y asignado correctamente',
    package: packageData
  });
};

const getAllPackages = async (req, res) => {
  const packages = await packageService.getAllPackages();

  return res.json(packages);
};

const getMyPackages = async (req, res) => {
  const packages = await packageService.getMyPackages(req.user._id);

  return res.json(packages);
};

const updatePackageStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const updatedPackage = await packageService.updatePackageStatus(
    id,
    status,
    req.user._id
  );

  const io = req.app.get('io');

  io.to('admins').emit('packageUpdate', {
    packageId: id,
    newStatus: status
  });

  return res.json({
    msg: 'Estado actualizado',
    paquete: updatedPackage
  });
};

module.exports = {
  createPackage,
  getAllPackages,
  getMyPackages,
  updatePackageStatus
};
