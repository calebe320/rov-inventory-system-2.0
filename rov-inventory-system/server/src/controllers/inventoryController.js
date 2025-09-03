const SparePart = require('../models/SparePart');
const { validationResult } = require('express-validator');
const { logMovement } = require('./movementsController');

// Obtener todos los repuestos
exports.getSpareParts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, location, critical, search } = req.query;
    
    const filters = {};
    if (category && category !== 'all') filters.category = category;
    if (location && location !== 'all') filters.location = location;
    if (critical !== undefined) filters.critical = critical === 'true';
    
    if (search) {
      filters.$or = [
        { code: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const spareParts = await SparePart.find(filters)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await SparePart.countDocuments(filters);
    
    res.json({
      success: true,
      data: spareParts,
      pagination: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Obtener un repuesto específico
exports.getSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);
    
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Repuesto no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: sparePart
    });
  } catch (error) {
    next(error);
  }
};

// Crear un nuevo repuesto
exports.createSparePart = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const sparePart = new SparePart(req.body);
    await sparePart.save();

    // REGISTRAR MOVIMIENTO
    await logMovement({
      type: 'creacion',
      entity: 'repuesto',
      entityId: sparePart._id,
      entityName: sparePart.name,
      details: `Creación de repuesto: ${sparePart.code} - ${sparePart.name}`,
      user: req.user.name || 'Sistema',
      userEmail: req.user.email || 'sistema@rov.com',
      newData: sparePart
    });

    res.status(201).json({
      success: true,
      data: sparePart
    });
  } catch (error) {
    next(error);
  }
};

// Actualizar un repuesto
exports.updateSparePart = async (req, res, next) => {
  try {
    const oldPart = await SparePart.findById(req.params.id);
    
    if (!oldPart) {
      return res.status(404).json({
        success: false,
        message: 'Repuesto no encontrado'
      });
    }

    const sparePart = await SparePart.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // REGISTRAR MOVIMIENTO
    await logMovement({
      type: 'actualizacion',
      entity: 'repuesto',
      entityId: sparePart._id,
      entityName: sparePart.name,
      details: `Actualización de repuesto: ${sparePart.code}`,
      user: req.user.name || 'Sistema',
      userEmail: req.user.email || 'sistema@rov.com',
      previousData: oldPart,
      newData: sparePart
    });

    res.json({
      success: true,
      data: sparePart
    });
  } catch (error) {
    next(error);
  }
};

// Eliminar un repuesto
exports.deleteSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);
    
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Repuesto no encontrado'
      });
    }

    await SparePart.findByIdAndDelete(req.params.id);

    // REGISTRAR MOVIMIENTO
    await logMovement({
      type: 'eliminacion',
      entity: 'repuesto',
      entityId: sparePart._id,
      entityName: sparePart.name,
      details: `Eliminación de repuesto: ${sparePart.code} - ${sparePart.name}`,
      user: req.user.name || 'Sistema',
      userEmail: req.user.email || 'sistema@rov.com',
      previousData: sparePart
    });

    res.json({
      success: true,
      message: 'Repuesto eliminado correctamente'
    });
  } catch (error) {
    next(error);
  }
};

// Obtener repuestos críticos
exports.getCriticalItems = async (req, res, next) => {
  try {
    const criticalItems = await SparePart.find({
      $expr: { $lte: ['$currentStock', '$minStock'] }
    });
    
    res.json({
      success: true,
      data: criticalItems
    });
  } catch (error) {
    next(error);
  }
};