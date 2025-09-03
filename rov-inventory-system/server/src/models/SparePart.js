const mongoose = require('mongoose');

const sparePartSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    default: 'General'
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0
  },
  minStock: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    type: String,
    enum: ['bodega_ciudad_carmen', 'embarcacion'],
    required: true,
    default: 'bodega_ciudad_carmen'
  },
  critical: {
    type: Boolean,
    default: false
  },
  // Campos específicos para tarjetas electrónicas
  isElectronicCard: {
    type: Boolean,
    default: false
  },
  model: {
    type: String,
    required: function() { return this.isElectronicCard; }
  },
  serialNumber: {
    type: String,
    required: function() { return this.isElectronicCard; }
  },
  hostNumber: {
    type: String,
    required: function() { return this.isElectronicCard; }
  },
  status: {
    type: String,
    enum: ['funcionando', 'con_fallas', 'en_reparacion', 'obsoleto'],
    default: 'funcionando'
  },
  issues: {
    type: String,
    maxlength: 500
  },
  supplier: {
    name: String,
    contact: String,
    phone: String
  },
  price: {
    type: Number,
    min: 0
  },
  notes: {
    type: String,
    maxlength: 1000
  },
  lastMaintenance: {
    type: Date
  },
  nextMaintenance: {
    type: Date
  },
  qrCode: {
    type: String
  }
}, {
  timestamps: true
});

// Actualizar automáticamente el campo critical
sparePartSchema.pre('save', function(next) {
  this.critical = this.currentStock <= this.minStock;
  next();
});

// Índices para búsquedas eficientes
sparePartSchema.index({ code: 1 });
sparePartSchema.index({ category: 1 });
sparePartSchema.index({ location: 1 });
sparePartSchema.index({ critical: 1 });
sparePartSchema.index({ isElectronicCard: 1 });
sparePartSchema.index({ status: 1 });

module.exports = mongoose.model('SparePart', sparePartSchema);