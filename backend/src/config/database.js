const mongoose = require('mongoose');
const config = require('./env');

const connectDatabase = async () => {
  try {
    console.log('🔄 Conectando ao MongoDB Atlas...');
    
    await mongoose.connect(config.mongodb.uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB conectado com sucesso');
    console.log('📦 Database:', mongoose.connection.name);
    
  } catch (error) {
    console.error('═══════════════════════════════════════════');
    console.error('❌ ERRO AO CONECTAR MONGODB');
    console.error('═══════════════════════════════════════════');
    console.error('Erro:', error.message);
    console.error('');
    console.error('Verifique:');
    console.error('1. Se a URL do MongoDB está correta no .env');
    console.error('2. Se seu IP está na whitelist do MongoDB Atlas');
    console.error('   → https://cloud.mongodb.com/ → Network Access');
    console.error('3. Se as credenciais estão corretas');
    console.error('4. Se você tem acesso à internet');
    console.error('═══════════════════════════════════════════');
    
    // NÃO sair do processo, deixar o servidor rodar
  
  }
};

// Event listeners
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose conectado ao MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Erro na conexão MongoDB:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  Mongoose desconectado do MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('👋 MongoDB desconectado devido ao término da aplicação');
  process.exit(0);
});

module.exports = connectDatabase;