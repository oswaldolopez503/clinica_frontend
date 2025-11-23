// src/stores/patientStore.js
import { defineStore } from 'pinia';
import patientService from '@/service/patientService';

/**
 * Convierte la fecha string de API a Date
 */
const convertDateStringToDateObject = (patient) => {
    if (patient && patient.birth_date && typeof patient.birth_date === 'string') {
        return {
            ...patient,
            birth_date: new Date(patient.birth_date),
        };
    }
    return patient;
};

/**
 * Mapea los campos del frontend al formato exacto que el backend espera
 */
const mapPatientFieldsToApi = (patient) => ({
    name: patient.name,
    last_name: patient.last_name || '',
    dui: patient.dui || patient.rut || null,
    birth_date: patient.birth_date || patient.dob || null,
    email: patient.email || null,
    phone: patient.phone || null,
    address: patient.address || null,
    medical_history: patient.medical_history || null,
});

export const usePatientStore = defineStore('patients', {
    state: () => ({
        patients: [],
        selectedPatient: null,
        totalRecords: 0,
        isLoading: false,
    }),

    actions: {
        _handleApiError(error, context = 'API') {
            let errorMessage = error.message || `Error desconocido en ${context}.`;

            if (error.response) {
                if (error.response.status === 422 && error.response.data?.errors) {
                    errorMessage = Object.entries(error.response.data.errors)
                        .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
                        .join(' | ');
                } else if (error.response.data?.message) {
                    errorMessage = error.response.data.message;
                }
            }

            console.error(`❌ Error en ${context}:`, error.response?.data || errorMessage);
            throw new Error(errorMessage);
        },

        // ----------------------------------------------------------
        // CRUD
        // ----------------------------------------------------------

        async fetchPatients(params = {}) {
            this.isLoading = true;
            try {
                const response = await patientService.getPatients(params);
                const dataArray = response.data.data || response.data || [];

                this.patients = dataArray.map(convertDateStringToDateObject);
                this.totalRecords = response.data.total || this.patients.length;
            } catch (error) {
                console.error('❌ Error al obtener pacientes:', error);
                this.patients = [];
                this.totalRecords = 0;
            } finally {
                this.isLoading = false;
            }
        },

        async getPatientById(id) {
            this.isLoading = true;
            try {
                const response = await patientService.getPatientById(id);
                // response.data.patient según tu controlador
                const patientData = convertDateStringToDateObject(response.data.patient || response.data);

                this.selectedPatient = patientData;
                return patientData;
            } catch (error) {
                this.selectedPatient = null;
                this._handleApiError(error, 'getPatientById');
            } finally {
                this.isLoading = false;
            }
        },

        async createPatient(patient) {
            try {
                const dataToSend = mapPatientFieldsToApi(patient);

                const response = await patientService.createPatient(dataToSend);
                const newPatient = convertDateStringToDateObject(response.data.patient);

                this.patients.unshift(newPatient);

                return newPatient;
            } catch (error) {
                this._handleApiError(error, 'createPatient');
            }
        },

        async updatePatient(id, patient) {
            try {
                const dataToSend = mapPatientFieldsToApi(patient);

                const response = await patientService.updatePatient(id, dataToSend);
                const updatedPatient = convertDateStringToDateObject(response.data.patient);

                const index = this.patients.findIndex(p => p.id === id);
                if (index !== -1) {
                    this.patients[index] = { ...this.patients[index], ...updatedPatient };
                }

                if (this.selectedPatient && this.selectedPatient.id === id) {
                    this.selectedPatient = updatedPatient;
                }

                return updatedPatient;
            } catch (error) {
                this._handleApiError(error, 'updatePatient');
            }
        },

        async deletePatient(id) {
            try {
                await patientService.deletePatient(id);
                this.patients = this.patients.filter(p => p.id !== id);

                if (this.selectedPatient && this.selectedPatient.id === id) {
                    this.selectedPatient = null;
                }
            } catch (error) {
                this._handleApiError(error, 'deletePatient');
            }
        },
    },
});
