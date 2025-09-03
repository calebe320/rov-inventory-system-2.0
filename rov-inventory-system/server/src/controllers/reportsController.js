const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const SparePart = require('../models/SparePart');
const Movement = require('../models/Movement');
const path = require('path');
const fs = require('fs');

// Crear directorio de downloads si no existe
const downloadsDir = path.join(__dirname, '../../downloads');
if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
}

// Generar reporte de inventario
exports.generateInventoryReport = async (req, res, next) => {
  try {
    const { format = 'pdf', category } = req.query;
    
    // Filtrar repuestos
    const filters = {};
    if (category && category !== 'all') filters.category = category;
    
    const spareParts = await SparePart.find(filters).sort({ category: 1, name: 1 });
    
    if (format === 'pdf') {
      await generateInventoryPDF(res, spareParts, category);
    } else if (format === 'excel') {
      await generateInventoryExcel(res, spareParts, category);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Formato no válido. Use pdf o excel'
      });
    }
    
    // Registrar movimiento
    req.movementData = {
      type: 'consulta',
      entity: 'reporte',
      entityId: null,
      entityName: `Reporte de Inventario - ${category || 'Todos'}`,
      details: `Generación de reporte en formato ${format}`,
      user: req.user.name,
      userEmail: req.user.email
    };
    
  } catch (error) {
    next(error);
  }
};

// Generar reporte de items críticos
exports.generateCriticalItemsReport = async (req, res, next) => {
  try {
    const { format = 'pdf' } = req.query;
    
    const criticalItems = await SparePart.find({
      $expr: { $lte: ['$currentStock', '$minStock'] }
    }).sort({ currentStock: 1 });
    
    if (format === 'pdf') {
      await generateCriticalPDF(res, criticalItems);
    } else if (format === 'excel') {
      await generateCriticalExcel(res, criticalItems);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Formato no válido. Use pdf o excel'
      });
    }
    
    // Registrar movimiento
    req.movementData = {
      type: 'consulta',
      entity: 'reporte',
      entityId: null,
      entityName: 'Reporte de Items Críticos',
      details: `Generación de reporte en formato ${format}`,
      user: req.user.name,
      userEmail: req.user.email
    };
    
  } catch (error) {
    next(error);
  }
};

