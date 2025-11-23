// src/service/api.js
import axios from 'axios';

// ✅ Configuración global de Axios
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', 
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ✅ Interceptor para agregar token si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // o donde guardes el token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK') {
      console.error('❌ Error de red o servidor no disponible');
    } else if (error.response?.status === 401) {
      console.warn('⚠️ Sesión expirada o token inválido');
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (error.response?.status === 404) {
      console.error('❌ Ruta no encontrada. Verifica la URL o el método HTTP.');
    } else {
      console.error('❌ Error desconocido:', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
