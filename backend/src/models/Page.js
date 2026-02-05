const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    required: true
  },
  
  title: {
    type: String,
    required: [true, 'Título é obrigatório'],
    trim: true
  },
  
  content: {
    type: String,
    default: ''
  },
  
  wordCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// ✅ CORREÇÃO: Removido pre-save hook
// O wordCount agora é calculado APENAS no pageController
// Isso evita conflitos e garante que o valor seja consistente

// Índices para performance
pageSchema.index({ userId: 1, folderId: 1 });
pageSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Page', pageSchema);