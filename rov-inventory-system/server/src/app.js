const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const inventoryRoutes = require('./routes/inventory');
const movementsRoutes = require('./routes/movements');
const reportsRoutes = require('./routes/reports');
const categoriesRoutes = require('./routes/categories');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
const logMovementMiddleware = require('./middleware/logMovement');
app.use(logMovementMiddleware);
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/movements', movementsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/categories', categoriesRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Sistema de Inventario ROV funcionando',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(errorHandler);

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Atlas connected successfully'))
.catch(err => console.log('❌ MongoDB connection error:', err.message));

module.exports = app;