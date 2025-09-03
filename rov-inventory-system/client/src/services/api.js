import axios from 'axios';

// Determinar la URL base dinámicamente para desarrollo y producción
const getBaseURL = () => {
  // Si hay una URL específica en .env, usarla
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // En desarrollo, detectar automáticamente
  if (process.env.NODE_ENV === 'development') {
    const { hostname } = window.location;
    return `http://${hostname}:3001/api`;
  }
  
  // En producción, usar ruta relativa
  return '/api';
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor para agregar el token automáticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.status, error.message);
    
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    if (error.code === 'ECONNREFUSED') {
      console.error('❌ No se puede conectar al servidor. Verifica:');
      console.error('1. Que el servidor esté ejecutándose');
      console.error('2. Que la IP y puerto sean correctos');
      console.error('3. Que no haya firewall bloqueando la conexión');
    }
    
    return Promise.reject(error);
  }
);

export default api;