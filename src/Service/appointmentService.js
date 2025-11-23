// src/service/appointmentService.js
import api from '@/service/api';

/**
 * Utilidad para transformar camelCase → snake_case automáticamente
 */
const toSnake = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  const newObj = {};
  for (const key in obj) {
    const snakeKey = key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
    newObj[snakeKey] = obj[key];
  }
  return newObj;
};

export const appointmentService = {
  // ============================================================
  //                  LISTADO DE CITAS
  // ============================================================
  async getAppointments(filters = {}) {
    try {
      const response = await api.get('/appointments', {
        params: toSnake(filters),
      });

      return {
        data: response.data.data || [],
        meta: {
          currentPage: response.data.current_page ?? 1,
          lastPage: response.data.last_page ?? 1,
          perPage: response.data.per_page ?? 10,
          total: response.data.total ?? 0,
        },
      };
    } catch (error) {
      console.error('❌ Error al obtener citas:', error);
      throw error.response?.data || new Error('No se pudieron cargar las citas.');
    }
  },

  // ============================================================
  //              DISPONIBILIDAD DE DOCTOR
  // ============================================================
  async getAvailability(filters = {}) {
    try {
      const params = {
        doctor_id: filters.doctorId,
        date: filters.date?.substring(0, 10),
      };

      const response = await api.get('/appointments/availability', { params });
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener disponibilidad:', error);
      throw error.response?.data || new Error('No se pudo obtener la disponibilidad.');
    }
  },

  // ============================================================
  //                   OBTENER CITA POR ID
  // ============================================================
  async getAppointment(id) {
    try {
      return await api.get(`/appointments/${id}`);
    } catch (error) {
      console.error(`❌ Error al obtener cita ID ${id}:`, error);
      throw error.response?.data || new Error('No se pudo cargar la cita.');
    }
  },

  // ============================================================
  //                       CREAR CITA
  // ============================================================
  async createAppointment(data) {
    try {
      const response = await api.post('/appointments', toSnake(data));
      return response.data;
    } catch (error) {
      console.error('❌ Error al crear cita:', error);
      throw error.response?.data || new Error('No se pudo crear la cita.');
    }
  },

  // ============================================================
  //                      ACTUALIZAR CITA
  // ============================================================
  async updateAppointment(id, data) {
    try {
      const response = await api.put(`/appointments/${id}`, toSnake(data));
      return response.data;
    } catch (error) {
      console.error('❌ Error al actualizar cita:', error);
      throw error.response?.data || new Error('No se pudo actualizar la cita.');
    }
  },

  // ============================================================
  //                      ELIMINAR CITA
  // ============================================================
  async deleteAppointment(id) {
    try {
      const response = await api.delete(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Error al eliminar cita:', error);
      throw error.response?.data || new Error('No se pudo eliminar la cita.');
    }
  },

  // ============================================================
  //                     OBTENER PACIENTES
  // ============================================================
  async getAllPatients() {
    try {
      const response = await api.get('/patients');
      return response.data.data || [];
    } catch (error) {
      console.error('❌ Error al obtener pacientes:', error);
      throw error.response?.data || new Error('No se pudieron cargar los pacientes.');
    }
  },

  // ============================================================
  //                     OBTENER DOCTORES
  // ============================================================
  async getAllDoctors() {
    try {
      const response = await api.get('/doctors');
      return response.data.data || [];
    } catch (error) {
      console.error('❌ Error al obtener doctores:', error);
      throw error.response?.data || new Error('No se pudieron cargar los doctores.');
    }
  },
};