// Función para generar PDF de inventario
async function generateInventoryPDF(res, spareParts, category) {
  try {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument();
    
    const filename = `inventario_${category || 'completo'}_${Date.now()}.pdf`;
    
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    
    doc.pipe(res);
    
    // Encabezado
    doc.fontSize(20).text('Reporte de Inventario ROV', 100, 50);
    doc.fontSize(12).text(`Generado: ${new Date().toLocaleString('es-MX')}`, 100, 80);
    doc.text(`Categoría: ${category || 'Todas'}`, 100, 95);
    doc.text(`Total de items: ${spareParts.length}`, 100, 110);
    
    // Contador de items críticos
    const criticalCount = spareParts.filter(part => part.critical).length;
    if (criticalCount > 0) {
      doc.fillColor('red').text(`Items críticos: ${criticalCount}`, 100, 125);
      doc.fillColor('black');
    }
    
    // Tabla
    let y = 150;
    doc.fontSize(10);
    
    // Encabezados de tabla
    doc.font('Helvetica-Bold');
    doc.text('Código', 50, y);
    doc.text('Nombre', 120, y);
    doc.text('Categoría', 220, y);
    doc.text('Stock', 300, y);
    doc.text('Mínimo', 350, y);
    doc.text('Estado', 400, y);
    doc.text('Ubicación', 450, y);
    
    y += 20;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;
    doc.font('Helvetica');
    
    // Datos
    spareParts.forEach((part) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
        
        // Encabezados en nueva página
        doc.font('Helvetica-Bold');
        doc.text('Código', 50, y);
        doc.text('Nombre', 120, y);
        doc.text('Categoría', 220, y);
        doc.text('Stock', 300, y);
        doc.text('Mínimo', 350, y);
        doc.text('Estado', 400, y);
        doc.text('Ubicación', 450, y);
        
        y += 20;
        doc.moveTo(50, y).lineTo(550, y).stroke();
        y += 10;
        doc.font('Helvetica');
      }
      
      // Resaltar items críticos
      if (part.critical) {
        doc.fillColor('red');
      }
      
      doc.text(part.code, 50, y);
      doc.text(part.name, 120, y, { width: 90, ellipsis: true });
      doc.text(part.category, 220, y);
      doc.text(part.currentStock.toString(), 300, y);
      doc.text(part.minStock.toString(), 350, y);
      doc.text(part.critical ? 'CRÍTICO' : 'Normal', 400, y);
      doc.text(part.location === 'bodega_ciudad_carmen' ? 'Bodega' : 'Embarcación', 450, y);
      
      if (part.critical) {
        doc.fillColor('black');
      }
      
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

// Función para generar Excel de inventario
async function generateInventoryExcel(res, spareParts, category) {
  try {
    const ExcelJS = require('exceljs');
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventario');
    
    // Estilos
    const headerStyle = {
      font: { bold: true, color: { argb: 'FFFFFF' } },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: '0a4f7a' } },
      alignment: { vertical: 'middle', horizontal: 'center' }
    };
    
    const criticalStyle = {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCCCB' } }
    };
    
    // Encabezados
    worksheet.columns = [
      { header: 'Código', key: 'code', width: 15 },
      { header: 'Nombre', key: 'name', width: 30 },
      { header: 'Descripción', key: 'description', width: 40 },
      { header: 'Categoría', key: 'category', width: 20 },
      { header: 'Stock Actual', key: 'currentStock', width: 12 },
      { header: 'Stock Mínimo', key: 'minStock', width: 12 },
      { header: 'Estado', key: 'status', width: 15 },
      { header: 'Ubicación', key: 'location', width: 15 },
      { header: 'Proveedor', key: 'supplier', width: 20 }
    ];
    
    // Aplicar estilo a encabezados
    worksheet.getRow(1).eachCell((cell) => {
      cell.style = headerStyle;
    });
    
    // Datos
    spareParts.forEach((part, index) => {
      const row = worksheet.addRow({
        code: part.code,
        name: part.name,
        description: part.description,
        category: part.category,
        currentStock: part.currentStock,
        minStock: part.minStock,
        status: part.critical ? 'CRÍTICO' : 'Normal',
        location: part.location === 'bodega_ciudad_carmen' ? 'Bodega' : 'Embarcación',
        supplier: part.supplier?.name || ''
      });
      
      // Aplicar estilo a items críticos
      if (part.critical) {
        row.eachCell((cell) => {
          cell.style = { ...cell.style, ...criticalStyle };
        });
      }
    });
    
    // Autoajustar columnas
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = Math.min(maxLength + 2, 50);
    });
    
    // Agregar información del reporte
    const lastRow = worksheet.rowCount + 2;
    worksheet.mergeCells(`A${lastRow}:I${lastRow}`);
    worksheet.getCell(`A${lastRow}`).value = 'Reporte de Inventario - ROV Leopard 1702';
    worksheet.getCell(`A${lastRow}`).style = { font: { bold: true, size: 14 }, alignment: { horizontal: 'center' } };
    
    worksheet.getCell(`A${lastRow + 1}`).value = 'Generado:';
    worksheet.getCell(`B${lastRow + 1}`).value = new Date().toLocaleString('es-MX');
    
    worksheet.getCell(`A${lastRow + 2}`).value = 'Categoría:';
    worksheet.getCell(`B${lastRow + 2}`).value = category || 'Todas';
    
    worksheet.getCell(`A${lastRow + 3}`).value = 'Total items:';
    worksheet.getCell(`B${lastRow + 3}`).value = spareParts.length;
    
    const criticalCount = spareParts.filter(part => part.critical).length;
    if (criticalCount > 0) {
      worksheet.getCell(`A${lastRow + 4}`).value = 'Items críticos:';
      worksheet.getCell(`B${lastRow + 4}`).value = criticalCount;
      worksheet.getCell(`B${lastRow + 4}`).style = { font: { color: { argb: 'FF0000' }, bold: true } };
    }
    
    const filename = `inventario_${category || 'completo'}_${Date.now()}.xlsx`;
    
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

// Función para generar PDF de items críticos
async function generateCriticalPDF(res, criticalItems) {
  try {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument();
    
    const filename = `items_criticos_${Date.now()}.pdf`;
    
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    
    doc.pipe(res);
    
    // Encabezado
    doc.fontSize(20).text('Reporte de Items Críticos - ROV Leopard 1702', 100, 50);
    doc.fontSize(12).text(`Generado: ${new Date().toLocaleString('es-MX')}`, 100, 80);
    doc.text(`Total de items críticos: ${criticalItems.length}`, 100, 95);
    
    // Tabla
    let y = 130;
    doc.fontSize(10);
    
    // Encabezados de tabla
    doc.font('Helvetica-Bold');
    doc.text('Código', 50, y);
    doc.text('Nombre', 120, y);
    doc.text('Categoría', 220, y);
    doc.text('Stock Actual', 300, y);
    doc.text('Stock Mínimo', 380, y);
    doc.text('Déficit', 450, y);
    doc.text('Ubicación', 500, y);
    
    y += 20;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;
    doc.font('Helvetica');
    
    // Datos
    criticalItems.forEach((part) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
        
        // Encabezados en nueva página
        doc.font('Helvetica-Bold');
        doc.text('Código', 50, y);
        doc.text('Nombre', 120, y);
        doc.text('Categoría', 220, y);
        doc.text('Stock Actual', 300, y);
        doc.text('Stock Mínimo', 380, y);
        doc.text('Déficit', 450, y);
        doc.text('Ubicación', 500, y);
        
        y += 20;
        doc.moveTo(50, y).lineTo(550, y).stroke();
        y += 10;
        doc.font('Helvetica');
      }
      
      // Siempre en rojo para items críticos
      doc.fillColor('red');
      
      const deficit = part.minStock - part.currentStock;
      
      doc.text(part.code, 50, y);
      doc.text(part.name, 120, y, { width: 90, ellipsis: true });
      doc.text(part.category, 220, y);
      doc.text(part.currentStock.toString(), 300, y);
      doc.text(part.minStock.toString(), 380, y);
      doc.text(`-${deficit}`, 450, y);
      doc.text(part.location === 'bodega_ciudad_carmen' ? 'Bodega' : 'Embarcación', 500, y);
      
      y += 20;
    });
    
    doc.end();
  } catch (error) {
    console.error('Error generating critical PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar el reporte PDF de items críticos'
    });
  }
}

