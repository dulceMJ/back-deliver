
require('dotenv').config();

const {
  connectToMongo,
  closeMongoConnection
} = require('../src/database/mongodb/mongo.connection');

const prisma = require('../src/database/postgresql/prisma.connection');

const migrateUsers = async () => {
  try {
    // 1. Conectar a MongoDB
    const db = await connectToMongo();

    // 2. Consultar usuarios existentes en MongoDB
    const mongoUsers = await db.collection('users').find({}).toArray();

    console.log('Usuarios encontrados en MongoDB:', mongoUsers.length);

    // 3. Evitar duplicar usuarios en PostgreSQL
    const existingUsers = await prisma.user.findMany({
      select: { id: true }
    });

    if (existingUsers.length > 0) {
      throw new Error(
        'PostgreSQL ya contiene usuarios. Se cancela la migración para evitar duplicados.'
      );
    }

    // 4. Transformar los documentos de MongoDB
    const usersToMigrate = mongoUsers.map(user => ({
      id: String(user._id),
      username: user.username,
      password: user.password,
      role: user.role
    }));

    // 5. Insertar usuarios en PostgreSQL
    const result = await prisma.user.createMany({
      data: usersToMigrate
    });

    console.log('Usuarios insertados:', result.count);

    // 6. Verificar los registros
    const migratedUsers = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true
      }
    });

    console.log('\n===== USUARIOS EN POSTGRESQL =====');
    console.table(migratedUsers);

    console.log(
      `\nMigración completada: ${migratedUsers.length} usuarios`
    );

  } catch (error) {
    console.error('Error durante la migración:', error);
    process.exitCode = 1;

  } finally {
    await prisma.$disconnect();
    await closeMongoConnection();
  }
};

migrateUsers();
