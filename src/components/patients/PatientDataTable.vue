<template>
  <div class="patient-list-container">
    <h1 class="page-title"><i class="pi pi-users"></i> Gestión de Pacientes</h1>
    
    <CardComponent>
        <template #header>
            <i class="pi pi-table"></i> Listado de Pacientes
        </template>
        
        <div class="toolbar-controls">
            <div class="search-group">
                <input type="text" v-model="filters.global" 
                       placeholder="Buscar por nombre, RUT, o teléfono..." 
                       class="p-inputtext p-component search-input"
                       @keyup.enter="loadPatients" />
                <button @click="loadPatients" class="p-button p-button-info">
                    <i class="pi pi-search"></i> Buscar
                </button>
                <button @click="resetFilters" class="p-button p-button-secondary ml-2">
                    <i class="pi pi-times"></i> Limpiar
                </button>
            </div>
            
            <button @click="router.push('/pacientes/registrador')" class="p-button p-button-primary add-button">
                <i class="pi pi-user-plus"></i> Registrar Nuevo Paciente
            </button>
        </div>

        <table class="patient-table">
            <thead>
                <tr>
                    <th>RUT / ID</th>
                    <th>NOMBRE COMPLETO</th>
                    <th>EMAIL</th>
                    <th>TELÉFONO</th>
                    <th>FECHA NAC.</th>
                    <th>ACCIONES</th>
                </tr>
            </thead>
            <tbody v-if="isLoading">
                <tr>
                    <td colspan="6" class="text-center loading-row">Cargando pacientes...</td>
                </tr>
            </tbody>
            <tbody v-else-if="patients.length > 0">
                <tr v-for="patient in patients" :key="patient.id">
                    <td class="id-cell">{{ patient.rut || patient.id }}</td>
                    <td class="name-cell">{{ patient.name }}</td>
                    <td>{{ patient.email }}</td>
                    <td>{{ patient.phone }}</td>
                    <td>{{ formatDate(patient.birth_date) }}</td>
                    <td class="action-cell">
                        <i @click="viewDetail(patient.id)" class="pi pi-eye view-icon" title="Ver Detalle"></i>
                        <i @click="editPatient(patient.id)" class="pi pi-pencil edit-icon" title="Editar"></i>
                        <i @click="confirmDelete(patient.id)" class="pi pi-trash delete-icon" title="Eliminar"></i>
                    </td>
                </tr>
            </tbody>
            <tbody v-else>
                <tr>
                    <td colspan="6" class="text-center no-data-row">No se encontraron pacientes.</td>
                </tr>
            </tbody>
        </table>
        
        <div class="pagination-controls">
            <span>Mostrando 1-{{ patients.length }} de {{ totalRecords }} registros</span>
            <div>
                <button @click="prevPage" :disabled="currentPage === 1" class="p-button p-button-sm p-button-secondary"><i class="pi pi-angle-left"></i></button>
                <span class="page-info mx-2">Página {{ currentPage }}</span>
                <button @click="nextPage" :disabled="currentPage * pageSize >= totalRecords" class="p-button p-button-sm p-button-secondary"><i class="pi pi-angle-right"></i></button>
            </div>
        </div>
        
    </CardComponent>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CardComponent from '@/components/common/CardComponent.vue';
import { usePatientStore } from '@/store/patientStore'; // Asumimos este store

const router = useRouter();
const patientStore = usePatientStore();

// --- Estado Reactivo ---
const filters = ref({
    global: '',
});
const currentPage = ref(1);
const pageSize = ref(10); // Registros por página

// --- Datos del Store ---
const patients = computed(() => patientStore.patients);
const isLoading = computed(() => patientStore.isLoading);
const totalRecords = computed(() => patientStore.totalRecords);

// --- Métodos de Interacción con el Store ---

const loadPatients = async () => {
    // Lógica para cargar pacientes con filtros y paginación
    const params = {
        page: currentPage.value,
        pageSize: pageSize.value,
        search: filters.value.global,
    };
    
    // **Lógica Real:**
    // await patientStore.fetchPatients(params);
    
    // SIMULACIÓN DE DATOS SI EL STORE NO ESTÁ IMPLEMENTADO
    if (patientStore.patients.length === 0) {
        patientStore.$patch({
             patients: [
                { id: 1, rut: '11.111.111-1', name: 'Alicia Soto Pérez', email: 'alicia@ej.cl', phone: '+56912345678', birth_date: '1985-05-15' },
                { id: 2, rut: '22.222.222-2', name: 'Benjamín López Cruz', email: 'benja@ej.cl', phone: '+56998765432', birth_date: '1992-11-20' },
                { id: 3, rut: '33.333.333-3', name: 'Carla Díaz Salas', email: 'carla@ej.cl', phone: '+56944445555', birth_date: '2001-01-01' },
            ],
            totalRecords: 3,
            isLoading: false
        });
    }
};

const resetFilters = () => {
    filters.value.global = '';
    currentPage.value = 1;
    loadPatients();
};

// --- Métodos de Navegación y Acciones ---

const viewDetail = (id) => {
    // Redirige al detalle/edición del paciente
    router.push(`/pacientes/${id}`); 
};

const editPatient = (id) => {
    // Redirige al formulario de edición
    router.push(`/pacientes/${id}/editar`); 
};

const confirmDelete = async (id) => {
    if (confirm('¿Está seguro de que desea eliminar este paciente? Esta acción es irreversible.')) {
        try {
            // **Lógica Real:** await patientStore.deletePatient(id);
            alert('Paciente eliminado con éxito (simulación).');
            loadPatients(); 
        } catch (error) {
            alert('Error al eliminar el paciente.');
        }
    }
};

// --- Métodos de Paginación ---

const prevPage = () => {
    if (currentPage.value > 1) {
        currentPage.value--;
        loadPatients();
    }
};

const nextPage = () => {
    if (currentPage.value * pageSize.value < totalRecords.value) {
        currentPage.value++;
        loadPatients();
    }
};

// --- Utilidades ---
const formatDate = (dateString) => {
    if (!dateString) return '-';
    // Asumiendo formato YYYY-MM-DD del backend
    try {
        const [year, month, day] = dateString.split('-');
        return `${day}/${month}/${year}`;
    } catch {
        return dateString; // Retorna sin formatear si falla
    }
};


// --- Inicialización ---
onMounted(loadPatients);
</script>

<style scoped>
.patient-list-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; }

/* Barra de Herramientas (Filtros y Botones) */
.toolbar-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    padding-bottom: 15px;
    border-bottom: 1px solid #eee;
}
.search-group {
    display: flex;
    gap: 8px;
}
.search-input {
    width: 300px;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
}
.add-button {
    background-color: #6a5bcd; /* Morado */
    color: white; 
    border: none;
    font-weight: bold;
}
.p-button-info { background-color: #00bcd4; border-color: #00bcd4; }
.p-button-secondary { background-color: #6c757d; border-color: #6c757d; }

/* Estilos de la tabla */
.patient-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}
.patient-table th, .patient-table td {
    padding: 12px 8px;
    text-align: left;
    border-bottom: 1px solid #eee;
}
.patient-table th { 
    background-color: #f7f9fa; 
    font-weight: 600; 
    color: #444;
}

/* Celdas específicas */
.id-cell { font-weight: bold; color: #6a5bcd; }
.name-cell { font-weight: 500; }
.text-center { text-align: center; }

/* Mensajes de estado */
.loading-row, .no-data-row {
    font-style: italic;
    color: #999;
    padding: 20px 0 !important;
}

/* Acciones */
.action-cell {
    white-space: nowrap; 
}
.action-cell i {
    cursor: pointer;
    font-size: 1.1rem;
    margin: 0 8px;
    transition: color 0.2s;
}
.view-icon:hover { color: #00bcd4; }
.edit-icon:hover { color: #2196F3; }
.delete-icon:hover { color: #f44336; }

/* Paginación */
.pagination-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 15px;
    margin-top: 1rem;
    border-top: 1px solid #eee;
    font-size: 0.9rem;
    color: #666;
}
.page-info { font-weight: bold; color: #333; }
.pagination-controls button {
    border-radius: 50%;
    width: 35px;
    height: 35px;
    padding: 0;
    margin: 0 5px;
}
.pagination-controls button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
</style>