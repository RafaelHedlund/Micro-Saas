const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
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
  
  description: {
    type: String,
    trim: true,
    default: ''
  },
  
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'done'],
    default: 'todo'
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  dueDate: {
    type: Date
  },
  
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder'
  },
  
  completed: {
    type: Boolean,
    default: false
  },
  
  completedAt: {
    type: Date
  },
  
  timeSpent: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Índices para performance
taskSchema.index({ userId: 1, completed: 1 });
taskSchema.index({ userId: 1, priority: 1 });

module.exports = mongoose.model('Task', taskSchema);