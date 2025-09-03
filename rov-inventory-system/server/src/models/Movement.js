const mongoose = require('mongoose');

const movementSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['consulta', 'creacion', 'actualizacion', 'eliminacion', 'entrada', 'salida', 'transferencia'],
    required: true
  },
  entity: {
    type: String,
    enum: ['repuesto', 'categoria', 'usuario', 'reporte'],
    required: true
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  entityName: {
    type: String,
    required: true
  },
  details: {
    type: String,
    required: true
  },
  user: {
    type: String,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
  previousData: {
    type: mongoose.Schema.Types.Mixed
  },
  newData: {
    type: mongoose.Schema.Types.Mixed
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Índices para búsquedas eficientes
movementSchema.index({ type: 1 });
movementSchema.index({ entity: 1 });
movementSchema.index({ user: 1 });
movementSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Movement', movementSchema);