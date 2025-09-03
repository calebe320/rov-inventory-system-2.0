
const mongoose = require('mongoose');
const SparePart = require('../server/src/models/SparePart');
require('dotenv').config();

const sampleData = [
  {
    code: 'PX409',
    name: 'Sensor de presión',
    description: 'Sensor de presión para ROV Leopard 1702',
    category: 'Sensores',
    currentStock: 2,
    minStock: 5,
    location: 'bodega_ciudad_carmen',
    critical: true,
    supplier: {
      name: 'OceanTech',
      contact: 'contact@oceantech.com'
    }
  },
  {
    code: 'JT-ROV-25',
    name: 'Juntas tóricas',
    description: 'Juntas tóricas de 25mm para sellado',
    category: 'Sellos',
    currentStock: 3,
    minStock: 10,
    location: 'bodega_ciudad_carmen',
    critical: true,
    supplier: {
      name: 'SealPro',
      contact: 'sales@sealpro.com'
    }
  },
  {
    code: 'CAM-HD-ROV',
    name: 'Cámara HD',
    description: 'Cámara de alta definición para ROV',
    category: 'Óptica',
    currentStock: 1,
    minStock: 3,
    location: 'bodega_ciudad_carmen',
    critical: true,
    supplier: {
      name: 'DeepSea Optics',
      contact: 'info@deepseaoptics.com'
    }
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Limpiar la colección
    await SparePart.deleteMany({});
    console.log('Existing data cleared');
    
    // Insertar datos de muestra
    await SparePart.insertMany(sampleData);
    console.log('Sample data inserted successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();