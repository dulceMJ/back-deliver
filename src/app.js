
const express = require('express');
const cors = require('cors');

// Rutas
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const packageRoutes = require('../routes/packageRoutes');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Rutas de la API
app.use('/api', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/packages', packageRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Delivery API funcionando correctamente'
  });
});

module.exports = app;
