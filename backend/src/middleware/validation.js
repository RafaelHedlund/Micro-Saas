const validator = require('validator');

exports.validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Todos os campos são obrigatórios.'
    });
  }
  
  if (name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Nome deve ter no mínimo 2 caracteres.'
    });
  }
  
  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Email inválido.'
    });
  }
  
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Senha deve ter no mínimo 6 caracteres.'
    });
  }
  
  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email e senha são obrigatórios.'
    });
  }
  
  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Email inválido.'
    });
  }
  
  next();
};