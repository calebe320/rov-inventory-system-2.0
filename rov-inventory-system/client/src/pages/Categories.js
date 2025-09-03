import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Modal, Badge, Spinner, Alert 
} from 'react-bootstrap';
import { useInventory } from '../contexts/InventoryContext';

const Categories = () => {
  const { categories, spareParts, loading, error, addCategory, deleteCategory, updateCategory, refreshData } = useInventory();
  const [showModal, setShowModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', isElectronic: false });
  const [categoryStats, setCategoryStats] = useState({});
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Calcular estadísticas REALES basadas en los repuestos
  useEffect(() => {
    const calculateStats = () => {
      const stats = {};
      
      categories.forEach(cat => {
        const categoryName = cat.name || cat;
        stats[categoryName] = { total: 0, critical: 0 };
      });
      
      spareParts.forEach(part => {
        const categoryName = part.category;
        if (stats[categoryName]) {
          stats[categoryName].total += 1;
          if (part.critical) {
            stats[categoryName].critical += 1;
          }
        }
      });
      
      setCategoryStats(stats);
    };
    
    if (categories.length > 0) {
      calculateStats();
    }
  }, [categories, spareParts]);

  const handleAddCategory = async (categoryData) => {
    setActionLoading(true);
    try {
      await addCategory(categoryData);
      showAlert('Categoría agregada correctamente', 'success');
      setShowModal(false);
      setNewCategory({ name: '', description: '', isElectronic: false });
      await refreshData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Error al crear categoría', 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateCategory = async (categoryData) => {
    setActionLoading(true);
    try {
      await updateCategory(editingCategory._id, categoryData);
      showAlert('Categoría actualizada correctamente', 'success');
      setShowModal(false);
      setEditingCategory(null);
      setNewCategory({ name: '', description: '', isElectronic: false });
      await refreshData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Error al actualizar categoría', 'danger');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setNewCategory({
      name: category.name || category,
      description: category.description || '',
      isElectronic: category.isElectronic || false
    });
    setShowModal(true);
  };

  const handleDeleteCategory = async (category) => {
    const categoryName = category.name || category;
    const stats = categoryStats[categoryName] || { total: 0, critical: 0 };
    
    if (stats.total > 0) {
      showAlert(`No se puede eliminar la categoría "${categoryName}" porque tiene ${stats.total} repuestos asociados.`, 'warning');
      return;
    }

    if (window.confirm(`¿Estás seguro de eliminar la categoría "${categoryName}"?`)) {
      setActionLoading(true);
      try {
        await deleteCategory(category._id);
        showAlert('Categoría eliminada correctamente', 'success');
        await refreshData();
      } catch (err) {
        const errorMsg = err.response?.data?.message || 'Error al eliminar categoría';
        showAlert(errorMsg, 'danger');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const totalItems = Object.values(categoryStats).reduce((sum, stat) => sum + stat.total, 0);
  const totalCritical = Object.values(categoryStats).reduce((sum, stat) => sum + stat.critical, 0);
  const electronicCategories = categories.filter(c => c.isElectronic).length;

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando categorías...</span>
        </Spinner>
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
          <h1 className="h2">Gestión de Categorías</h1>
          <p className="text-muted">Organiza tus repuestos por categorías</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => {
              setEditingCategory(null);
              setNewCategory({ name: '', description: '', isElectronic: false });
              setShowModal(true);
            }} 
            disabled={actionLoading}
          >
            {actionLoading ? <Spinner size="sm" /> : <i className="bi bi-plus-circle me-2"></i>}
            Nueva Categoría
          </Button>
        </Col>
      </Row>

      <Row>
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Lista de Categorías</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive striped hover>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Tipo</th>
                    <th>Repuestos</th>
                    <th>Críticos</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => {
                    const categoryName = category.name || category;
                    const stats = categoryStats[categoryName] || { total: 0, critical: 0 };
                    
                    return (
                      <tr key={category._id || category}>
                        <td>
                          <strong>{categoryName}</strong>
                        </td>
                        <td>
                          <small className="text-muted">
                            {category.description || 'Sin descripción'}
                          </small>
                        </td>
                        <td>
                          <Badge bg={category.isElectronic ? 'info' : 'secondary'}>
                            {category.isElectronic ? 'Electrónica' : 'General'}
                          </Badge>
                        </td>
                        <td>
                          <span className="badge bg-primary rounded-pill">
                            {stats.total} items
                          </span>
                        </td>
                        <td>
                          {stats.critical > 0 ? (
                            <span className="badge bg-danger rounded-pill">
                              {stats.critical} críticos
                            </span>
                          ) : (
                            <span className="badge bg-success rounded-pill">
                              0 críticos
                            </span>
                          )}
                        </td>
                        <td>
                          <Button 
                            variant="outline-secondary" 
                            size="sm" 
                            className="me-1"
                            title="Editar"
                            onClick={() => handleEditCategory(category)}
                            disabled={actionLoading}
                          >
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteCategory(category)}
                            title={stats.total > 0 ? 'No se puede eliminar (tiene repuestos)' : 'Eliminar'}
                            disabled={actionLoading || stats.total > 0}
                          >
                            {actionLoading ? (
                              <Spinner size="sm" />
                            ) : (
                              <i className="bi bi-trash"></i>
                            )}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="sticky-top" style={{ top: '100px' }}>
            <Card.Header>
              <h6 className="mb-0">Estadísticas Reales</h6>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Total categorías:</span>
                <strong>{categories.length}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Categorías electrónicas:</span>
                <strong>{electronicCategories}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Total repuestos:</span>
                <strong>{totalItems}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Repuestos críticos:</span>
                <strong className="text-danger">{totalCritical}</strong>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal para nueva/editar categoría */}
      <CategoryModal
        show={showModal}
        onHide={() => {
          setShowModal(false);
          setEditingCategory(null);
          setNewCategory({ name: '', description: '', isElectronic: false });
        }}
        onSave={editingCategory ? handleUpdateCategory : handleAddCategory}
        category={newCategory}
        setCategory={setNewCategory}
        loading={actionLoading}
        isEditing={!!editingCategory}
      />
    </Container>
  );
};

// Componente Modal para Categorías
const CategoryModal = ({ show, onHide, onSave, category, setCategory, loading, isEditing }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(category);
  };

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{isEditing ? 'Editar Categoría' : 'Nueva Categoría'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Nombre de la Categoría *</Form.Label>
            <Form.Control
              type="text"
              value={category.name}
              onChange={(e) => setCategory({...category, name: e.target.value})}
              placeholder="Ej: Sensores, Tarjetas, etc."
              required
              readOnly={isEditing}
            />
            {isEditing && (
              <Form.Text className="text-muted">
                El nombre de la categoría no se puede modificar.
              </Form.Text>
            )}
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={category.description}
              onChange={(e) => setCategory({...category, description: e.target.value})}
              placeholder="Describe esta categoría..."
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Categoría de componentes electrónicos"
              checked={category.isElectronic}
              onChange={(e) => setCategory({...category, isElectronic: e.target.checked})}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? <Spinner size="sm" /> : (isEditing ? 'Actualizar' : 'Crear')}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default Categories;