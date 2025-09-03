
const { logMovement } = require('../controllers/movementsController');

const logMovementMiddleware = async (req, res, next) => {
  // Guardar la función original de res.json
  const originalJson = res.json;
  
  // Override de res.json para capturar la respuesta
  res.json = function(data) {
    // Si hay datos de movimiento para registrar, hacerlo después de enviar la respuesta
    if (req.movementData) {
      logMovement(req.movementData).catch(console.error);
    }
    
    // Llamar a la función original
    originalJson.call(this, data);
  };
  
  next();
};

module.exports = logMovementMiddleware;