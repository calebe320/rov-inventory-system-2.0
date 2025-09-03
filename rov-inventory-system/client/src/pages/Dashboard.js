import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Form, 
  Modal, 
  Alert, 
  Badge, 
  InputGroup, 
  Dropdown,
  Table,
  Spinner,
  ListGroup
} from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';

const Dashboard = () => {
  const { spareParts, criticalItems, loading, error, refreshData } = useInventory();
  const [stats, setStats] = useState({
    total: 0,
    inBodega: 0,
    inEmbarcacion: 0,
    critical: 0
  });

  useEffect(() => {
    calculateStats();
  }, [spareParts, criticalItems]);

  const calculateStats = () => {
    const total = spareParts.length;
    const inBodega = spareParts.filter(part => part.location === 'bodega_ciudad_carmen').length;
    const inEmbarcacion = spareParts.filter(part => part.location === 'embarcacion').length;
    const critical = criticalItems.length;

    setStats({ total, inBodega, inEmbarcacion, critical });
  };

  const handleRefresh = () => {
    refreshData();
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
        <p className="mt-3">Cargando datos del inventario...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={handleRefresh}>
            Reintentar
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2">Dashboard - Inventario ROV</h1>
              <p className="text-muted">Vista general del sistema de inventario</p>
            </div>
            <Button variant="outline-primary" onClick={handleRefresh}>
              <i className="bi bi-arrow-clockwise me-2"></i>
              Actualizar
            </Button>
          </div>
        </Col>
      </Row>

      {criticalItems.length > 0 && (
        <Alert variant="warning" className="mb-4">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          <strong>{criticalItems.length} repuestos</strong> están por debajo del nivel mínimo de stock
        </Alert>
      )}

      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title>Total Repuestos</Card.Title>
              <h2 className="text-primary">{stats.total}</h2>
              <Card.Text>En sistema</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title>En Bodega</Card.Title>
              <h2 className="text-success">{stats.inBodega}</h2>
              <Card.Text>Cd. Carmen</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title>En Embarcación</Card.Title>
              <h2 className="text-info">{stats.inEmbarcacion}</h2>
              <Card.Text>Actualizado</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title>Críticos</Card.Title>
              <h2 className="text-danger">{stats.critical}</h2>
              <Card.Text>Necesitan atención</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <Card className="h-100">
            <Card.Header className="card-header-custom text-white">
              <div className="d-flex justify-content-between align-items-center">
                <span>Repuestos Críticos</span>
                <Badge bg="danger">{criticalItems.length}</Badge>
              </div>
            </Card.Header>
            <Card.Body>
              {criticalItems.length > 0 ? (
                <ListGroup variant="flush">
                  {criticalItems.slice(0, 5).map((item) => (
                    <ListGroup.Item key={item._id} className="critical-item">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <strong>{item.name}</strong>
                          <br />
                          <small className="text-muted">Código: {item.code}</small>
                          <br />
                          <span className="text-danger">
                            {item.currentStock} en stock (mínimo: {item.minStock})
                          </span>
                        </div>
                        <Badge bg="secondary">{item.category}</Badge>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <div className="text-center text-muted py-3">
                  <i className="bi bi-check-circle-fill text-success fs-1"></i>
                  <p className="mt-2">No hay repuestos críticos</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="h-100">
            <Card.Header className="card-header-custom text-white">
              Resumen por Categorías
            </Card.Header>
            <Card.Body>
              {/* Aquí iría el resumen por categorías */}
              <div className="text-center text-muted py-3">
                <i className="bi bi-pie-chart fs-1"></i>
                <p className="mt-2">Resumen de categorías pronto</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;