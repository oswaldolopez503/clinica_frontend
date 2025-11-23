import { defineStore } from 'pinia';
import { doctorService } from '@/service/doctorService'; 

export const useDoctorStore = defineStore('doctors', {
  state: () => ({
    allDoctors: { data: [], per_page: 10, total: 0 },
    currentDoctor: null,
    isLoading: false,
    error: null,          // Mensaje global
    validationErrors: {}, // <-- NUEVO: errores específicos de campos
  }),
  
  getters: {
    doctorCount: (state) => state.allDoctors.total, 
    doctorsList: (state) => state.allDoctors.data,
  },
  
  actions: {
    async loadAllDoctors(params = {}) {
      this.isLoading = true;
      this.error = null;
      this.validationErrors = {};
      try {
        const response = await doctorService.getDoctors(params);
        this.allDoctors = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al cargar los médicos.';
        this.allDoctors = { data: [], per_page: 10, total: 0 };
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async fetchDoctor(id) {
      this.isLoading = true;
      this.currentDoctor = null;
      this.error = null;
      this.validationErrors = {};
      try {
        const response = await doctorService.getDoctor(id);
        this.currentDoctor = response.data;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al cargar el detalle del médico.';
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async createDoctor(payload) {
      this.isLoading = true;
      this.error = null;
      this.validationErrors = {};
      try {
        const response = await doctorService.createDoctor(payload);
        await this.loadAllDoctors();
        return response.data;
      } catch (error) {
        if (error.response?.status === 422) {
          // Guardamos los errores por campo
          this.validationErrors = error.response.data.errors || {};
        } else {
          this.error = error.response?.data?.message || 'Error al crear el doctor.';
        }
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async updateDoctor(id, payload) {
      this.isLoading = true;
      this.error = null;
      this.validationErrors = {};
      try {
        const response = await doctorService.updateDoctor(id, payload);
        await this.loadAllDoctors();
        return response.data;
      } catch (error) {
        if (error.response?.status === 422) {
          this.validationErrors = error.response.data.errors || {};
        } else {
          this.error = error.response?.data?.message || 'Error al actualizar el doctor.';
        }
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async deleteDoctor(id) {
      this.isLoading = true;
      this.error = null;
      try {
        await doctorService.deleteDoctor(id);
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al eliminar el doctor.';
        throw error;
      } finally {
        this.isLoading = false;
      }
    }
  }
});
