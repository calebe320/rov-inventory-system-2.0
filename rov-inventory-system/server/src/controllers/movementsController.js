const Movement = require('../models/Movement');
const { validationResult } = require('express-validator');

// ==================== FUNCIONES DEL CONTROLADOR ====================

// Obtener movimientos con paginación
const getMovements = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, type, entity, startDate, endDate } = req.query;
    
    // Construir filtros
    const filters = {};
    if (type) filters.type = type;
    if (entity) filters.entity = entity;
    
    // Filtro por fecha
    if (startDate || endDate) {
      filters.timestamp = {};
      if (startDate) filters.timestamp.$gte = new Date(startDate);
      if (endDate) filters.timestamp.$lte = new Date(endDate);
    }
    
    const movements = await Movement.find(filters)
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Movement.countDocuments(filters);
    
    res.json({
      success: true,
      data: movements,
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

// Obtener todos los movimientos sin paginación (para reportes)
const getAllMovements = async (req, res, next) => {
  try {
    const { type, entity, startDate, endDate } = req.query;
    
    const filters = {};
    if (type) filters.type = type;
    if (entity) filters.entity = entity;
    
    if (startDate || endDate) {
      filters.timestamp = {};
      if (startDate) filters.timestamp.$gte = new Date(startDate);
      if (endDate) filters.timestamp.$lte = new Date(endDate);
    }
    
    const movements = await Movement.find(filters)
      .sort({ timestamp: -1 })
      .limit(1000); // Límite razonable para evitar sobrecarga
    
    res.json({
      success: true,
      data: movements,
      total: movements.length
    });
  } catch (error) {
    next(error);
  }
};

// Crear nuevo movimiento
const createMovement = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const movement = new Movement(req.body);
    await movement.save();

    res.status(201).json({
      success: true,
      data: movement
    });
  } catch (error) {
    next(error);
  }
};

// Generar reporte de movimientos
const generateMovementsReport = async (req, res, next) => {
  try {
    const { format = 'pdf', ...filters } = req.query;
    
    const movementFilters = {};
    if (filters.type) movementFilters.type = filters.type;
    if (filters.entity) movementFilters.entity = filters.entity;
    
    if (filters.startDate || filters.endDate) {
      movementFilters.timestamp = {};
      if (filters.startDate) movementFilters.timestamp.$gte = new Date(filters.startDate);
      if (filters.endDate) movementFilters.timestamp.$lte = new Date(filters.endDate);
    }
    
    const movements = await Movement.find(movementFilters)
      .sort({ timestamp: -1 })
      .limit(1000);
    
    if (format === 'pdf') {
      await generateMovementsPDF(res, movements, filters);
    } else if (format === 'excel') {
      await generateMovementsExcel(res, movements, filters);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Formato no válido. Use pdf o excel'
      });
    }
    
    req.movementData = {
      type: 'consulta',
      entity: 'reporte',
      entityId: null,
      entityName: 'Reporte de Movimientos',
      details: `Generación de reporte en formato ${format} con ${movements.length} movimientos`,
      user: req.user.name,
      userEmail: req.user.email
    };
    
  } catch (error) {
    next(error);
  }
};

// Función helper para registrar movimientos
const logMovement = async (movementData) => {
  try {
    const movement = new Movement(movementData);
    await movement.save();
    return movement;
  } catch (error) {
    console.error('Error logging movement:', error);
  }
};

// ==================== FUNCIONES DE GENERACIÓN DE REPORTES ====================

// Función para generar PDF de movimientos
async function generateMovementsPDF(res, movements, filters) {
  try {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument();
    
    const filename = `movements_report_${Date.now()}.pdf`;
    
    res.setHeader('Content-Dposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    
    doc.pipe(res);
    
    // Encabezado
    doc.fontSize(20).text('Reporte de Movimientos - ROV Leopard 1702', 100, 50);
    doc.fontSize(12).text(`Generado: ${new Date().toLocaleString('es-MX')}`, 100, 80);
    doc.text(`Total de movimientos: ${movements.length}`, 100, 95);
    
    // Tabla de movimientos
    let y = 130;
    doc.fontSize(10);
    
    // Encabezados de tabla
    doc.font('Helvetica-Bold');
    doc.text('Fecha/Hora', 50, y);
    doc.text('Tipo', 150, y);
    doc.text('Entidad', 200, y);
    doc.text('Descripción', 280, y);
    doc.text('Usuario', 450, y);
    
    y += 20;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;
    doc.font('Helvetica');
    
    // Datos de movimientos
    movements.forEach((movement) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      
      doc.text(new Date(movement.timestamp).toLocaleString('es-MX'), 50, y);
      doc.text(movement.type, 150, y);
      doc.text(movement.entity, 200, y);
      doc.text(movement.details, 280, y, { width: 160, ellipsis: true });
      doc.text(movement.user, 450, y);
      
      y += 20;
    });
    
    doc.end();
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar el reporte PDF'
    });
  }
}

// Función para generar Excel de movimientos
async function generateMovementsExcel(res, movements, filters) {
  try {
    const ExcelJS = require('exceljs');
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Movimientos');
    
    // Encabezados
    worksheet.columns = [
      { header: 'Fecha y Hora', key: 'timestamp', width: 20 },
      { header: 'Tipo', key: 'type', width: 15 },
      { header: 'Entidad', key: 'entity', width: 15 },
      { header: 'Nombre', key: 'entityName', width: 30 },
      { header: 'Detalles', key: 'details', width: 40 },
      { header: 'Usuario', key: 'user', width: 20 },
      { header: 'Email', key: 'userEmail', width: 25 }
    ];
    
    // Datos
    movements.forEach(movement => {
      worksheet.addRow({
        timestamp: new Date(movement.timestamp).toLocaleString('es-MX'),
        type: movement.type,
        entity: movement.entity,
        entityName: movement.entityName,
        details: movement.details,
        user: movement.user,
        userEmail: movement.userEmail
      });
    });
    
    const filename = `movimientos_report_${Date.now()}.xlsx`;
    
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    await workbook.xlsx.write(res);
  } catch (error) {
    console.error('Error generating Excel:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar el reporte Excel'
    });
  }
}

// ==================== EXPORTACIONES ====================

module.exports = {
  getMovements,
  getAllMovements,
  createMovement,
  generateMovementsReport,
  logMovement
};