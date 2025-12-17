// middlewares/rbac.js
function requireRole(role) {
  return function (req, res, next) {
    const user = req.user || undefined;
    const roles = Array.isArray(user?.roles) ? user.roles : [];
    if (!roles.includes(role)) {
      return res
        .status(403)
        .json({
          error: 'FORBIDDEN',
          message: 'Insufficient permissions',
        });
    }
    next();
  };
}

module.exports = { requireRole };
