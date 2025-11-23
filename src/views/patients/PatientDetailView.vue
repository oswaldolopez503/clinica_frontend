<template>
  <div class="patient-detail-container">
    <h1 class="page-title">
      <i class="pi pi-user-edit"></i>
      {{ isNew ? 'Registrar Nuevo Paciente' : 'Detalles de Paciente' }}
    </h1>

    <CardComponent class="detail-card">
      <template #header>
        <i class="pi pi-id-card"></i>
        Información Personal y Contacto
      </template>

      <form @submit.prevent="handleSubmit" class="patient-form">
        <h2 class="form-section-title">Datos de Identificación</h2>

        <div class="p-grid">
          <!-- Nombre -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="name">Nombre <span class="required">*</span></label>
              <input
                id="name"
                type="text"
                v-model="form.name"
                required
                placeholder="Nombre"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <!-- Apellido -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="last_name">Apellido <span class="required">*</span></label>
              <input
                id="last_name"
                type="text"
                v-model="form.last_name"
                required
                placeholder="Apellido"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <!-- RUT / DUI -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="rut">RUT / DUI <span class="required">*</span></label>
              <input
                id="rut"
                type="text"
                v-model="form.rut"
                required
                placeholder="12.345.678-9"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <!-- Fecha de nacimiento -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="birthdate">Fecha de Nacimiento</label>
              <input
                id="birthdate"
                type="date"
                v-model="form.birthdate"
                required
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <!-- Teléfono -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="phone">Teléfono</label>
              <input
                id="phone"
                type="tel"
                v-model="form.phone"
                placeholder="Ej: +56912345678"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <!-- Email -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="email">Email</label>
              <input
                id="email"
                type="email"
                v-model="form.email"
                placeholder="paciente@mail.com"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <!-- Género -->
          <div class="p-col-12 p-md-6 p-lg-4">
            <div class="p-field">
              <label for="gender">Género <span class="required">*</span></label>
              <select id="gender" v-model="form.gender" required class="p-inputtext w-full">
                <option value="" disabled>Seleccione</option>
                <option value="F">Femenino</option>
                <option value="M">Masculino</option>
                <option value="O">Otro</option>
              </select>
            </div>
          </div>
        </div>

        <h2 class="form-section-title mt-5">Historial y Datos Adicionales</h2>

        <div class="p-grid">
          <div class="p-col-12 p-md-6">
            <div class="p-field">
              <label for="address">Dirección de Residencia</label>
              <input
                id="address"
                type="text"
                v-model="form.address"
                placeholder="Calle, Número, Comuna"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <div class="p-col-12 p-md-6">
            <div class="p-field">
              <label for="health_insurance">Seguro/Previsión de Salud</label>
              <input
                id="health_insurance"
                type="text"
                v-model="form.health_insurance"
                placeholder="Ej: FONASA, ISAPRE X"
                class="p-inputtext w-full"
              />
            </div>
          </div>

          <div class="p-col-12">
            <div class="p-field">
              <label for="medical_history">Historial Médico Relevante</label>
              <textarea
                id="medical_history"
                v-model="form.medical_history"
                rows="3"
                placeholder="Alergias, condiciones crónicas, cirugías previas..."
                class="p-inputtext p-inputtextarea w-full"
              ></textarea>
            </div>
          </div>
        </div>

        <div class="text-center mt-6">
          <button
            type="submit"
            class="p-button p-button-success p-button-lg register-button"
            :disabled="isSubmitting"
          >
            <i :class="['pi', isSubmitting ? 'pi-spin pi-spinner' : 'pi-save']"></i>
            {{ isSubmitting ? 'Guardando...' : (isNew ? 'Registrar Paciente' : 'Actualizar Datos') }}
          </button>

          <button
            type="button"
            @click="router.back()"
            class="p-button p-button-secondary p-button-lg ml-3"
          >
            <i class="pi pi-angle-left"></i> Volver
          </button>
        </div>
      </form>
    </CardComponent>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import CardComponent from '@/components/common/CardComponent.vue';
import { usePatientStore } from '@/store/patientStore';

const router = useRouter();
const route = useRoute();
const patientStore = usePatientStore();

const initialFormState = {
  id: null,
  name: '',
  last_name: '', // ✅ obligatorio para Laravel
  rut: '',
  birthdate: '',
  phone: '',
  email: '',
  gender: '',
  address: '',
  health_insurance: '',
  medical_history: '',
};

const form = reactive({ ...initialFormState });
const isSubmitting = ref(false);
const isNew = computed(() => !route.params.id);

const loadPatientData = async (id) => {
  isSubmitting.value = true;
  try {
    const data = await patientStore.getPatientById(id);
    Object.assign(form, data);
  } catch (error) {
    alert('❌ Error al cargar los datos del paciente');
    console.error(error);
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => {
  if (!isNew.value) {
    form.id = route.params.id;
    loadPatientData(form.id);
  }
});

const handleSubmit = async () => {
  isSubmitting.value = true;
  try {
    if (isNew.value) {
      await patientStore.createPatient(form);
      alert('✅ Paciente registrado con éxito');
    } else {
      await patientStore.updatePatient(form.id, form);
      alert('✅ Paciente actualizado con éxito');
    }

    router.push('/pacientes/listado');
  } catch (error) {
    console.error(error);
    alert('❌ Error al guardar los datos: ' + error.message);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.patient-detail-container { padding: 1.5rem; background-color: #f7f9fc; min-height: 100vh;}
.page-title { 
    margin-bottom: 1.5rem; 
    font-size: 1.8rem; 
    font-weight: 700;
    color: #1f2937;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}
.page-title i { color: #4CAF50; }
.detail-card { max-width: 1000px; margin: auto; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);}
.p-grid { display: flex; flex-wrap: wrap; margin-right: -0.5rem; margin-left: -0.5rem;}
.p-col-12, .p-md-6, .p-lg-4 { padding: 0.5rem; }
.p-field { display: flex; flex-direction: column; margin-bottom: 1rem;}
.p-field label { font-weight: 600; margin-bottom: 5px; color: #4b5563;}
.p-inputtext, .p-inputtextarea, select { padding: 10px; border: 1px solid #d1d5db; border-radius: 6px; width: 100%; box-sizing: border-box; transition: all 0.2s; background-color: #fff;}
.p-inputtext:focus, .p-inputtextarea:focus, select:focus { border-color: #4CAF50; box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.25); outline: none;}
.p-inputtextarea { resize: vertical; }
.form-section-title { font-size: 1.3rem; color: #4CAF50; border-bottom: 2px solid #e0e0e0; padding-bottom: 5px; margin-bottom: 1.5rem; padding-top: 1.5rem; margin-top: 0; font-weight: 600;}
.register-button { background-color: #4CAF50 !important; border-color: #4CAF50 !important; font-weight: bold; padding: 0.75rem 1.5rem; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);}
.register-button:hover:not(:disabled) { background-color: #43A047 !important; }
.p-button-secondary { background-color: #9ca3af !important; border-color: #9ca3af !important; padding: 0.75rem 1.5rem; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);}
.p-button-secondary:hover:not(:disabled) { background-color: #6b7280 !important; }
.register-button:disabled { opacity: 0.6; cursor: not-allowed;}
.pi-angle-left { margin-right: 0.5rem; }
.pi-save, .pi-spinner { margin-right: 0.5rem; }
.required { color: red; }
</style>
