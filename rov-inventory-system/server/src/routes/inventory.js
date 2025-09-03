const express = require('express');
const { body } = require('express-validator');
const {
  getSpareParts,
  getSparePart,
  createSparePart,
  updateSparePart,
  deleteSparePart,
  getCriticalItems
} = require('../controllers/inventoryController');
const auth = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);

// GET /api/inventory - Obtener todos los repuestos
router.get('/', getSpareParts);

// GET /api/inventory/critical - Obtener repuestos críticos
router.get('/critical', getCriticalItems);

// GET /api/inventory/:id - Obtener un repuesto específico
router.get('/:id', getSparePart);

// POST /api/inventory - Crear un nuevo repuesto
router.post('/', [
  body('code').notEmpty().withMessage('El código es requerido'),
  body('name').notEmpty().withMessage('El nombre es requerido'),
  body('currentStock').isInt({ min: 0 }).withMessage('Stock debe ser un número positivo'),
  body('minStock').isInt({ min: 0 }).withMessage('Stock mínimo debe ser un número positivo')
], createSparePart);

// PUT /api/inventory/:id - Actualizar un repuesto
router.put('/:id', updateSparePart);

// DELETE /api/inventory/:id - Eliminar un repuesto
router.delete('/:id', deleteSparePart);

module.exports = router;