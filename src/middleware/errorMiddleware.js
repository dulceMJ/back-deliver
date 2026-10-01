
const errorMiddleware = (error, req, res, next) => {
  console.error('Error:', error);

  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    msg: statusCode === 500
      ? 'Error interno del servidor'
      : error.message
  });
};

module.exports = errorMiddleware;
