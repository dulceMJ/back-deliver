
require('dotenv').config();

const {
  connectToMongo,
  closeMongoConnection
} = require('./src/database/mongodb/mongo.connection');

const checkMigration = async () => {
  try {
    const db = await connectToMongo();

    const users = await db.collection('users').find({}).toArray();
    const packages = await db.collection('packages').find({}).toArray();

    const userIds = new Set(users.map(user => String(user._id)));

    const usernames = users.map(user => user.username);
    const duplicatedUsernames = usernames.filter(
      (username, index) => usernames.indexOf(username) !== index
    );

    const packagesWithoutUser = packages.filter(
      packageData => !userIds.has(String(packageData.assignedTo))
    );

    console.log('\n===== RESUMEN DE MIGRACIÓN =====');
    console.log('Usuarios encontrados:', users.length);
    console.log('Paquetes encontrados:', packages.length);

    console.log('\n===== VALIDACIONES =====');
    console.log('Usuarios con username duplicado:', [
      ...new Set(duplicatedUsernames)
    ]);

    console.log('Paquetes sin usuario asignado:', packagesWithoutUser.length);

    if (packagesWithoutUser.length > 0) {
      console.log(
        'IDs de paquetes:',
        packagesWithoutUser.map(item => String(item._id))
      );
    }
    console.log('\n===== USUARIOS ACTUALES =====');

users.forEach(user => {
  console.log({
    id: String(user._id),
    username: user.username,
    role: user.role
  });
});

console.log('\n===== ASIGNACIONES DE PAQUETES =====');

packages.forEach(packageData => {
  console.log({
    packageId: String(packageData._id),
    assignedTo: String(packageData.assignedTo),
    existeUsuario: userIds.has(String(packageData.assignedTo))
  });
});


  } catch (error) {
    console.error('Error revisando MongoDB:', error);
  } finally {
    await closeMongoConnection();
  }
};

checkMigration();
