const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  
  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ 
      success: false, 
      message: 'ID inválido' 
    });
  }
  
  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(400).json({ 
      success: false, 
      message: 'Dato duplicado' 
    });
  }
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({ 
      success: false, 
      message: messages.join(', ') 
    });
  }
  
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Error del servidor'
  });
};

module.exports = errorHandler;