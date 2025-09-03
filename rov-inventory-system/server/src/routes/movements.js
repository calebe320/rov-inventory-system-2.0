const express = require('express');
const { body, param, query } = require('express-validator');
const { 
  getMovements, 
  getAllMovements,
  createMovement, 
  generateMovementsReport 
} = require('../controllers/movementsController');
const auth = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);

// GET /api/movements - Obtener movimientos con paginación
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Página debe ser un número positivo'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Límite debe ser entre 1 y 100')
], getMovements);

// GET /api/movements/all - Obtener todos los movimientos (sin paginación)
router.get('/all', getAllMovements);

// POST /api/movements - Crear nuevo movimiento
router.post('/', [
  body('type').isIn(['consulta', 'creacion', 'actualizacion', 'eliminacion', 'entrada', 'salida', 'transferencia']).withMessage('Tipo de movimiento inválido'),
  body('entity').isIn(['repuesto', 'categoria', 'usuario', 'reporte']).withMessage('Entidad inválida'),
  body('entityId').isMongoId().withMessage('ID de entidad inválido'),
  body('entityName').notEmpty().withMessage('Nombre de entidad requerido'),
  body('details').notEmpty().withMessage('Detalles requeridos'),
  body('user').notEmpty().withMessage('Usuario requerido'),
  body('userEmail').isEmail().withMessage('Email de usuario inválido')
], createMovement);

// GET /api/movements/report - Generar reporte de movimientos
router.get('/report', generateMovementsReport);

module.exports = router;