<template>
  <div class="user-modal-overlay" v-if="isVisible">
    <div class="user-modal-content">
      <CardComponent class="p-card-modal">
        <template #header>
          <div class="modal-header">
            <i :class="isEdit ? 'pi pi-user-edit' : 'pi pi-user-plus'"></i>
            <h2>{{ isEdit ? 'Editar Usuario' : 'Registrar Nuevo Usuario' }} ({{ roleDisplay }})</h2>
            <button @click="$emit('close')" class="close-button">
              <i class="pi pi-times"></i>
            </button>
          </div>
        </template>

        <form @submit.prevent="handleSubmit" class="user-form-grid">

          <div class="form-column">
            <h3 class="column-title">Datos de Acceso</h3>

            <div class="p-field">
              <label for="name">Nombre Completo</label>
              <input id="name" type="text" v-model="form.name" required
                     placeholder="Nombre y Apellidos" class="p-inputtext w-full"/>
            </div>

            <div class="p-field">
              <label for="email">Email (Usuario)</label>
              <input id="email" type="email" v-model="form.email" required
                     placeholder="ejemplo@clinica.cl" class="p-inputtext w-full"/>
            </div>

            <div class="p-field">
              <label for="password">{{ isEdit ? 'Nueva Contraseña (Opcional)' : 'Contraseña' }}</label>
              <input id="password" type="password" v-model="form.password" :required="!isEdit"
                     placeholder="Mínimo 8 caracteres" class="p-inputtext w-full"/>
            </div>

            <div class="p-field">
              <label for="rut">RUT/DNI</label>
              <input id="rut" type="text" v-model="form.document_number" required
                     placeholder="12.345.678-9" class="p-inputtext w-full"/>
            </div>
            
            <div class="p-field">
              <label for="phone">Teléfono</label>
              <input id="phone" type="tel" v-model="form.phone"
                     placeholder="+569..." class="p-inputtext w-full"/>
            </div>
          </div>

          <div class="form-column">
            <h3 class="column-title">Detalles de Rol</h3>

            <div class="p-field">
              <label for="role">Rol de Usuario</label>
              <select id="role" v-model="form.role_id" required :disabled="isEdit"
                      class="p-inputtext w-full">
                <option value="" disabled>Seleccione un Rol</option>
                <option v-for="r in availableRoles" :key="r.id" :value="r.id">
                  {{ r.name }}
                </option>
              </select>
            </div>

            <template v-if="form.role_id === DOCTOR_ROLE_ID">
                <div class="p-field">
                    <label for="specialty">Especialidad</label>
                    <select id="specialty" v-model="form.specialty_id" required
                            class="p-inputtext w-full">
                        <option value="" disabled>Seleccione Especialidad</option>
                        <option v-for="s in specialities" :key="s.id" :value="s.id">
                            {{ s.name }}
                        </option>
                    </select>
                </div>

                <div class="p-field">
                    <label for="license">Número de Licencia</label>
                    <input id="license" type="text" v-model="form.license_number" required
                           placeholder="Colegiatura / Registro" class="p-inputtext w-full"/>
                </div>

                <div class="p-field">
                    <label for="schedule">Horario General</label>
                    <textarea id="schedule" v-model="form.schedule_description" rows="2"
                              placeholder="Ej: Lunes a Viernes, 9:00 - 18:00"
                              class="p-inputtext p-inputtextarea w-full"></textarea>
                </div>
            </template>
            
            <template v-else>
                <div class="p-field">
                    <label for="department">Departamento</label>
                    <input id="department" type="text" v-model="form.department"
                           placeholder="Ej: Administración, Recepción" class="p-inputtext w-full"/>
                </div>
            </template>
          </div>

          <div class="form-footer">
            <button type="submit" class="p-button p-button-success p-button-lg" :disabled="isSubmitting">
              <i class="pi pi-save"></i> 
              {{ isSubmitting ? 'Guardando...' : (isEdit ? 'Actualizar Usuario' : 'Registrar Usuario') }}
            </button>
            <button type="button" @click="$emit('close')" class="p-button p-button-secondary p-button-lg ml-3">
              <i class="pi pi-times"></i> Cancelar
            </button>
          </div>
        </form>
      </CardComponent>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, watch, onMounted } from 'vue';
import CardComponent from '@/components/common/CardComponent.vue';
// Importa los stores necesarios
// import { useAuthStore } from '@/store/authStore'; 
// import { useDoctorStore } from '@/store/doctorStore'; 

// --- Props ---
const props = defineProps({
  isVisible: {
    type: Boolean,
    default: false
  },
  user: { // Objeto de usuario si se está editando
    type: Object,
    default: null
  },
  role: { // Para pre-seleccionar el rol (Ej: 'doctor', 'admin', 'recepcion')
    type: String,
    default: 'admin'
  }
});

const emit = defineEmits(['close', 'success']);

// --- Constantes (ajusta estos IDs a los de tu base de datos) ---
const DOCTOR_ROLE_ID = 2; // Asume que el ID del rol 'Doctor' es 2

// --- Store y Estado ---
// const authStore = useAuthStore(); 
// const doctorStore = useDoctorStore();

const isSubmitting = ref(false); // O computed(() => authStore.isLoading);

// Formulario reactivo con campos unificados
const initialFormState = {
    id: null,
    name: '',
    email: '',
    password: '',
    document_number: '',
    phone: '',
    role_id: '',
    specialty_id: '', // Solo para Doctor
    license_number: '', // Solo para Doctor
    schedule_description: '', // Solo para Doctor
    department: '' // Para otros roles
};
const form = reactive({ ...initialFormState });

