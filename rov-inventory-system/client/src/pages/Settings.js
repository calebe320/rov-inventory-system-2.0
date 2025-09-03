import React from 'react';
import { Container, Card, Form, Button } from 'react-bootstrap';

const Settings = () => {
  return (
    <Container fluid>
      <Card>
        <Card.Header>
          <h4 className="mb-0">Configuración del Sistema</h4>
        </Card.Header>
        <Card.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Nombre del Sistema</Form.Label>
              <Form.Control type="text" defaultValue="ROV Leopard 1702 Inventory" />
            </Form.Group>
            <Button variant="primary">Guardar Configuración</Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Settings;