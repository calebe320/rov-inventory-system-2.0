import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <Container className="text-center py-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="border-0 shadow-lg">
            <Card.Body className="p-5">
              <div style={{ fontSize: '6rem', color: '#0a4f7a' }}>
                <i className="bi bi-exclamation-octagon"></i>
              </div>
              
              <h1 className="h2 mt-4 text-primary">404 - Página No Encontrada</h1>
              
              <p className="text-muted mb-4">
                La página que estás buscando no existe o ha sido movida.
              </p>
              
              <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                <Button 
                  as={Link} 
                  to="/" 
                  variant="primary" 
                  size="lg"
                  className="me-md-2"
                >
                  <i className="bi bi-house me-2"></i>
                  Volver al Inicio
                </Button>
                
                <Button 
                  variant="outline-secondary" 
                  size="lg"
                  onClick={() => window.history.back()}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Volver Atrás
                </Button>
              </div>
              
              <hr className="my-4" />
              
              <small className="text-muted">
                Si crees que esto es un error, contacta al administrador del sistema.
              </small>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotFound;