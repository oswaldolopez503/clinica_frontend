<template>
  <div class="citas-register-container">
    <h1 class="page-title">
      <i :class="isEditing ? 'pi pi-pencil' : 'pi pi-calendar-plus'"></i>
      {{ isEditing ? "Modificar Cita" : "Registrar Nueva Cita" }}
    </h1>

    <div class="registration-layout-single-card">
      <CardComponent class="appointment-form-card">
        <template #header>
          <i class="pi pi-clock"></i>
          {{ isEditing ? "Editar Detalles de la Cita" : "Detalles de la Cita" }}
        </template>

        <div v-if="isEditing && dataLoading" class="text-center p-4">
          <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
          <p>Cargando datos de la cita...</p>
        </div>

        <form v-else @submit.prevent="submitAppointment">
          <div class="p-field mb-4">
            <label for="patientSelect">Paciente de la Cita</label>
            <select
              id="patientSelect"
              v-model="appointmentForm.patientId"
              required
              @change="updateSelectedPatientInfo"
              class="p-inputtext p-component w-full"
            >
              <option value="" disabled>Seleccione un paciente...</option>
              <option
                v-for="patient in patients"
                :key="patient.id"
                :value="patient.id"
              >
                {{ patient.name }}
              </option>
            </select>
          </div>

          <div v-if="selectedPatient?.id" class="selected-patient-info mb-4">
            <div class="info-item">
              <strong>Nombre:</strong> <span>{{ selectedPatient.name }}</span>
            </div>
            <div class="info-item">
              <strong>RUT:</strong> <span>{{ selectedPatient.rut }}</span>
            </div>
          </div>
          <hr class="my-4" />

          <div class="p-field mb-4">
            <label for="doctorSelect">Doctor</label>
            <select
              id="doctorSelect"
              v-model="appointmentForm.doctorId"
              required
              @change="handleDoctorChange"
              class="p-inputtext p-component w-full"
            >
              <option value="" disabled>Seleccione un doctor...</option>
              <option
                v-for="doctor in doctors"
                :key="doctor.id"
                :value="doctor.id"
              >
                {{ doctor.user?.name || doctor.name }}
              </option>
            </select>
          </div>

          <div class="p-field mb-4">
            <label for="dateSelect">Fecha</label>
            <input
              id="dateSelect"
              type="date"
              v-model="appointmentForm.date"
              required
              @change="updateAvailability"
              class="p-inputtext p-component w-full"
            />
          </div>

          <div class="p-field mb-4">
            <label for="specialty">Especialidad (Motivo de Consulta)</label>
            <input
              id="specialty"
              type="text"
              v-model="appointmentForm.specialty"
              readonly
              required
              placeholder="Se autocompleta al seleccionar un Doctor"
              class="p-inputtext p-component w-full"
            />
          </div>

          <div class="p-field mb-4">
            <label for="value">Valor de la Cita ($)</label>
            <input
              id="value"
              type="number"
              v-model.number="appointmentForm.valor"
              required
              min="0"
              placeholder="Ej: 50"
              class="p-inputtext p-component w-full"
            />
          </div>

          <hr class="my-4" />

          <h3 class="mt-4 mb-3">Horarios Disponibles:</h3>
          <div v-if="availabilityLoading" class="text-center text-blue-500">
            Buscando disponibilidad...
          </div>
          <div v-else-if="availableSlots.length > 0" class="slots-container">
            <button
              v-for="slot in availableSlots"
              :key="slot"
              type="button"
              @click="selectSlot(slot)"
              :class="[
                'slot-button',
                { selected: appointmentForm.time === slot },
              ]"
            >
              {{ slot }}
            </button>
          </div>
          <div
            v-else-if="appointmentForm.doctorId && appointmentForm.date"
            class="text-center text-red-500"
          >
            No hay horarios disponibles para esta fecha.
          </div>
          <div v-else class="text-center text-gray-500">
            Seleccione un Doctor y una Fecha.
          </div>

          <div class="mt-5 action-buttons-group">
            <button
              type="submit"
              class="p-button p-button-lg w-full"
              :class="{
                'p-button-success': !isSubmitting && !isEditing,
                'p-button-warning': !isSubmitting && isEditing,
                'p-disabled':
                  isSubmitting ||
                  !appointmentForm.time ||
                  !appointmentForm.patientId,
              }"
              :disabled="
                isSubmitting ||
                !appointmentForm.time ||
                !appointmentForm.patientId
              "
            >
              <i class="pi pi-check"></i>
              {{
                isSubmitting
                  ? "Guardando..."
                  : isEditing
                  ? "Guardar Cambios"
                  : "Registrar Cita"
              }}
            </button>

            <button
              v-if="isEditing"
              type="button"
              @click="deleteAppointment"
              class="p-button p-button-lg p-button-danger mt-3 w-full"
              :disabled="isSubmitting"
            >
              <i class="pi pi-trash"></i> Eliminar Cita Permanentemente
            </button>
          </div>
        </form>
      </CardComponent>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import apiClient from "@/api/axios";
