import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Alert, Badge, Spinner 
} from 'react-bootstrap';
import { inventoryService } from '../services/inventoryService';

const Movements = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [debugInfo, setDebugInfo] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    entity: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    loadMovements();
  }, []);

  const loadMovements = async (filterParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      setDebugInfo('Cargando movimientos...');

      console.log('🔍 Loading movements with filters:', filterParams);
      
      let response;
      
      // Intentar con ambos endpoints
      try {
        response = await inventoryService.getAllMovements(filterParams);
        console.log('✅ getAllMovements response:', response);
      } catch (firstError) {
        console.log('❌ getAllMovements failed, trying getMovements...');
        response = await inventoryService.getMovements(filterParams);
        console.log('✅ getMovements response:', response);
      }

      // DEBUG: Ver la estructura completa de la respuesta
      console.log('📊 Full response structure:', response);
      
      let movementsData = [];
      
      if (response && response.data) {
        // Diferentes estructuras posibles
        if (Array.isArray(response.data)) {
          movementsData = response.data;
          console.log('✅ Case 1: response.data is array');
        } 
        else if (response.data.data && Array.isArray(response.data.data)) {
          movementsData = response.data.data;
          console.log('✅ Case 2: response.data.data is array');
        }
        else if (response.data.movements && Array.isArray(response.data.movements)) {
          movementsData = response.data.movements;
          console.log('✅ Case 3: response.data.movements is array');
        }
        else {
          console.warn('❌ Unknown response structure:', response.data);
          setDebugInfo('Estructura de respuesta desconocida. Ver consola.');
        }
      }

      console.log('📈 Movements loaded:', movementsData);
      
      setMovements(movementsData);
      
      if (movementsData.length === 0) {
        setDebugInfo('✅ 0 movimientos encontrados. Realiza acciones en el sistema para generar movimientos.');
      } else {
        setDebugInfo(`✅ ${movementsData.length} movimientos cargados correctamente`);
      }

    } catch (err) {
      console.error('💥 Error loading movements:', err);
      console.error('💥 Error response:', err.response);
      
      const errorMsg = err.response?.data?.message || err.message;
      setError(`Error al cargar movimientos: ${errorMsg}`);
      setDebugInfo('❌ Error al conectar con el servidor. Verifica la consola.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    loadMovements(filters);
  };

  const handleClearFilters = () => {
    setFilters({
      type: '',
      entity: '',
      startDate: '',
      endDate: ''
    });
    loadMovements();
  };

  const testConnection = async () => {
    try {
      setDebugInfo('🧪 Probando conexión con el servidor...');
      
      // Test directo al endpoint
      const response = await fetch('http://localhost:3001/api/movements', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        }
      });
      
      const data = await response.json();
      console.log('🧪 Direct fetch result:', data);
      setDebugInfo(`✅ Conexión exitosa. Status: ${response.status}`);
      
    } catch (error) {
      console.error('🧪 Connection test failed:', error);
      setDebugInfo('❌ Error de conexión. Verifica que el servidor esté ejecutándose.');
    }
  };

  const getTypeVariant = (type) => {
    switch (type) {
      case 'creacion': return 'success';
      case 'actualizacion': return 'warning';
      case 'eliminacion': return 'danger';
      case 'consulta': return 'info';
      case 'entrada': return 'success';
      case 'salida': return 'warning';
      case 'transferencia': return 'primary';
      default: return 'secondary';
    }
  };

  const getEntityIcon = (entity) => {
    switch (entity) {
      case 'repuesto': return 'bi-box';
      case 'categoria': return 'bi-tag';
      case 'usuario': return 'bi-person';
      case 'reporte': return 'bi-file-text';
      default: return 'bi-activity';
    }
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando movimientos...</span>
        </Spinner>
        <div className="mt-3">
          <small className="text-muted">{debugInfo}</small>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h1 className="h2">Historial de Movimientos</h1>
          <p className="text-muted">Registro completo de todas las actividades del sistema</p>
        </Col>
        <Col xs="auto">
          <Button variant="outline-info" size="sm" onClick={testConnection}>
            <i className="bi bi-wifi me-1"></i> Probar Conexión
          </Button>
        </Col>
      </Row>

      {/* Panel de Depuración */}
      <Card className="mb-3 bg-light">
        <Card.Header>
          <h6 className="mb-0">🔧 Información de Depuración</h6>
        </Card.Header>
        <Card.Body>
          <small className="text-muted">
            {debugInfo || 'Haz clic en "Probar Conexión" para diagnosticar'}
          </small>
          {error && (
            <Alert variant="danger" className="mt-2 mb-0">
              <strong>Error:</strong> {error}
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Filtros */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Filtros</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Tipo de Movimiento</Form.Label>
                <Form.Select
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                >
                  <option value="">Todos los tipos</option>
                  <option value="consulta">Consultas</option>
                  <option value="creacion">Creaciones</option>
                  <option value="actualizacion">Actualizaciones</option>
                  <option value="eliminacion">Eliminaciones</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Entidad</Form.Label>
                <Form.Select
                  value={filters.entity}
                  onChange={(e) => setFilters({...filters, entity: e.target.value})}
                >
                  <option value="">Todas las entidades</option>
                  <option value="repuesto">Repuestos</option>
                  <option value="categoria">Categorías</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Fecha Inicio</Form.Label>
                <Form.Control
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Fecha Fin</Form.Label>
                <Form.Control
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                />
              </Form.Group>
            </Col>
          </Row>
          <div className="d-flex gap-2">
            <Button variant="primary" onClick={handleFilter}>
              <i className="bi bi-filter me-2"></i>
              Aplicar Filtros
            </Button>
            <Button variant="outline-secondary" onClick={handleClearFilters}>
              <i className="bi bi-x-circle me-2"></i>
              Limpiar
            </Button>
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>Registro de Movimientos</span>
          <span className="text-muted">
            Total: {movements.length} movimientos
          </span>
        </Card.Header>
        <Card.Body>
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Tipo</th>
                <th>Entidad</th>
                <th>Descripción</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((movement) => (
                <tr key={movement._id}>
                  <td>
                    <small>
                      {movement.timestamp ? 
                        new Date(movement.timestamp).toLocaleString('es-MX') : 
                        'N/A'
                      }
                    </small>
                  </td>
                  <td>
                    <Badge bg={getTypeVariant(movement.type)}>
                      {movement.type || 'N/A'}
                    </Badge>
                  </td>
                  <td>
                    <i className={`bi ${getEntityIcon(movement.entity)} me-2`}></i>
                    {movement.entity || 'N/A'}
                  </td>
                  <td>
                    <strong>{movement.entityName || 'Sin nombre'}</strong>
                    <br />
                    <small className="text-muted">{movement.details || 'Sin detalles'}</small>
                  </td>
                  <td>
                    <small>
                      {movement.user || 'Usuario desconocido'}
                      <br />
                      <span className="text-muted">{movement.userEmail || 'Sin email'}</span>
                    </small>
                  </td>
                </tr>
              ))}
              
              {movements.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    <i className="bi bi-inbox fs-1"></i>
                    <p className="mt-2">No hay movimientos registrados</p>
                    <small>
                      Realiza alguna acción en el sistema (crear, editar o eliminar repuestos/categorías) 
                      para generar movimientos.
                    </small>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Movements;