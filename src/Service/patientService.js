// src/service/patientService.js

import api from './api';

/**
 * Servicio para manejar las peticiones CRUD relacionadas con Pacientes
 */
const patientService = {
  /**
   * Obtiene la lista de pacientes
   * GET /api/patients?page=...&search=...
   */
  getPatients(params = {}) {
    return api.get('/patients', { params }).then(res => res.data);
  },

  /**
   * Obtiene un paciente por ID
   * GET /api/patients/{id}
   */
  getPatientById(id) {
    return api.get(`/patients/${id}`).then(res => res.data);
  },

  /**
   * Crea un nuevo paciente
   * POST /api/patients
   */
  createPatient(patientData) {
    return api.post('/patients', patientData).then(res => res.data);
  },

  /**
   * Actualiza un paciente existente
   * PUT /api/patients/{id}
   */
  updatePatient(id, patientData) {
    return api.put(`/patients/${id}`, patientData).then(res => res.data);
  },

  /**
   * Elimina un paciente
   * DELETE /api/patients/{id}
   */
  deletePatient(id) {
    return api.delete(`/patients/${id}`).then(res => res.data);
  },
};

export default patientService;
