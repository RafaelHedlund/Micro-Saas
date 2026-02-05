const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  description: {
    type: String,
    required: [true, 'Descrição é obrigatória'],
    trim: true
  },
  
  amount: {
    type: Number,
    required: [true, 'Valor é obrigatório'],
    min: [0, 'Valor não pode ser negativo']
  },
  
  category: {
    type: String,
    required: [true, 'Categoria é obrigatória'],
    enum: [
      'food',           // Alimentação
      'transport',      // Transporte
      'entertainment',  // Entretenimento
      'health',         // Saúde
      'education',      // Educação
      'shopping',       // Compras
      'bills',          // Contas
      'other'           // Outros
    ],
    default: 'other'
  },
  
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  
  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// Índices para performance
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);