// Función para generar Excel de items críticos
async function generateCriticalExcel(res, criticalItems) {
  try {
    const ExcelJS = require('exceljs');
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Items Críticos');
    
    // Estilos
    const headerStyle = {
      font: { bold: true, color: { argb: 'FFFFFF' } },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'DC3545' } },
      alignment: { vertical: 'middle', horizontal: 'center' }
    };
    
    const criticalStyle = {
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFCCCB' } }
    };
    
    // Encabezados
    worksheet.columns = [
      { header: 'Código', key: 'code', width: 15 },
      { header: 'Nombre', key: 'name', width: 30 },
      { header: 'Descripción', key: 'description', width: 40 },
      { header: 'Categoría', key: 'category', width: 20 },
      { header: 'Stock Actual', key: 'currentStock', width: 12 },
      { header: 'Stock Mínimo', key: 'minStock', width: 12 },
      { header: 'Déficit', key: 'deficit', width: 10 },
      { header: 'Estado', key: 'status', width: 15 },
      { header: 'Ubicación', key: 'location', width: 15 },
      { header: 'Proveedor', key: 'supplier', width: 20 }
    ];
    
    // Aplicar estilo a encabezados
    worksheet.getRow(1).eachCell((cell) => {
      cell.style = headerStyle;
    });
    
    // Datos
    criticalItems.forEach((part) => {
      const deficit = part.minStock - part.currentStock;
      const row = worksheet.addRow({
        code: part.code,
        name: part.name,
        description: part.description,
        category: part.category,
        currentStock: part.currentStock,
        minStock: part.minStock,
        deficit: deficit,
        status: 'CRÍTICO',
        location: part.location === 'bodega_ciudad_carmen' ? 'Bodega' : 'Embarcación',
        supplier: part.supplier?.name || ''
      });
      
      // Aplicar estilo a toda la fila (todos son críticos)
      row.eachCell((cell) => {
        cell.style = { ...cell.style, ...criticalStyle };
      });
    });
    
    // Autoajustar columnas
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = Math.min(maxLength + 2, 50);
    });
    
    // Agregar información del reporte
    const lastRow = worksheet.rowCount + 2;
    worksheet.mergeCells(`A${lastRow}:J${lastRow}`);
    worksheet.getCell(`A${lastRow}`).value = 'Reporte de Items Críticos - ROV Leopard 1702';
    worksheet.getCell(`A${lastRow}`).style = { 
      font: { bold: true, size: 14, color: { argb: 'DC3545' } }, 
      alignment: { horizontal: 'center' } 
    };
    
    worksheet.getCell(`A${lastRow + 1}`).value = 'Generado:';
    worksheet.getCell(`B${lastRow + 1}`).value = new Date().toLocaleString('es-MX');
    
    worksheet.getCell(`A${lastRow + 2}`).value = 'Total items críticos:';
    worksheet.getCell(`B${lastRow + 2}`).value = criticalItems.length;
    worksheet.getCell(`B${lastRow + 2}`).style = { font: { bold: true, color: { argb: 'DC3545' } } };
    
    const filename = `items_criticos_${Date.now()}.xlsx`;
    
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    await workbook.xlsx.write(res);
  } catch (error) {
    console.error('Error generating critical Excel:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar el reporte Excel de items críticos'
    });
  }
}

// Función para generar Excel de movimientos
async function generateMovementsExcel(res, movements, filters) {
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
  
  const filename = `movements_report_${Date.now()}.xlsx`;
  const filepath = path.join(downloadsDir, filename);
  
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  
  await workbook.xlsx.writeFile(filepath);
  await workbook.xlsx.write(res);
}