const User = require('../models/User');
const tokenService = require('../services/tokenService');

exports.register = async (req, res) => {
  try {
    console.log('📝 Tentativa de registro:', req.body.email);
    
    const { name, email, password } = req.body;
    
    // Validações
    if (!name || !email || !password) {
      console.log('❌ Campos obrigatórios faltando');
      return res.status(400).json({
        success: false,
        message: 'Nome, email e senha são obrigatórios.'
      });
    }
    
    if (password.length < 6) {
      console.log('❌ Senha muito curta');
      return res.status(400).json({
        success: false,
        message: 'Senha deve ter no mínimo 6 caracteres.'
      });
    }
    
    // Verificar se usuário já existe
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.log('❌ Usuário já existe:', email);
      return res.status(400).json({
        success: false,
        message: 'Email já cadastrado.'
      });
    }
    
    // Criar usuário
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password
    });
    
    console.log('✅ Usuário criado:', user.email);
    
    // Gerar tokens
    const accessToken = tokenService.generateAccessToken(user._id);
    const refreshToken = tokenService.generateRefreshToken(user._id);
    
    // Salvar refresh token no usuário
    user.refreshToken = refreshToken;
    await user.save();
    
    console.log('✅ Tokens gerados para:', user.email);
    
    res.status(201).json({
      success: true,
      message: 'Usuário registrado com sucesso.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('❌ Erro no registro:', error);
    
    // Erro de validação do Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    
    // Erro de duplicação (email)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email já cadastrado.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Erro ao registrar usuário: ' + error.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    console.log('🔐 Tentativa de login:', req.body.email);
    
    const { email, password } = req.body;
    
    // Validações
    if (!email || !password) {
      console.log('❌ Email ou senha faltando');
      return res.status(400).json({
        success: false,
        message: 'Email e senha são obrigatórios.'
      });
    }
    
    // Buscar usuário com senha
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    
    if (!user) {
      console.log('❌ Usuário não encontrado:', email);
      return res.status(401).json({
        success: false,
        message: 'Email ou senha incorretos.'
      });
    }
    
    // Verificar senha
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      console.log('❌ Senha incorreta para:', email);
      return res.status(401).json({
        success: false,
        message: 'Email ou senha incorretos.'
      });
    }
    
    console.log('✅ Login bem-sucedido:', user.email);
    
    // Gerar tokens
    const accessToken = tokenService.generateAccessToken(user._id);
    const refreshToken = tokenService.generateRefreshToken(user._id);
    
    // Salvar refresh token
    user.refreshToken = refreshToken;
    await user.save();
    
    console.log('✅ Tokens gerados para:', user.email);
    
    res.status(200).json({
      success: true,
      message: 'Login realizado com sucesso.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('❌ Erro no login:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao fazer login: ' + error.message
    });
  }
};

exports.refresh = async (req, res) => {
  try {
    console.log('🔄 Tentativa de refresh token');
    
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      console.log('❌ Refresh token não fornecido');
      return res.status(400).json({
        success: false,
        message: 'Refresh token é obrigatório.'
      });
    }
    
    // Verificar token
    const decoded = tokenService.verifyRefreshToken(refreshToken);
    
    // Buscar usuário
    const user = await User.findById(decoded.id).select('+refreshToken');
    
    if (!user || user.refreshToken !== refreshToken) {
      console.log('❌ Refresh token inválido');
      return res.status(401).json({
        success: false,
        message: 'Refresh token inválido.'
      });
    }
    
    // Gerar novo access token
    const accessToken = tokenService.generateAccessToken(user._id);
    
    console.log('✅ Access token renovado para:', user.email);
    
    res.status(200).json({
      success: true,
      data: {
        accessToken
      }
    });
  } catch (error) {
    console.error('❌ Erro no refresh:', error);
    res.status(401).json({
      success: false,
      message: 'Refresh token inválido ou expirado.'
    });
  }
};

exports.logout = async (req, res) => {
  try {
    console.log('👋 Logout do usuário:', req.user.email);
    
    // Remover refresh token do usuário
    req.user.refreshToken = null;
    await req.user.save();
    
    console.log('✅ Logout bem-sucedido');
    
    res.status(200).json({
      success: true,
      message: 'Logout realizado com sucesso.'
    });
  } catch (error) {
    console.error('❌ Erro no logout:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    console.log('👤 Buscar dados do usuário:', req.user.email);
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email
        }
      }
    });
  } catch (error) {
    console.error('❌ Erro ao buscar usuário:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};