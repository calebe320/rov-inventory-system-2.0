import React from 'react';
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const NavigationBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{"name":"Administrador", "email":"admin@rov.com"}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg" className="navbar-custom shadow-sm">
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <i className="bi bi-cpu-fill me-2 fs-4"></i>
          <span className="fw-bold">ROV Leopard 1702</span>
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="main-navbar" />
        
        <Navbar.Collapse id="main-navbar">
          {/* Menú principal */}
          <Nav className="me-auto">
            <Nav.Link 
              as={Link} 
              to="/" 
              className={`mx-2 ${isActive('/')}`}
            >
              <i className="bi bi-speedometer2 me-1"></i>
              Dashboard
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/inventory" 
              className={`mx-2 ${isActive('/inventory')}`}
            >
              <i className="bi bi-box-seam me-1"></i>
              Inventario
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/reports" 
              className={`mx-2 ${isActive('/reports')}`}
            >
              <i className="bi bi-file-earmark-bar-graph me-1"></i>
              Reportes
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/movements" 
              className={`mx-2 ${isActive('/movements')}`}
            >
              <i className="bi bi-arrow-left-right me-1"></i>
              Movimientos
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/categories" 
              className={`mx-2 ${isActive('/categories')}`}
            >
              <i className="bi bi-tags me-1"></i>
              Categorías
            </Nav.Link>
          </Nav>

          {/* Menú de usuario */}
          <Nav>
            <Dropdown align="end">
              <Dropdown.Toggle variant="outline-light" id="user-dropdown" className="d-flex align-items-center">
                <i className="bi bi-person-circle me-2"></i>
                {user.name}
                <i className="bi bi-chevron-down ms-2 small"></i>
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Header>
                  <div className="fw-bold">{user.name}</div>
                  <small className="text-muted">{user.email}</small>
                </Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item as={Link} to="/profile">
                  <i className="bi bi-person me-2"></i>
                  Mi Perfil
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/settings">
                  <i className="bi bi-gear me-2"></i>
                  Configuración
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Cerrar Sesión
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;