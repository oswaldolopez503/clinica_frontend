<template>
  <div class="p-d-flex p-jc-center p-ai-center">
    <div class="p-card p-shadow-12">
      <div class="p-card-header">
        <h1 class="p-text-center">
          <i class="pi pi-user-plus p-mr-2"></i>
          {{ isEditMode ? "Editar Paciente" : "Registro de Paciente" }}
        </h1>
      </div>

      <div class="p-card-body">
        <form @submit.prevent="submitPatient" class="p-fluid two-column-form">
          <div class="form-grid-container">
            <div class="p-field p-col-12">
              <label for="first_name"
                >Nombre(s) <span style="color: red">*</span></label
              >
              <InputText
                id="first_name"
                v-model="patientForm.first_name"
                placeholder="Ejemplo: Ana"
                required
              />
            </div>

            <div class="p-field p-col-12">
              <label for="last_name"
                >Apellido(s) <span style="color: red">*</span></label
              >
              <InputText
                id="last_name"
                v-model="patientForm.last_name"
                placeholder="Ejemplo: Pérez"
                required
              />
            </div>

            <div class="p-field p-col-12">
              <label for="document_number"
                >DUI <span style="color: red">*</span></label
              >
              <InputText
                id="document_number"
                v-model="patientForm.document_number"
                placeholder="Ejemplo: 08765432-1"
                required
              />
            </div>

            <div class="p-field p-col-12">
              <label for="email"
                >Correo electrónico <span style="color: red">*</span></label
              >
              <InputText
                id="email"
                v-model="patientForm.email"
                type="email"
                placeholder="Ejemplo: ana@mail.com"
                required
              />
            </div>

            <div class="p-field p-col-12">
              <label for="phone">Teléfono</label>
              <InputText
                id="phone"
                v-model="patientForm.phone"
                placeholder="Ejemplo: +503 7890-1234"
              />
            </div>

            <div class="p-field p-col-12">
              <label for="address">Dirección</label>
              <InputText
                id="address"
                v-model="patientForm.address"
                placeholder="Dirección completa"
              />
            </div>

            <div class="p-field p-col-12">
                <label for="gender">Género</label>  
              <Dropdown
                id="gender"
                v-model="patientForm.gender"
                :options="genderOptions"
                placeholder="Seleccione el género"
                appendTo="body"
              />
            </div>

            <div class="p-field p-col-12">
              <label for="birth_date">Fecha de nacimiento</label>
              <Calendar
                id="birth_date"
                v-model="patientForm.birth_date"
                dateFormat="yy-mm-dd"
                showIcon
                placeholder="Seleccione una fecha"
                appendTo="body"
              />
            </div>
          </div>
          <div class="p-field full-width-field">
            <label for="medical_history">Notas / Historial Médico</label>
            <Textarea
              id="medical_history"
              v-model="patientForm.medical_history"
              rows="4"
              autoResize
              placeholder="Observaciones médicas o información relevante"
            />
          </div>

          <div class="p-col-12 p-d-flex p-jc-end p-mt-4 full-width-field">
            <Button
              :label="isEditMode ? 'Actualizar Paciente' : 'Registrar Paciente'"
              icon="pi pi-check"
              class="p-button-success p-mr-2"
              type="submit"
              :loading="isSubmitting"
            />
            <Button
              label="Cancelar"
              icon="pi pi-times"
              class="p-button-secondary"
              type="button"
              @click="router.push('/pacientes/listado')"
            />
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { usePatientStore } from "@/store/patientStore";
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import Button from "primevue/button";
import Calendar from "primevue/calendar";
import Dropdown from "primevue/dropdown";

const router = useRouter();
const route = useRoute();
const patientStore = usePatientStore();

const isSubmitting = ref(false);
const genderOptions = ref(["masculino", "femenino", "otro"]);
const patientForm = ref({
  first_name: "",
  last_name: "",
  document_number: "",
  email: "",
  phone: "",
  address: "",
  birth_date: "",
  medical_history: "",
  gender: null,
});

const isEditMode = computed(() => !!route.params.id);

const loadPatient = async () => {
  if (!isEditMode.value) return;

  try {
    const patient = await patientStore.getPatientById(route.params.id);
    if (patient) {
      patientForm.value = {
        first_name: patient.name || "",
        last_name: patient.last_name || "",
        document_number: patient.dui || patient.document_number,
        email: patient.email,
        phone: patient.phone,
        address: patient.address,
        gender: patient.gender || null,
        birth_date: patient.birth_date ? new Date(patient.birth_date) : null,
        medical_history: patient.medical_history,
      };
    }
  } catch (error) {
    console.error("Error al cargar paciente:", error);
    alert("❌ No se pudo cargar la información del paciente.");
    router.push("/pacientes/listado");
  }
};

const submitPatient = async () => {
  // 1. VALIDACIÓN DE CAMPOS REQUERIDOS
  if (
    !patientForm.value.first_name.trim() ||
    !patientForm.value.last_name.trim() ||
    !patientForm.value.document_number.trim() ||
    !patientForm.value.email.trim()
  ) {
    alert(
      "Por favor, ingresa los campos obligatorios: Nombre, Apellido, DUI y Email."
    );
    return;
  }

  isSubmitting.value = true;
  try {
    // 2. CREACIÓN DEL OBJETO DE ENVÍO (dataToSend)
    const dataToSend = {
      // Campos requeridos por el backend:
      name: patientForm.value.first_name.trim(),
      last_name: patientForm.value.last_name.trim(),
      dui: patientForm.value.document_number.trim(),
      email: patientForm.value.email.trim(),

      // Campos opcionales:
      phone: patientForm.value.phone ? patientForm.value.phone.trim() : null,
      address: patientForm.value.address
        ? patientForm.value.address.trim()
        : null,
      gender: patientForm.value.gender || null,
      birth_date:
        patientForm.value.birth_date instanceof Date
          ? `${patientForm.value.birth_date.getFullYear()}-${String(
              patientForm.value.birth_date.getMonth() + 1
            ).padStart(2, "0")}-${String(
              patientForm.value.birth_date.getDate()
            ).padStart(2, "0")}`
          : patientForm.value.birth_date,
      medical_history: patientForm.value.medical_history || null,
    };

    // 3. LLAMADA AL STORE
    if (isEditMode.value) {
      await patientStore.updatePatient(route.params.id, dataToSend);
      alert("✅ Paciente actualizado correctamente.");
    } else {
      await patientStore.createPatient(dataToSend);
      alert("✅ Paciente registrado correctamente.");
    }

    router.push("/pacientes/listado");
  } catch (error) {
    console.error("Error al registrar/actualizar paciente:", error);
    const errorMessage = error.message || "Ocurrió un error desconocido.";
    alert(`❌ ${errorMessage}`);
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  loadPatient();
});
</script>

<style scoped>
/* ===== CONTENEDOR PRINCIPAL CENTRADO ===== */
.p-d-flex.p-jc-center.p-ai-center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 60px);
  background-color: #f3f4f6;
  padding: 2rem;
  box-sizing: border-box;
}

/* ===== TARJETA ===== */
.p-card {
  width: 100%;
  max-width: 900px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin: 0 auto;
}

/* ===== ENCABEZADO (Header) ===== */
.p-card-header {
  background-color: #f9fafb;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e5e7eb;
  text-align: center;
  border-radius: 16px 16px 0 0;
}

.p-card-header h1 {
  color: #1f2937;
  font-size: 2rem;
  margin: 0;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}

.p-card-header i {
  color: #3b82f6;
  margin-right: 0.5rem;
  font-size: 1.5rem;
}

/* ===== FORMULARIO: Contenedor Principal (Flexbox para controlar el flujo vertical) ===== */
.two-column-form {
  display: flex;
  flex-direction: column; /* Apila el grid y los campos full-width */
  gap: 1.5rem; /* Espacio entre el grid y los campos full-width */
  padding: 2rem;
}

/* ===== GRID DE 2 COLUMNAS (Clase custom: form-grid-container) ===== */
.form-grid-container {
    display: grid;
    /* Fuerza el diseño de 2 columnas para todos los campos dentro de este contenedor */
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem; /* Espacio entre los campos */
}

/* Estilo para que los campos fuera del grid (Historial y Botones) ocupen el 100% */
.full-width-field {
    width: 100%;
}

