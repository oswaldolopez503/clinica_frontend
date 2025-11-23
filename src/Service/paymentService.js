// src/services/paymentService.js
import api from '@/service/api';

const ENDPOINT = '/payments';

export const paymentService = {
  /** 🔹 Obtener todos los pagos (con filtros opcionales) */
  async getPayments(filters = {}) {
    try {
      const response = await api.get(ENDPOINT, { params: filters });
      return response.data;
    } catch (error) {
      console.error('❌ Error obteniendo pagos:', error);
      throw error;
    }
  },

  /** 🔹 Obtener un pago por ID */
  async getPaymentById(id) {
    try {
      const response = await api.get(`${ENDPOINT}/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Error obteniendo pago:', error);
      throw error;
    }
  },

  /** 🔹 Crear un nuevo pago */
  async createPayment(data) {
    try {
      const response = await api.post(ENDPOINT, data);
      return response.data;
    } catch (error) {
      console.error('❌ Error creando pago:', error);
      throw error;
    }
  },

  /** 🔹 Actualizar un pago */
  async updatePayment(id, data) {
    try {
      const response = await api.put(`${ENDPOINT}/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('❌ Error actualizando pago:', error);
      throw error;
    }
  },

  /** 🔹 Eliminar un pago */
  async deletePayment(id) {
    try {
      const response = await api.delete(`${ENDPOINT}/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Error eliminando pago:', error);
      throw error;
    }
  },
};
