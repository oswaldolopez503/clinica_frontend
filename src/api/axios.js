// src/plugins/axios.js

import axios from 'axios';

// ---------------------------------------------
// 1. BASE URL
// ---------------------------------------------
const API_BASE_URL =
  import.meta.env.VITE_APP_API_BASE_URL || 'http://localhost:8000/api';

// ---------------------------------------------
// 2. Crear instancia de Axios
// ---------------------------------------------
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ---------------------------------------------
// 3. Interceptor de solicitud (SIN TOKEN)
// ---------------------------------------------
apiClient.interceptors.request.use(
  (config) => {
    // No se agrega Authorization para pruebas
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ---------------------------------------------
// 4. Interceptor de respuesta (SIN mensaje 401)
// ---------------------------------------------
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // No se procesa 401 porque no hay token
    return Promise.reject(error);
  }
);

// ---------------------------------------------
// 5. Exportar
// ---------------------------------------------
export default apiClient;
