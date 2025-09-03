const jwt = require('jsonwebtoken');

const auth = async (req, res, next) => {
  try {
    let token;

    // Verificar si el token está en el header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Si no hay token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Acceso no autorizado - Token requerido'
      });
    }

    try {
      // Verificar token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Agregar usuario al request
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido o expirado'
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = auth;