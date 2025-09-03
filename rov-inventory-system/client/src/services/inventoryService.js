import api from './api';

export const inventoryService = {
  // ==================== REPUESTOS ====================
  
  getSpareParts: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    return api.get(`/inventory?${queryParams.toString()}`);
  },

  getSparePart: (id) => {
    return api.get(`/inventory/${id}`);
  },

  createSparePart: (data) => {
    return api.post('/inventory', data);
  },

  updateSparePart: (id, data) => {
    return api.put(`/inventory/${id}`, data);
  },

  deleteSparePart: (id) => {
    return api.delete(`/inventory/${id}`);
  },

  getCriticalItems: () => {
    return api.get('/inventory/critical');
  },

  // ==================== CATEGORÍAS ====================

  getCategories: () => {
    return api.get('/categories');
  },

  createCategory: (data) => {
    return api.post('/categories', data);
  },

  updateCategory: (id, data) => {
    return api.put(`/categories/${id}`, data);
  },

  deleteCategory: (id) => {
    return api.delete(`/categories/${id}`);
  },

  getCategoryStats: () => {
    return api.get('/categories/stats');
  },

  // ==================== MOVIMIENTOS ====================

  getMovements: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    return api.get(`/movements?${queryParams.toString()}`);
  },

  getAllMovements: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    return api.get(`/movements/all?${queryParams.toString()}`);
  },

  createMovement: (data) => {
    return api.post('/movements', data);
  },

  // ==================== REPORTES ====================
// Generar reporte de inventario
generateInventoryReport: (format = 'pdf', category = 'all') => {
  const params = new URLSearchParams();
  params.append('format', format);
  if (category && category !== 'all') {
    params.append('category', category);
  }
  
  return api.get(`/reports/inventory?${params.toString()}`, {
    responseType: 'blob',
    timeout: 300000
  });
},

// Generar reporte de items críticos - CORREGIDO
generateCriticalReport: (format = 'pdf') => {
  const params = new URLSearchParams();
  params.append('format', format);
  
  return api.get(`/reports/critical?${params.toString()}`, {
    responseType: 'blob',
    timeout: 300000
  });
},

  generateCriticalReport: (format = 'pdf') => {
    return api.get(`/reports/critical?format=${format}`, {
      responseType: 'blob',
      timeout: 300000
    });
  },

  generateMovementsReport: (format = 'pdf', filters = {}) => {
    const params = new URLSearchParams();
    params.append('format', format);
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    return api.get(`/reports/movements?${params.toString()}`, {
      responseType: 'blob',
      timeout: 300000
    });
  },

  // ==================== ESTADÍSTICAS ====================

  getInventoryStats: () => {
    return api.get('/inventory/stats');
  },

  // ==================== UTILIDADES ====================

  searchSpareParts: (searchTerm, filters = {}) => {
    const params = new URLSearchParams();
    params.append('search', searchTerm);
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    return api.get(`/inventory/search?${params.toString()}`);
  },

  checkCodeUnique: (code) => {
    return api.get(`/inventory/check-code/${code}`);
  },

  // ==================== SISTEMA ====================

  healthCheck: () => {
    return api.get('/health');
  }
};

// Función utilitaria para descargar archivos
export const downloadFile = (blobData, filename) => {
  try {
    const blob = new Blob([blobData]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading file:', error);
    return false;
  }
};

// Función utilitaria para manejar errores de API
export const handleApiError = (error) => {
  if (error.response) {
    const { status, data } = error.response;
    
    switch (status) {
      case 401:
        return 'No autorizado. Por favor inicie sesión nuevamente.';
      case 403:
        return 'Acceso denegado. No tiene permisos para esta acción.';
      case 404:
        return 'Recurso no encontrado.';
      case 409:
        return data.message || 'Conflicto de datos.';
      case 422:
        return 'Datos de entrada inválidos.';
      case 500:
        return 'Error interno del servidor. Por favor contacte al administrador.';
      case 503:
        return 'Servicio no disponible. Por favor intente más tarde.';
      default:
        return data.message || `Error del servidor (${status}).`;
    }
  } else if (error.request) {
    return 'Error de conexión. Verifique su conexión a internet e intente nuevamente.';
  } else {
    return 'Error de configuración. Por favor contacte al administrador.';
  }
};

export default inventoryService;