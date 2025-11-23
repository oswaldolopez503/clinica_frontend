// src/stores/appointmentStore.js
import { defineStore } from 'pinia';
import { appointmentService } from '@/service/appointmentService';

export const useAppointmentStore = defineStore('appointments', {
  state: () => ({
    appointments: [],          // Lista de citas
    availableSlots: [],        // Slots de tiempo disponibles
    selectedAppointment: null, // Cita seleccionada
    isLoading: false,
    totalRecords: 0,
    error: null,
  }),

  getters: {
    // Formatea las citas para un calendario tipo FullCalendar
    calendarEvents: (state) => {
      return state.appointments.map(cita => ({
        id: cita.id,
        title: `${cita.patient.name} (${cita.doctor.name})`,
        start: cita.start_time,
        end: cita.end_time,
      }));
    },
  },

  actions: {
    /**
     * Carga la lista de citas desde la API.
     * params puede incluir paginación y filtros: { page, per_page, doctorId, date, etc. }
     */
    async fetchAppointments(params = {}) {
      this.isLoading = true;
      this.error = null;
      try {
        const response = await appointmentService.getAppointments(params);
        this.appointments = response.data.data;
        this.totalRecords = response.data.total;
      } catch (e) {
        this.error = 'Error al cargar las citas. Verifique la conexión con el backend.';
        console.error('Error fetching appointments:', e);
      } finally {
        this.isLoading = false;
      }
    },

    /**
     * Buscar slots de disponibilidad de doctores
     * filters = { doctorId, date }
     */
    async searchAvailability(filters) {
      this.isLoading = true;
      this.error = null;
      this.availableSlots = [];
      try {
        const response = await appointmentService.getAvailability(filters);
        this.availableSlots = response.data; // Ej: ["09:00", "10:00", ...]
      } catch (e) {
        this.error = 'Error al buscar disponibilidad.';
        console.error('Error searching availability:', e);
      } finally {
        this.isLoading = false;
      }
    },

    /**
     * Crear una nueva cita
     */
    async createAppointment(data) {
      this.error = null;
      try {
        const response = await appointmentService.createAppointment(data);
        // Opcional: agregar la cita al estado sin recargar
        // this.appointments.push(response.data);
        return response.data;
      } catch (e) {
        this.error = 'Error al registrar la cita.';
        console.error('Error creating appointment:', e);
        throw e;
      }
    },

    /**
     * Actualizar cita existente
     */
    async updateAppointment(id, data) {
      this.error = null;
      try {
        const response = await appointmentService.updateAppointment(id, data);
        // Opcional: actualizar localmente
        const index = this.appointments.findIndex(a => a.id === id);
        if (index !== -1) this.appointments[index] = response.data;
        return response.data;
      } catch (e) {
        this.error = 'Error al actualizar la cita.';
        console.error('Error updating appointment:', e);
        throw e;
      }
    },

    /**
     * Eliminar cita
     */
    async deleteAppointment(id) {
      this.error = null;
      try {
        await appointmentService.deleteAppointment(id);
        // Eliminar localmente
        this.appointments = this.appointments.filter(a => a.id !== id);
      } catch (e) {
        this.error = 'Error al eliminar la cita.';
        console.error('Error deleting appointment:', e);
        throw e;
      }
    },
  },
});