import CardComponent from "@/components/common/CardComponent.vue";
import { appointmentService } from "@/service/appointmentService";

const router = useRouter();
const route = useRoute();

// --- Estado ---
const isSubmitting = ref(false);
const isEditing = ref(false);
const dataLoading = ref(false);
const appointmentId = ref(null);

const patients = ref([]);
const selectedPatient = ref({ id: null, name: "", rut: "", phone: "" });

const appointmentForm = reactive({
  patientId: "",
  doctorId: "",
  date: "",
  time: "",
  specialty: "",
  valor: null, // El nombre de la variable en el frontend es 'value'
});

const doctors = ref([]);
const availableSlots = ref([]);
const availabilityLoading = ref(false);

// --- Lógica de Carga de Catálogos y Datos ---

const loadPatients = async () => {
  try {
    const res = await apiClient.get("/patients");
    let list = [];
    if (Array.isArray(res.data)) list = res.data;
    else if (Array.isArray(res.data.data)) list = res.data.data;
    patients.value = list;
  } catch (err) {
    console.error("❌ Error al cargar pacientes:", err);
  }
};

const loadDoctors = async () => {
  try {
    const res = await apiClient.get("/doctors");
    let list = [];
    if (Array.isArray(res.data)) list = res.data;
    else if (Array.isArray(res.data.data)) list = res.data.data;
    doctors.value = list;
  } catch (err) {
    console.error("❌ Error al cargar doctores:", err);
  }
};

const loadAppointmentData = async (id) => {
  dataLoading.value = true;
  try {
    const res = await appointmentService.getAppointment(id);
    const data = res.data.data || res.data;

    // Rellenar formulario (Asegurarse de que el tipo de ID coincida)
    appointmentForm.patientId = data.patient_id;
    appointmentForm.doctorId = data.doctor_id;
    appointmentForm.date = data.appointment_date;
    appointmentForm.time = data.appointment_time;
    appointmentForm.specialty = data.notes;
    // ¡IMPORTANTE! Asignar el valor de la API (data.valor) a la variable del formulario (appointmentForm.valor)
    appointmentForm.valor = data.valor || 0;

    await updateSelectedPatientInfo();
    await updateAvailability();
  } catch (err) {
    console.error("❌ Error al cargar datos de la cita:", err);
    alert("Error al cargar datos de la cita. Volviendo al listado.");
    router.push("/citas/listado");
  } finally {
    dataLoading.value = false;
  }
};

// --- Lógica de Interacción ---

const updateSelectedPatientInfo = () => {
  const patientId = appointmentForm.patientId;
  const patient = patients.value.find(
    (p) => p.id?.toString() === patientId?.toString()
  );
  if (patient) {
    selectedPatient.value = patient;
  } else {
    selectedPatient.value = { id: null, name: "", rut: "", phone: "" };
  }
};

const handleDoctorChange = () => {
  const selectedDoctor = doctors.value.find(
    (d) => d.id?.toString() === appointmentForm.doctorId?.toString()
  );
  if (selectedDoctor) {
    // Asume que la especialidad es el motivo principal de la cita
    appointmentForm.specialty = selectedDoctor.specialty;
  } else {
    appointmentForm.specialty = "";
  }
  updateAvailability();
};

const updateAvailability = async () => {
  const currentSlot = appointmentForm.time;
  availableSlots.value = [];

  if (!appointmentForm.doctorId || !appointmentForm.date) return;

  availabilityLoading.value = true;
  try {
    // LLamada al endpoint de backend para obtener disponibilidad del doctor/fecha
    const res = await apiClient.get("/appointments/availability", {
      params: {
        doctor_id: appointmentForm.doctorId,
        date: appointmentForm.date,
      },
    });

    if (res.data && Array.isArray(res.data.available_slots)) {
      availableSlots.value = res.data.available_slots.map(
        (slot) => slot.start_time
      );

      // Lógica de edición: Si el slot actual está ocupado por la propia cita, lo mostramos como opción.
      if (
        isEditing.value &&
        currentSlot &&
        !availableSlots.value.includes(currentSlot)
      ) {
        availableSlots.value.push(currentSlot);
        availableSlots.value.sort();
      }
      appointmentForm.time = currentSlot; // Reafirmar la selección
    }
  } catch (err) {
    console.error("❌ Error al obtener disponibilidad:", err);
    availableSlots.value = [];
  } finally {
    availabilityLoading.value = false;
  }
};

