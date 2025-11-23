import axios from 'axios';

// Base URL de tu API
const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  // Con credenciales si usas Sanctum
  withCredentials: true,
});

export const doctorService = {
  /**
   * Obtener listado de doctores con parámetros opcionales (paginación, búsqueda)
   * @param {Object} params
   */
  getDoctors(params = {}) {
    return apiClient.get('/doctors', { params });
  },

  /**
   * Obtener un doctor por ID
   * @param {number} id
   */
  getDoctor(id) {
    return apiClient.get(`/doctors/${id}`);
  },

  /**
   * Crear un nuevo doctor
   * @param {Object} payload
   */
  createDoctor(payload) {
    return apiClient.post('/doctors', payload);
  },

  /**
   * Actualizar un doctor existente
   * @param {number} id
   * @param {Object} payload
   */
  updateDoctor(id, payload) {
    return apiClient.put(`/doctors/${id}`, payload);
  },

  /**
   * Eliminar un doctor
   * @param {number} id
   */
  deleteDoctor(id) {
    return apiClient.delete(`/doctors/${id}`);
  },
};
