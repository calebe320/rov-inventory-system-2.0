const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    maxlength: 500
  },
  isElectronic: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: String,
    default: 'system'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índice para búsqueda
categorySchema.index({ name: 1 });

module.exports = mongoose.model('Category', categorySchema);