/* ===== CAMPOS (Input, Textarea, Dropdown, Calendar) ===== */
.p-field {
  display: flex;
  flex-direction: column;
}

.p-field label {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

/* Estilos de inputs generales */
.p-inputtext,
.p-textarea,
.p-calendar .p-inputtext,
.p-dropdown {
  border-radius: 10px !important;
  border: 1px solid #d1d5db;
  padding: 0.8rem 1rem;
  font-size: 0.95rem;
  background-color: #ffffff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  width: 100% !important;
  box-sizing: border-box;
  height: 44px;
}

/* Estilo de enfoque */
.p-inputtext:focus,
.p-textarea:focus,
.p-calendar .p-inputtext:focus,
.p-dropdown:focus {
  border-color: #3b82f6 !important;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.p-textarea {
  min-height: 120px;
  height: auto !important;
}

/* ------------------------------------------------------------------ */
/* === CORRECCIÓN ESPECÍFICA PARA EL CAMPO DROPDOWN (GÉNERO) === */
/* ------------------------------------------------------------------ */

/* 1. Sobrescribe la altura y el display para Dropdown (por si el estilo general lo anula) */
.p-dropdown {
    height: 44px;
    display: flex;
    align-items: center;
    position: relative;
    /* Quitamos el overflow: hidden de aquí para no afectar otros elementos */
}

/* 2. Aplica el overflow: hidden y ajustes finos al contenedor del Dropdown */
.p-field:has(#gender) .p-dropdown {
    overflow: hidden !important; /* CLAVE: Oculta las opciones desbordadas solo en el Dropdown de género */
}

/* 3. Asegura que la etiqueta interna (texto) se centre y no desborde. */
.p-dropdown .p-dropdown-label {
    padding: 0 !important; 
    line-height: 1; 
    white-space: nowrap; 
    overflow: hidden; 
    text-overflow: ellipsis; 
    flex-grow: 1; 
    height: 100%; 
    display: flex;
    align-items: center;
}

/* 4. Asegura que el panel de opciones esté oculto por defecto y solo se muestre al abrirse. */
/* Esto puede ser necesario si un estilo global lo está forzando a verse. */
.p-dropdown-panel {
    display: none !important; 
}
.p-dropdown-panel.p-connected-overlay-enter-active,
.p-dropdown-panel.p-connected-overlay-enter-done {
    display: block !important; 
}

/* ------------------------------------------------------------------ */
/* === FIN DE CORRECCIÓN DE DROPDOWN === */
/* ------------------------------------------------------------------ */


/* Ajuste para Calendar */
.p-calendar {
  width: 100%;
}
.p-calendar .p-inputtext {
  height: 44px;
  padding-right: 3rem;
}

/* Estilo para el botón/icono dentro del Calendar */
.p-calendar .p-button {
  background: transparent !important;
  border: none !important;
  color: #3b82f6 !important;
  width: 2.5rem;
  height: 100%;
  position: absolute;
  right: 0;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ===== BOTONES (Acciones del formulario) ===== */
.p-col-12.p-d-flex.p-jc-end.p-mt-4 {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem !important;
}

.p-button {
  font-weight: 600;
  border-radius: 12px !important;
  font-size: 1rem;
  min-width: 160px;
  padding: 0.8rem 1.5rem !important;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

/* Botón principal azul */
.p-button-success {
  background-color: #3b82f6 !important;
  border: none !important;
  color: #ffffff !important;
}

.p-button-success:hover:not(:disabled) {
  background-color: #2563eb !important;
  transform: translateY(-2px);
}

/* Botón secundario gris */
.p-button-secondary {
  background-color: #6b7280 !important;
  border: none !important;
  color: #ffffff !important;
}

.p-button-secondary:hover:not(:disabled) {
  background-color: #4b5563 !important;
  transform: translateY(-2px);
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .form-grid-container {
    grid-template-columns: 1fr;
  }

  .p-card-header h1 {
    font-size: 1.5rem;
  }

  .p-col-12.p-d-flex.p-jc-end.p-mt-4 {
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
  }

  .p-button {
    min-width: unset;
  }
}
</style>