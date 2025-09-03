import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';

// Components
import NavigationBar from './components/Layout/Navbar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';
import Movements from './pages/Movements';
import Reports from './pages/Reports';
import NotFound from './pages/NotFound'; // ← ¡Esta importación faltaba!

// Context
import { InventoryProvider } from './contexts/InventoryContext';

// Styles
import './App.css';

function App() {
  return (
    <div className="App">
      <InventoryProvider>
        {/* Mostrar navbar en todas las páginas excepto login */}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={
            <>
              <NavigationBar />
              <Container fluid className="main-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/movements" element={<Movements />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Container>
            </>
          } />
        </Routes>
      </InventoryProvider>
    </div>
  );
}

export default App;