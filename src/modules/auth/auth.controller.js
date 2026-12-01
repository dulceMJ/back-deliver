const authService = require('./auth.service');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await authService.login(username, password);

    return res.status(200).json(result);

  } catch (error) {
    console.error('Error en login:', error);

    return res.status(error.statusCode || 500).json({
      msg: error.statusCode
        ? error.message
        : 'Error en el servidor'
    });
  }
};

module.exports = { login };