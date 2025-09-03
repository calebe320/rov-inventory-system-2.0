import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Modal, Alert, Badge, InputGroup, Dropdown,
  Tab, Tabs, Spinner
} from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';

const Inventory = () => {
  const {
    spareParts,
    categories,
    loading,
    error,
    addSparePart,
    updateSparePart,
    deleteSparePart,
    addCategory,
    refreshData
  } = useInventory();

  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [editingPart, setEditingPart] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    // Los datos se cargan automáticamente a través del InventoryContext
  }, []);

  const handleShowDetails = (part) => {
    setSelectedPart(part);
  };

  const handleEdit = (part) => {
    setEditingPart(part);
    setShowModal(true);
  };

  const handleDelete = async (part) => {
    if (window.confirm(`¿Estás seguro de eliminar "${part.name}"?`)) {
      setActionLoading(true);
      try {
        await deleteSparePart(part._id);
        showAlert('Repuesto eliminado correctamente', 'success');
      } catch (err) {
        showAlert('Error al eliminar repuesto', 'danger');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleSavePart = async (partData) => {
    setActionLoading(true);
    try {
      if (editingPart) {
        await updateSparePart(editingPart._id, partData);
        showAlert('Repuesto actualizado correctamente', 'success');
      } else {
        await addSparePart(partData);
        showAlert('Repuesto agregado correctamente', 'success');
      }
      setShowModal(false);
      setEditingPart(null);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Error al guardar repuesto', 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddCategory = async (categoryName, isElectronic) => {
    try {
      await addCategory({ name: categoryName, isElectronic });
      showAlert('Categoría agregada correctamente', 'success');
      setShowCategoryModal(false);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Error al crear categoría', 'danger');
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleRefresh = () => {
    refreshData();
  };

  const filteredParts = spareParts.filter(part => {
    const matchesCategory = filterCategory === 'all' || part.category === filterCategory;
    const matchesSearch = searchTerm === '' || 
      part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      part.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (part.description && part.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando inventario...</span>
        </Spinner>
        <p className="mt-3">Cargando inventario...</p>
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
      {alert.show && (
        <Alert variant={alert.type} className="position-fixed top-0 end-0 m-3" style={{ zIndex: 1050 }}>
          {alert.message}
        </Alert>
      )}

      <Row className="mb-4">
        <Col>
          <h1>Gestión de Inventario</h1>
          <p className="text-muted">Administra los repuestos del ROV Leopard 1702</p>
        </Col>
        <Col xs="auto">
          <Button variant="primary" onClick={() => setShowModal(true)} disabled={actionLoading}>
            {actionLoading ? <Spinner size="sm" /> : <i className="bi bi-plus-circle me-2"></i>}
            Nuevo Repuesto
          </Button>
        </Col>
      </Row>

      {/* Filtros y Búsqueda */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Filtrar por categoría</Form.Label>
                <Form.Select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="all">Todas las categorías</option>
                  {categories.map(cat => (
                    <option key={cat._id || cat} value={cat.name || cat}>
                      {cat.name || cat}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Buscar repuestos</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Buscar por código, nombre o descripción..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  disabled={actionLoading}
                />
              </Form.Group>
            </Col>
            <Col md={2} className="d-flex align-items-end">
              <Button 
                variant="outline-secondary" 
                onClick={handleRefresh}
                disabled={actionLoading}
                className="w-100"
              >
                {actionLoading ? <Spinner size="sm" /> : <i className="bi bi-arrow-clockwise me-2"></i>}
                Actualizar
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tabla de repuestos */}
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>
            Lista de Repuestos ({filteredParts.length})
            {filterCategory !== 'all' && ` - Filtrado: ${filterCategory}`}
          </span>
          <span className="text-muted">
            {actionLoading && <Spinner size="sm" className="me-2" />}
            Total: {spareParts.length} repuestos
          </span>
        </Card.Header>
        <Card.Body>
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredParts.map((part) => (
                <tr key={part._id} className={part.critical ? 'table-danger' : ''}>
                  <td>
                    <strong>{part.code}</strong>
                    {part.critical && (
                      <i className="bi bi-exclamation-triangle-fill text-danger ms-2"></i>
                    )}
                  </td>
                  <td>{part.name}</td>
                  <td>
                    <Badge bg="secondary">{part.category}</Badge>
                    {part.isElectronicCard && (
                      <Badge bg="info" className="ms-1">Electrónica</Badge>
                    )}
                  </td>
                  <td>
                    <span className={part.currentStock <= part.minStock ? 'text-danger fw-bold' : ''}>
                      {part.currentStock}
                    </span>
                  </td>
                  <td>{part.minStock}</td>
                  <td>
                    <Badge bg={part.location === 'bodega_ciudad_carmen' ? 'primary' : 'warning'}>
                      {part.location === 'bodega_ciudad_carmen' ? 'Bodega' : 'Embarcación'}
                    </Badge>
                  </td>
                  <td>
                    {part.isElectronicCard ? (
                      <Badge bg={
                        part.status === 'funcionando' ? 'success' :
                        part.status === 'con_fallas' ? 'danger' :
                        part.status === 'en_reparacion' ? 'warning' : 'secondary'
                      }>
                        {part.status ? part.status.replace('_', ' ') : 'N/A'}
                      </Badge>
                    ) : (
                      <Badge bg={part.critical ? 'danger' : 'success'}>
                        {part.critical ? 'Crítico' : 'Normal'}
                      </Badge>
                    )}
                  </td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleShowDetails(part)}
                      title="Ver detalles"
                      disabled={actionLoading}
                    >
                      <i className="bi bi-eye"></i>
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      size="sm" 
                      className="ms-1"
                      onClick={() => handleEdit(part)}
                      title="Editar"
                      disabled={actionLoading}
                    >
                      <i className="bi bi-pencil"></i>
                    </Button>
                    <Button 
                      variant="outline-danger" 
                      size="sm" 
                      className="ms-1"
                      onClick={() => handleDelete(part)}
                      title="Eliminar"
                      disabled={actionLoading}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {filteredParts.length === 0 && (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-inbox fs-1"></i>
              <p className="mt-3">No se encontraron repuestos</p>
              {searchTerm && (
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => setSearchTerm('')}
                >
                  Limpiar búsqueda
                </Button>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Modal para agregar/editar repuesto */}
      <PartModal 
        show={showModal}
        onHide={() => {
          setShowModal(false);
          setEditingPart(null);
        }}
        onSave={handleSavePart}
        part={editingPart}
        categories={categories}
        loading={actionLoading}
      />

      {/* Modal de detalles */}
      <DetailModal
        part={selectedPart}
        onHide={() => setSelectedPart(null)}
        onEdit={handleEdit}
      />
    </Container>
  );
};

// Componente Modal para Repuestos
const PartModal = ({ show, onHide, onSave, part, categories, loading }) => {
  const [formData, setFormData] = useState(part || {
    code: '',
    name: '',
    description: '',
    category: 'Electronic Cards',
    currentStock: 0,
    minStock: 0,
    location: 'bodega_ciudad_carmen',
    isElectronicCard: false,
    model: '',
    serialNumber: '',
    hostNumber: '',
    status: 'funcionando',
    issues: '',
    supplier: ''
  });

  useEffect(() => {
    if (part) {
      setFormData(part);
    } else {
      setFormData({
        code: '',
        name: '',
        description: '',
        category: 'Electronic Cards',
        currentStock: 0,
        minStock: 0,
        location: 'bodega_ciudad_carmen',
        isElectronicCard: false,
        model: '',
        serialNumber: '',
        hostNumber: '',
        status: 'funcionando',
        issues: '',
        supplier: ''
      });
    }
  }, [part]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{part ? 'Editar Repuesto' : 'Nuevo Repuesto'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Tabs defaultActiveKey="basic" className="mb-3">
            <Tab eventKey="basic" title="Información Básica">
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Código *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.code}
                      onChange={(e) => handleChange('code', e.target.value)}
                      required
                      placeholder="Ej: PX409"
                      disabled={loading}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Nombre *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                      disabled={loading}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Descripción *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  required
                  disabled={loading}
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Categoría *</Form.Label>
                    <Form.Select
                      value={formData.category}
                      onChange={(e) => handleChange('category', e.target.value)}
                      required
                      disabled={loading}
                    >
                      {categories.map(cat => (
                        <option key={cat._id || cat} value={cat.name || cat}>
                          {cat.name || cat}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Ubicación *</Form.Label>
                    <Form.Select
                      value={formData.location}
                      onChange={(e) => handleChange('location', e.target.value)}
                      required
                      disabled={loading}
                    >
                      <option value="bodega_ciudad_carmen">Bodega Cd. Carmen</option>
                      <option value="embarcacion">Embarcación</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Stock Actual *</Form.Label>
                    <Form.Control
                      type="number"
                      min="0"
                      value={formData.currentStock}
                      onChange={(e) => handleChange('currentStock', parseInt(e.target.value))}
                      required
                      disabled={loading}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Stock Mínimo *</Form.Label>
                    <Form.Control
                      type="number"
                      min="0"
                      value={formData.minStock}
                      onChange={(e) => handleChange('minStock', parseInt(e.target.value))}
                      required
                      disabled={loading}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Check
                  type="checkbox"
                  label="Es una tarjeta electrónica"
                  checked={formData.isElectronicCard}
                  onChange={(e) => handleChange('isElectronicCard', e.target.checked)}
                  disabled={loading}
                />
              </Form.Group>
            </Tab>

            {formData.isElectronicCard && (
              <Tab eventKey="electronic" title="Información Electrónica">
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Modelo *</Form.Label>
                      <Form.Control
                        type="text"
                        value={formData.model}
                        onChange={(e) => handleChange('model', e.target.value)}
                        required
                        disabled={loading}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Número de Serie *</Form.Label>
                      <Form.Control
                        type="text"
                        value={formData.serialNumber}
                        onChange={(e) => handleChange('serialNumber', e.target.value)}
                        required
                        disabled={loading}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Número de Host *</Form.Label>
                      <Form.Control
                        type="text"
                        value={formData.hostNumber}
                        onChange={(e) => handleChange('hostNumber', e.target.value)}
                        required
                        disabled={loading}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Estado *</Form.Label>
                      <Form.Select
                        value={formData.status}
                        onChange={(e) => handleChange('status', e.target.value)}
                        required
                        disabled={loading}
                      >
                        <option value="funcionando">Funcionando</option>
                        <option value="con_fallas">Con Fallas</option>
                        <option value="en_reparacion">En Reparación</option>
                        <option value="obsoleto">Obsoleto</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Fallas o Observaciones</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={formData.issues}
                    onChange={(e) => handleChange('issues', e.target.value)}
                    placeholder="Describa las fallas o problemas de la tarjeta..."
                    disabled={loading}
                  />
                </Form.Group>
              </Tab>
            )}
          </Tabs>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <Spinner size="sm" />
            ) : (
              part ? 'Actualizar' : 'Crear'
            )} Repuesto
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

// Componente Modal para Detalles
const DetailModal = ({ part, onHide, onEdit }) => {
  if (!part) return null;

  return (
    <Modal show={!!part} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Detalles del Repuesto</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Row>
          <Col md={6}>
            <h5>{part.name}</h5>
            <p><strong>Código:</strong> {part.code}</p>
            <p><strong>Descripción:</strong> {part.description}</p>
            <p><strong>Categoría:</strong> <Badge bg="secondary">{part.category}</Badge></p>
            <p><strong>Stock Actual:</strong> {part.currentStock}</p>
            <p><strong>Stock Mínimo:</strong> {part.minStock}</p>
            <p>
              <strong>Estado Stock:</strong>{' '}
              <Badge bg={part.critical ? 'danger' : 'success'}>
                {part.critical ? 'CRÍTICO' : 'NORMAL'}
              </Badge>
            </p>
          </Col>
          <Col md={6}>
            <p><strong>Ubicación:</strong> 
              <Badge bg={part.location === 'bodega_ciudad_carmen' ? 'primary' : 'warning'} className="ms-2">
                {part.location === 'bodega_ciudad_carmen' ? 'Bodega Cd. Carmen' : 'Embarcación'}
              </Badge>
            </p>
            
            {part.isElectronicCard && (
              <>
                <hr />
                <h6>Información Electrónica</h6>
                <p><strong>Modelo:</strong> {part.model || 'N/A'}</p>
                <p><strong>Número de Serie:</strong> {part.serialNumber || 'N/A'}</p>
                <p><strong>Número de Host:</strong> {part.hostNumber || 'N/A'}</p>
                <p>
                  <strong>Estado:</strong>{' '}
                  <Badge bg={
                    part.status === 'funcionando' ? 'success' :
                    part.status === 'con_fallas' ? 'danger' :
                    part.status === 'en_reparacion' ? 'warning' : 'secondary'
                  }>
                    {part.status ? part.status.replace('_', ' ').toUpperCase() : 'N/A'}
                  </Badge>
                </p>
                {part.issues && (
                  <p><strong>Fallas:</strong> {part.issues}</p>
                )}
              </>
            )}
          </Col>
        </Row>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cerrar
        </Button>
        <Button variant="primary" onClick={() => onEdit(part)}>
          <i className="bi bi-pencil me-2"></i>
          Editar
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default Inventory;