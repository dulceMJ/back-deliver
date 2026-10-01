
const { ObjectId } = require('mongodb');
const prisma = require('../../database/postgresql/prisma.connection');

const formatPackage = (pkg) => ({
  _id: pkg.id,
  recipientName: pkg.recipientName,
  address: pkg.address,
  assignedTo: pkg.assignedTo,
  status: pkg.status,
  createdAt: pkg.createdAt,
  ...(pkg.delivery && {
    assignedUsername: pkg.delivery.username,
    assignedRole: pkg.delivery.role
  })
});

const create = async (packageData) => {
  const result = await prisma.package.create({
    data: {
      id: new ObjectId().toString(),
      recipientName: packageData.recipientName,
      address: packageData.address,
      assignedTo: String(packageData.assignedTo),
      status: packageData.status,
      createdAt: packageData.createdAt
    },
    include: {
      delivery: {
        select: {
          username: true,
          role: true
        }
      }
    }
  });

  return formatPackage(result);
};

const findAll = async () => {
  const packages = await prisma.package.findMany({
    include: {
      delivery: {
        select: {
          username: true,
          role: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return packages.map(formatPackage);
};

const findByDelivery = async (deliveryId) => {
  const packages = await prisma.package.findMany({
    where: {
      assignedTo: deliveryId
    }
  });

  return packages.map(formatPackage);
};

const findById = async (id) => {
  const pkg = await prisma.package.findUnique({
    where: { id }
  });

  return pkg ? formatPackage(pkg) : null;
};

const updateStatus = async (id, status) => {
  const pkg = await prisma.package.update({
    where: { id },
    data: { status }
  });

  return formatPackage(pkg);
};

module.exports = {
  create,
  findAll,
  findByDelivery,
  findById,
  updateStatus
};
