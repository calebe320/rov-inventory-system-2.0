import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, Form, Table, Alert, Spinner 
} from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';
import { inventoryService, downloadFile } from '../services/inventoryService';

const Reports = () => {
  const { spareParts, criticalItems, categories } = useInventory();
  const [reportType, setReportType] = useState('inventory');
  const [format, setFormat] = useState('pdf');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [previewData, setPreviewData] = useState([]);

  // Actualizar previewData cuando cambien los filtros
  useEffect(() => {
    if (reportType === 'inventory') {
      let filteredData = spareParts;
      if (selectedCategory !== 'all') {
        filteredData = spareParts.filter(part => part.category === selectedCategory);
      }
      setPreviewData(filteredData.slice(0, 10));
    } else {
      setPreviewData(criticalItems.slice(0, 10));
    }
  }, [reportType, selectedCategory, spareParts, criticalItems]);

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      let response;
      
      if (reportType === 'inventory') {
        response = await inventoryService.generateInventoryReport(format, selectedCategory);
      } else if (reportType === 'critical') {
        response = await inventoryService.generateCriticalReport(format);
      }
      
      // Crear nombre de archivo correcto
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      let filename = '';
      
      if (reportType === 'inventory') {
        filename = `inventario_${selectedCategory === 'all' ? 'completo' : selectedCategory}_${timestamp}`;
      } else {
        filename = `items_criticos_${timestamp}`;
      }
      
      // Agregar extensión correcta
      filename += format === 'pdf' ? '.pdf' : '.xlsx';
      
      // Descargar archivo
      downloadFile(response.data, filename);
      
      showAlert(`Reporte generado y descargado como ${filename}`, 'success');
      
    } catch (err) {
      console.error('Report generation error:', err);
      showAlert('Error al generar el reporte. Verifica la consola para más detalles.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const getTotalItems = () => {
    if (reportType === 'inventory') {
      return selectedCategory === 'all' 
        ? spareParts.length 
        : spareParts.filter(p => p.category === selectedCategory).length;
    }
    return criticalItems.length;
  };

  return (
    <Container fluid>
      {alert.show && (
        <Alert variant={alert.type} className="position-fixed top-0 end-0 m-3" style={{ zIndex: 1050 }}>
          {alert.message}
        </Alert>
      )}

      <Row className="mb-4">
        <Col>
          <h1>Reportes</h1>
          <p className="text-muted">Genera reportes del inventario ROV</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Generar Reporte</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Reporte</Form.Label>
                  <Form.Select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <option value="inventory">Inventario Completo</option>
                    <option value="critical">Items Críticos</option>
                  </Form.Select>
                </Form.Group>

                {reportType === 'inventory' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Categoría</Form.Label>
                    <Form.Select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      <option value="all">Todas las categorías</option>
                      {categories.map(cat => (
                        <option key={cat._id || cat} value={cat.name || cat}>
                          {cat.name || cat}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                )}

                <Form.Group className="mb-3">
                  <Form.Label>Formato</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="radio"
                      name="format"
                      id="pdf-format"
                      label="PDF"
                      checked={format === 'pdf'}
                      onChange={() => setFormat('pdf')}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      name="format"
                      id="excel-format"
                      label="Excel"
                      checked={format === 'excel'}
                      onChange={() => setFormat('excel')}
                    />
                  </div>
                </Form.Group>

                <Button 
                  variant="primary" 
                  onClick={handleGenerateReport} 
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <Spinner size="sm" className="me-2" />
                  ) : (
                    <i className="bi bi-file-earmark-text me-2"></i>
                  )}
                  Generar Reporte
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Estadísticas</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Tipo de reporte:</span>
                <strong>{reportType === 'inventory' ? 'Inventario' : 'Items Críticos'}</strong>
              </div>
              
              {reportType === 'inventory' && (
                <div className="d-flex justify-content-between mb-2">
                  <span>Categoría:</span>
                  <strong>{selectedCategory === 'all' ? 'Todas' : selectedCategory}</strong>
                </div>
              )}
              
              <div className="d-flex justify-content-between mb-2">
                <span>Total items:</span>
                <strong>{getTotalItems()}</strong>
              </div>
              
              <div className="d-flex justify-content-between mb-2">
                <span>Items críticos:</span>
                <strong className="text-danger">{criticalItems.length}</strong>
              </div>
              
              <div className="d-flex justify-content-between mb-2">
                <span>Formato:</span>
                <strong>{format.toUpperCase()}</strong>
              </div>

              <hr />
              
              <small className="text-muted">
                {format === 'pdf' 
                  ? 'PDF es ideal para imprimir y compartir' 
                  : 'Excel es ideal para análisis y procesamiento de datos'
                }
              </small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                Vista Previa - {reportType === 'inventory' ? 'Inventario' : 'Items Críticos'}
                {selectedCategory !== 'all' && ` (${selectedCategory})`}
              </h5>
              <small className="text-muted">
                Mostrando {Math.min(previewData.length, 10)} de {getTotalItems()} items
              </small>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover size="sm">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Stock</th>
                    <th>Mínimo</th>
                    <th>Estado</th>
                    <th>Ubicación</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((item) => (
                    <tr key={item._id} className={item.critical ? 'table-danger' : ''}>
                      <td>
                        <strong>{item.code}</strong>
                        {item.critical && (
                          <i className="bi bi-exclamation-triangle-fill text-danger ms-2"></i>
                        )}
                      </td>
                      <td>{item.name}</td>
                      <td>{item.category}</td>
                      <td>
                        <span className={item.currentStock <= item.minStock ? 'text-danger fw-bold' : ''}>
                          {item.currentStock}
                        </span>
                      </td>
                      <td>{item.minStock}</td>
                      <td>
                        <span className={`badge ${item.critical ? 'bg-danger' : 'bg-success'}`}>
                          {item.critical ? 'CRÍTICO' : 'NORMAL'}
                        </span>
                      </td>
                      <td>
                        <small className="text-muted">
                          {item.location === 'bodega_ciudad_carmen' ? 'Bodega' : 'Embarcación'}
                        </small>
                      </td>
                    </tr>
                  ))}
                  {previewData.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-3">
                        {reportType === 'inventory' ? 
                          'No hay items en el inventario' : 
                          'No hay items críticos en este momento'
                        }
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Reports;