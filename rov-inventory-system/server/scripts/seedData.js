const mongoose = require('mongoose');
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
  },
  {
    code: 'THR-ROV-150',
    name: 'Thruster 150W',
    description: 'Propulsor submarino 150W',
    category: 'Propulsión',
    currentStock: 4,
    minStock: 2,
    location: 'embarcacion',
    critical: false,
    supplier: {
      name: 'ThrustTech',
      contact: 'sales@thrusttech.com'
    }
  },
  {
    code: 'BAT-LI-100',
    name: 'Batería Li-ion 100Ah',
    description: 'Batería de litio para ROV',
    category: 'Energía',
    currentStock: 6,
    minStock: 3,
    location: 'bodega_ciudad_carmen',
    critical: false,
    supplier: {
      name: 'PowerSystems',
      contact: 'info@powersystems.com'
    }
  }
];

const seedDatabase = async () => {
  try {
    // Conectar a MongoDB Atlas
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB Atlas');
    
    // Importar el modelo
    const SparePart = require('../src/models/SparePart');
    
    // Limpiar la colección existente
    await SparePart.deleteMany({});
    console.log('🗑️  Datos anteriores eliminados');
    
    // Insertar nuevos datos
    await SparePart.insertMany(sampleData);
    console.log('📦 Datos de ejemplo insertados correctamente');
    
    // Mostrar resumen
    const totalItems = await SparePart.countDocuments();
    const criticalItems = await SparePart.countDocuments({ critical: true });
    const bodegaItems = await SparePart.countDocuments({ location: 'bodega_ciudad_carmen' });
    const embarcacionItems = await SparePart.countDocuments({ location: 'embarcacion' });
    
    console.log('\n📊 Resumen:');
    console.log(`Total de repuestos: ${totalItems}`);
    console.log(`Repuestos críticos: ${criticalItems}`);
    console.log(`En bodega (Cd. Carmen): ${bodegaItems}`);
    console.log(`En embarcación: ${embarcacionItems}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Ejecutar solo si es llamado directamente
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;