// seed/usersSeed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI;

const seedUsers = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('📦 Conectado a MongoDB');

    await User.deleteMany(); // Limpia los usuarios previos

    const users = [
      {
        username: 'admin@gmail.com',
        password: 'admin123',
        role: 'admin'
      },
      {
        username: 'delivery1@gmail.com',
        password: 'delivery123',
        role: 'delivery'
      },
      {
        username: 'delivery2@gmail.com',
        password: 'delivery123',
        role: 'delivery'
      },
      {
        username: 'delivery3@gmail.com',
        password: 'delivery123',
        role: 'delivery'
      }
    ];

    for (const userData of users) {
      const user = new User(userData);
      await user.save(); 
      console.log(`Usuario creado: ${user.username}`);
    }

    console.log(' Usuarios creados exitosamente');
    process.exit();
  } catch (err) {
    console.error(' Error al poblar usuarios:', err);
    process.exit(1);
  }
};

seedUsers();
