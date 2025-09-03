const express = require('express');
const { generateInventoryReport, generateCriticalItemsReport } = require('../controllers/reportsController');
const auth = require('../middleware/auth');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);

// GET /api/reports/inventory - Generar reporte de inventario
router.get('/inventory', generateInventoryReport);

// GET /api/reports/critical - Generar reporte de items críticos
router.get('/critical', generateCriticalItemsReport);

module.exports = router;