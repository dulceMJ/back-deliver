
const express = require('express');
const cors = require('cors');

// Rutas
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const packageRoutes = require('./modules/packages/package.routes');
const errorMiddleware = require('./middleware/errorMiddleware');
const notFoundMiddleware = require('./middleware/notFoundMiddleware');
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

// Manejo de rutas inexistentes
app.use(notFoundMiddleware);

// Manejo global de errores
app.use(errorMiddleware);
module.exports = app;
