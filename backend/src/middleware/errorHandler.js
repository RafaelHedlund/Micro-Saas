const errorHandler = (err, req, res, next) => {
  console.error('Erro capturado:', err);
  
  let error = { ...err };
  error.message = err.message;
  
  // Erro de validação do Mongoose
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error.message = message;
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  // Erro de duplicação de chave
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error.message = `${field} já está em uso.`;
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  // Erro de cast do Mongoose
  if (err.name === 'CastError') {
    error.message = 'Recurso não encontrado.';
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }
  
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Erro interno do servidor.'
  });
};

module.exports = errorHandler;