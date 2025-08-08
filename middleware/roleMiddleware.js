
const checkRole = (allowedRoles = []) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ msg: 'Acceso denegado: rol no permitido' });
    }
    next();
  };
};

module.exports = checkRole;
