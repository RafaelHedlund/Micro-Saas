const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  name: {
    type: String,
    required: [true, 'Nome da pasta é obrigatório'],
    trim: true
  },
  
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null
  },
  
  color: {
    type: String,
    default: '#FF0000'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Folder', folderSchema);