// --- Computed Properties ---
const isEdit = computed(() => !!props.user && !!props.user.id);

const roleDisplay = computed(() => {
    const roleMap = {
        doctor: 'Doctor',
        admin: 'Administrador',
        recepcion: 'Recepción',
        default: 'Usuario'
    };
    return roleMap[props.role.toLowerCase()] || roleMap.default;
});

// Simulación de roles y especialidades (Reemplazar con fetch real)
const availableRoles = ref([
    { id: 1, name: 'Administrador' },
    { id: DOCTOR_ROLE_ID, name: 'Doctor' },
    { id: 3, name: 'Recepción' }
]);
const specialities = ref([
    { id: 10, name: 'Medicina General' },
    { id: 11, name: 'Pediatría' },
    { id: 12, name: 'Cardiología' }
]);

// --- Lógica de Inicialización y Reseteo ---

// Rellena el formulario si se está editando un usuario
const loadForm = () => {
    if (props.user) {
        // Copiar campos del usuario existente al formulario
        Object.assign(form, props.user);
        // Asegurar que password esté vacío en edición
        form.password = ''; 
    } else {
        // Resetear y pre-seleccionar el rol por defecto (si se está creando)
        Object.assign(form, initialFormState);
        const defaultRole = availableRoles.value.find(r => r.name.toLowerCase() === props.role.toLowerCase());
        if (defaultRole) {
            form.role_id = defaultRole.id;
        } else {
            form.role_id = '';
        }
    }
};

// Observa la visibilidad del modal para inicializar el formulario
watch(() => props.isVisible, (newVal) => {
  if (newVal) {
    loadForm();
  }
});

onMounted(() => {
    // Aquí podrías cargar roles y especialidades desde sus stores
    // loadRoles();
    // loadSpecialities();
    loadForm();
});

// --- Manejo del Envío ---
const handleSubmit = async () => {
    isSubmitting.value = true;
    
    // Objeto de datos limpio (sin password si está vacío en edición)
    const dataToSend = { ...form };
    if (isEdit.value && !dataToSend.password) {
        delete dataToSend.password;
    }

    try {
        if (isEdit.value) {
            // await authStore.updateUser(dataToSend.id, dataToSend);
            console.log('Actualizando usuario:', dataToSend); // Simulación
        } else {
            // await authStore.createUser(dataToSend);
            console.log('Creando usuario:', dataToSend); // Simulación
        }
        
        // Simulación de éxito
        await new Promise(resolve => setTimeout(resolve, 800)); 
        
        alert(`Usuario ${isEdit.value ? 'actualizado' : 'registrado'} con éxito.`);
        emit('success'); // Notificar a la vista padre
        emit('close');
        
    } catch (error) {
        alert('Error al procesar el usuario. Verifique los datos.');
        console.error('User submission error:', error);
    } finally {
        isSubmitting.value = false;
    }
};
</script>

<style scoped>
/* --- Estilos del Modal (Overlay) --- */
.user-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1050; /* Alto z-index para estar por encima de todo */
}

.user-modal-content {
    background: white;
    border-radius: 12px;
    width: 90%;
    max-width: 800px; /* Ancho cómodo para el formulario de dos columnas */
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
}

/* --- Estilos del Card Component --- */
.p-card-modal {
    width: 100%;
}
.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    border-bottom: 1px solid #eee;
    background-color: #f7f9fa;
}
.modal-header h2 {
    margin: 0;
    font-size: 1.4rem;
    color: #6a5bcd; /* Morado */
}
.modal-header i {
    font-size: 1.6rem;
    color: #6a5bcd;
    margin-right: 10px;
}
.close-button {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.5rem;
    color: #6c757d;
    transition: color 0.2s;
}
.close-button:hover { color: #f44336; }

/* --- Estilos del Formulario (Grid) --- */
.user-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    padding: 1.5rem;
}

.form-column {
    padding-right: 1rem;
    border-right: 1px solid #eee;
}
.form-column:last-child {
    border-right: none;
    padding-right: 0;
    padding-left: 1rem;
}

.column-title {
    font-size: 1.2rem;
    color: #00bcd4; /* Cyan */
    margin-top: 0;
    margin-bottom: 1rem;
    border-bottom: 1px solid #00bcd4;
    padding-bottom: 5px;
}

/* Campos de Formulario */
.p-field {
    display: flex;
    flex-direction: column;
    margin-bottom: 1rem;
}
.p-field label {
    font-weight: 600;
    margin-bottom: 5px;
    color: #333;
}
.p-inputtext, .p-inputtextarea {
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
}
.p-inputtextarea { resize: vertical; }

/* Pie de Página del Formulario (Ocupa ambas columnas) */
.form-footer {
    grid-column: 1 / span 2;
    text-align: right;
    padding-top: 1.5rem;
    border-top: 1px solid #eee;
}
.p-button-success { background-color: #4CAF50; border-color: #4CAF50; }
.p-button-secondary { background-color: #6c757d; border-color: #6c757d; }

/* Media Queries para Responsividad */
@media (max-width: 768px) {
    .user-form-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
        padding: 1rem;
    }
    .form-column {
        border-right: none;
        padding-right: 0;
        padding-left: 0;
    }
    .form-column:first-child {
        border-bottom: 1px solid #eee;
        padding-bottom: 1.5rem;
    }
    .form-footer {
        grid-column: 1;
        text-align: center;
    }
}
</style>