const Category = require('../models/Category');
const SparePart = require('../models/SparePart');
const { validationResult } = require('express-validator');
const { logMovement } = require('./movementsController');

// Obtener todas las categorías
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// Crear nueva categoría
exports.createCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const category = new Category(req.body);
    await category.save();

    // REGISTRAR MOVIMIENTO
    await logMovement({
      type: 'creacion',
      entity: 'categoria',
      entityId: category._id,
      entityName: category.name,
      details: `Creación de categoría: ${category.name}`,
      user: req.user.name || 'Sistema',
      userEmail: req.user.email || 'sistema@rov.com',
      newData: category
    });

    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        message: 'La categoría ya existe' 
      });
    }
    next(error);
  }
};

// Eliminar categoría
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Verificar si hay repuestos usando esta categoría
    const partsUsingCategory = await SparePart.countDocuments({ 
      category: category.name 
    });

    if (partsUsingCategory > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar la categoría. Hay ${partsUsingCategory} repuestos que la usan.`,
        count: partsUsingCategory
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    // REGISTRAR MOVIMIENTO
    await logMovement({
      type: 'eliminacion',
      entity: 'categoria',
      entityId: category._id,
      entityName: category.name,
      details: `Eliminación de categoría: ${category.name}`,
      user: req.user.name || 'Sistema',
      userEmail: req.user.email || 'sistema@rov.com',
      previousData: category
    });

    res.json({
      success: true,
      message: 'Categoría eliminada correctamente'
    });

  } catch (error) {
    next(error);
  }
};

// Obtener estadísticas de categorías
exports.getCategoryStats = async (req, res, next) => {
  try {
    const stats = await SparePart.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          criticalCount: {
            $sum: {
              $cond: [{ $lte: ['$currentStock', '$minStock'] }, 1, 0]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: 'name',
          as: 'categoryInfo'
        }
      },
      {
        $unwind: {
          path: '$categoryInfo',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    next(error);
  }
};