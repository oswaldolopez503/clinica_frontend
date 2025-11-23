<template>
  <div class="doctor-register-container">
    <div class="card">
      <h2 class="form-title">
        {{ editingDoctorId ? 'Editar Doctor' : 'Registrar Nuevo Doctor' }}
      </h2>

      <form @submit.prevent="saveDoctor" class="doctor-form">
        <div class="form-grid">
          <!-- Nombre -->
          <div class="field">
            <label for="firstName">Nombre(s) <span class="required">*</span></label>
            <input id="firstName" v-model="doctor.first_name" type="text" required placeholder="Ingrese nombre(s)" />
            <small v-if="doctorStore.validationErrors.first_name" class="text-red-500">
              {{ doctorStore.validationErrors.first_name[0] }}
            </small>
          </div>

          <!-- Apellido -->
          <div class="field">
            <label for="lastName">Apellido(s) <span class="required">*</span></label>
            <input id="lastName" v-model="doctor.last_name" type="text" required placeholder="Ingrese apellido(s)" />
            <small v-if="doctorStore.validationErrors.last_name" class="text-red-500">
              {{ doctorStore.validationErrors.last_name[0] }}
            </small>
          </div>

          <!-- Teléfono -->
          <div class="field">
            <label for="phone">Teléfono</label>
            <input id="phone" v-model="doctor.phone" type="text" placeholder="Ingrese teléfono" />
            <small v-if="doctorStore.validationErrors.phone" class="text-red-500">
              {{ doctorStore.validationErrors.phone[0] }}
            </small>
          </div>

          <!-- Género -->
          <div class="field">
            <label for="gender">Género</label>
            <select id="gender" v-model="doctor.gender">
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
            <small v-if="doctorStore.validationErrors.gender" class="text-red-500">
              {{ doctorStore.validationErrors.gender[0] }}
            </small>
          </div>

          <!-- Documento -->
          <div class="field">
            <label for="documentNumber">Número de Documento <span class="required">*</span></label>
            <input
              id="documentNumber"
              v-model="doctor.document_number"
              type="text"
              required
              :disabled="!!editingDoctorId"
              placeholder="Ingrese número de documento"
            />
            <small v-if="doctorStore.validationErrors.document_number" class="text-red-500">
              {{ doctorStore.validationErrors.document_number[0] }}
            </small>
          </div>

          <!-- Especialidad -->
          <div class="field">
            <label for="specialty">Especialidad <span class="required">*</span></label>
            <input id="specialty" v-model="doctor.specialty" type="text" required placeholder="Especialidad" />
            <small v-if="doctorStore.validationErrors.specialty" class="text-red-500">
              {{ doctorStore.validationErrors.specialty[0] }}
            </small>
          </div>

          <!-- Licencia profesional -->
          <div class="field">
            <label for="professionalLicense">Licencia Profesional <span class="required">*</span></label>
            <input
              id="professionalLicense"
              v-model="doctor.professional_license"
              type="text"
              required
              :disabled="!!editingDoctorId"
              placeholder="Ingrese licencia profesional"
            />
            <small v-if="doctorStore.validationErrors.professional_license" class="text-red-500">
              {{ doctorStore.validationErrors.professional_license[0] }}
            </small>
          </div>

          <!-- Fecha de nacimiento -->
          <div class="field">
            <label for="birthDate">Fecha de Nacimiento</label>
            <input id="birthDate" v-model="doctor.birth_date" type="date" />
            <small v-if="doctorStore.validationErrors.birth_date" class="text-red-500">
              {{ doctorStore.validationErrors.birth_date[0] }}
            </small>
          </div>

          <!-- Email -->
          <div class="field">
            <label for="email">Correo <span class="required">*</span></label>
            <input id="email" v-model="doctor.email" type="email" required placeholder="Ingrese correo" />
            <small v-if="doctorStore.validationErrors.email" class="text-red-500">
              {{ doctorStore.validationErrors.email[0] }}
            </small>
          </div>

          <!-- Contraseña -->
          <div class="field">
            <label for="password">
              {{ editingDoctorId ? 'Nueva Contraseña (opcional)' : 'Contraseña' }}
              <span class="required" v-if="!editingDoctorId">*</span>
            </label>
            <input
              id="password"
              v-model="doctor.password"
              type="password"
              :required="!editingDoctorId"
              placeholder="Dejar vacío para no cambiar en edición"
            />
            <small v-if="doctorStore.validationErrors.password" class="text-red-500">
              {{ doctorStore.validationErrors.password[0] }}
            </small>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" @click="cancelEdit">Cancelar</button>
          <button type="submit" class="btn btn-primary">
            {{ editingDoctorId ? 'Guardar Cambios' : 'Registrar Doctor' }}
          </button>
        </div>

        <div v-if="doctorStore.error" class="text-red-500 mt-2">
          {{ doctorStore.error }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useDoctorStore } from "@/store/doctorStore";

const router = useRouter();
const route = useRoute();
const doctorStore = useDoctorStore();

const saving = ref(false);

const initialDoctorState = {
  id: null,
  first_name: "",
  last_name: "",
  phone: "",
  gender: "Masculino",
  document_number: "",
  birth_date: null,
  specialty: "",
  professional_license: "",
  role: "Doctor",
  email: "",
  password: "",
};

const doctor = ref({ ...initialDoctorState });
const editingDoctorId = computed(() => route.params.id || null);

const resetForm = () => {
  doctor.value = { ...initialDoctorState };
  doctorStore.validationErrors = {};
  doctorStore.error = null;
};

const cancelEdit = () => {
  resetForm();
  router.push("/doctors");
};

const loadDoctorForEditing = async () => {
  if (editingDoctorId.value) {
    try {
      await doctorStore.fetchDoctor(editingDoctorId.value);
      const fetched = doctorStore.currentDoctor;
      doctor.value = {
        ...fetched,
        birth_date: fetched.birth_date ? new Date(fetched.birth_date).toISOString().split("T")[0] : "",
        password: "",
      };
    } catch {
      router.push("/doctors");
    }
  }
};

const saveDoctor = async () => {
  saving.value = true;
  doctorStore.validationErrors = {};
  doctorStore.error = null;

  try {
    const payload = { ...doctor.value };

    if (editingDoctorId.value) {
      if (!payload.password) delete payload.password;
      await doctorStore.updateDoctor(editingDoctorId.value, payload);
    } else {
      await doctorStore.createDoctor(payload);
    }
    router.push("/doctors");
  } catch (error) {
    if (error.response && error.response.status === 422) {
      doctorStore.validationErrors = error.response.data.errors || {};
      doctorStore.error = error.response.data.message || "Error de validación";
    } else {
      doctorStore.error = "Ocurrió un error inesperado.";
    }
    console.error(error);
  } finally {
    saving.value = false;
  }
};

onMounted(loadDoctorForEditing);
</script>

<style scoped>
.doctor-register-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
  background: #f9fafb;
  border-radius: 12px;
}

.card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  padding: 2rem;
}

.form-title {
  text-align: center;
  font-size: 1.5rem;
  color: #374151;
  margin-bottom: 1.5rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.field label {
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.4rem;
}

.field input,
.field select {
  width: 100%;
  padding: 0.7rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.field input:focus,
.field select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  outline: none;
}

.required {
  color: #dc2626;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
  font-size: 1rem;
}

.btn-primary {
  background: #2563eb;
  color: white;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.btn-secondary {
  background: #e5e7eb;
  color: #374151;
}

.btn-secondary:hover {
  background: #d1d5db;
}
</style>
