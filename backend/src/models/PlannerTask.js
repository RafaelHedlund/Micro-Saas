const mongoose = require('mongoose');

const plannerTaskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  title: {
    type: String,
    required: [true, 'Título é obrigatório'],
    trim: true
  },
  
  dayOfWeek: {
    type: String,
    required: true,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  },
  
  weekNumber: {
    type: Number,
    required: true
  },
  
  year: {
    type: Number,
    required: true
  },
  
  completed: {
    type: Boolean,
    default: false
  },
  
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Índices compostos
plannerTaskSchema.index({ userId: 1, weekNumber: 1, year: 1 });

module.exports = mongoose.model('PlannerTask', plannerTaskSchema);