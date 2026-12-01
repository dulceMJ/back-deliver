
const packageService = require('./package.service');

exports.createPackage = async (req, res) => {
  try {
    const newPackage = await packageService.createPackage(req.body);

    return res.status(201).json({
      msg: 'Paquete creado y asignado correctamente',
      package: newPackage
    });
  } catch (error) {
    console.error('Error creando paquete:', error);

    return res.status(error.statusCode || 500).json({
      msg: error.statusCode ? error.message : 'Error al crear paquete'
    });
  }
};

exports.getAllPackages = async (req, res) => {
  try {
    const packages = await packageService.getAllPackages();

    return res.json(packages);
  } catch (error) {
    console.error('Error al obtener paquetes:', error);

    return res.status(500).json({
      msg: 'Error al obtener paquetes'
    });
  }
};

exports.getMyPackages = async (req, res) => {
  try {
    const packages = await packageService.getMyPackages(req.user._id);

    return res.json(packages);
  } catch (error) {
    console.error('Error al obtener paquetes del delivery:', error);

    return res.status(500).json({
      msg: 'Error al obtener tus paquetes'
    });
  }
};

exports.updatePackageStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedPackage = await packageService.updatePackageStatus(
      id,
      status,
      req.user._id
    );

    return res.json({
      msg: 'Estado actualizado',
      paquete: updatedPackage
    });
  } catch (error) {
    console.error('Error actualizando estado:', error);

    return res.status(error.statusCode || 500).json({
      msg: error.statusCode ? error.message : 'Error al actualizar estado'
    });
  }
};