const selectSlot = (slot) => {
  appointmentForm.time = slot;
};

// --- Funciones de CRUD (API Calls) ---

const submitAppointment = async () => {
  // Aquí se valida que 'value' no sea nulo. Si es null, Laravel lo rechazaría igualmente.
  if (
    !appointmentForm.patientId ||
    !appointmentForm.time ||
    appointmentForm.valor === null
  ) {
    alert("Debe completar todos los campos requeridos.");
    return;
  }
  isSubmitting.value = true;

  try {
    const payload = {
      patient_id: appointmentForm.patientId,
      doctor_id: appointmentForm.doctorId,
      appointment_date: appointmentForm.date,
      appointment_time: appointmentForm.time,
      notes: appointmentForm.specialty, // Motivo/Especialidad
      // 💡 CORRECCIÓN CRÍTICA: Cambiar 'value' por 'valor' para coincidir con el backend (Laravel)
      valor: parseFloat(appointmentForm.valor) || 0,
    };

    console.log(
      "📤 Enviando payload de cita:",
      isEditing.value ? "Actualizar" : "Crear",
      payload
    );

    if (isEditing.value) {
      await appointmentService.updateAppointment(appointmentId.value, payload);
      alert("✅ Cita modificada con éxito.");
    } else {
      await apiClient.post("/appointments", payload);
      alert("✅ Cita registrada con éxito.");
    }

    router.push("/citas/listado");
  } catch (err) {
    console.error("❌ Error al guardar la cita:", err.response?.data || err);
    const errorMsg =
      err.response?.data?.message || "Error desconocido al guardar la cita.";
    alert(`Error al guardar la cita: ${errorMsg}`);
  } finally {
    isSubmitting.value = false;
  }
};

const deleteAppointment = async () => {
  if (
    !confirm(
      "ADVERTENCIA: ¿Está seguro de ELIMINAR PERMANENTEMENTE esta cita? Esta acción no se puede deshacer."
    )
  ) {
    return;
  }
  isSubmitting.value = true;
  try {
    await appointmentService.deleteAppointment(appointmentId.value);
    alert("🗑️ Cita eliminada permanentemente.");
    router.push("/citas/listado");
  } catch (err) {
    console.error("❌ Error al eliminar la cita:", err);
    alert("Error al eliminar la cita.");
  } finally {
    isSubmitting.value = false;
  }
};

// --- Montaje ---
onMounted(async () => {
  // Cargar catálogos primero
  await loadDoctors();
  await loadPatients();

  const id = route.params.id;
  if (id) {
    isEditing.value = true;
    appointmentId.value = id;
    await loadAppointmentData(id);
  }
});
</script>

<style>
/* Estilos sin cambios relevantes, solo agregado el estilo readonly */
.citas-register-container {
  padding: 1.5rem;
}
.page-title {
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
}
.registration-layout-single-card {
  display: flex;
  justify-content: center;
}
.appointment-form-card {
  width: 100%;
  max-width: 600px;
}
.selected-patient-info {
  padding: 10px;
  border: 1px solid #6a5bcd;
  border-radius: 6px;
  background-color: #f3f0ff;
}
.info-item {
  margin-bottom: 5px;
}

.p-inputtext[readonly] {
  background-color: #f0f0f0;
  cursor: default;
}

.appointment-form-card select,
.appointment-form-card input[type="date"],
.appointment-form-card input[type="text"],
.appointment-form-card input[type="number"] {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
}
.p-field {
  display: flex;
  flex-direction: column;
}
.p-field label {
  font-weight: 600;
  margin-bottom: 5px;
  color: #333;
}

.slots-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 0;
}
.slot-button {
  background-color: #f7f9fa;
  color: #333;
  border: 1px solid #ddd;
  padding: 8px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}
.slot-button:hover {
  background-color: #e0f7fa;
  border-color: #00bcd4;
}
.slot-button.selected {
  background-color: #6a5bcd;
  color: white;
  border-color: #6a5bcd;
  font-weight: bold;
}

.p-button-success {
  background-color: #4caf50 !important;
  border-color: #4caf50 !important;
}
.p-button-success:hover {
  background-color: #43a047 !important;
}
.p-disabled {
  background-color: #ccc !important;
  border-color: #ccc !important;
  cursor: not-allowed !important;
  opacity: 0.6;
}
</style>
