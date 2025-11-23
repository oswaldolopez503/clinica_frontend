<template>
  <div class="patient-list-container">
    <h1 class="page-title">
      <i class="pi pi-users"></i> Gestión de Pacientes
    </h1>
    
    <CardComponent>
      <template #header>
        <i class="pi pi-table"></i> Listado de Pacientes
      </template>

      <!-- CONTROLES SUPERIORES -->
      <div class="toolbar-controls">
        <div class="search-group">
          <input
            type="text"
            v-model="filters.global"
            placeholder="Buscar por nombre, correo o teléfono..."
            class="p-inputtext p-component search-input"
            @keyup.enter="loadPatients"
          />

          <button @click="loadPatients" class="p-button p-button-info p-button-search">
            <i class="pi pi-search"></i> Buscar
          </button>

          <button @click="resetFilters" class="p-button p-button-secondary p-button-reset ml-2">
            <i class="pi pi-times"></i> Limpiar
          </button>
        </div>

        <button
          @click="router.push('/pacientes/registrar')"
          class="p-button p-button-success add-button"
        >
          <i class="pi pi-user-plus"></i> Registrar Nuevo Paciente
        </button>
      </div>

      <!-- TABLA DE PACIENTES -->
      <table class="patient-table">
        <thead>
          <tr>
            <th class="col-id">ID</th>
            <th>Nombre completo</th>
            <th>Identificación (DUI)</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Fecha nac.</th>
            <th class="col-actions">Acciones</th>
          </tr>
        </thead>

        <!-- CARGA -->
        <tbody v-if="isLoading">
          <tr>
            <td colspan="7" class="text-center loading-row">
              Cargando pacientes...
            </td>
          </tr>
        </tbody>

        <!-- DATOS -->
        <tbody v-else-if="patients.length > 0">
          <tr v-for="patient in patients" :key="patient.id">
            <td class="id-cell">{{ patient.id }}</td>
            <td class="name-cell">
              {{ patient.name }} {{ patient.last_name }}
            </td>
            <td>{{ patient.dui || '-' }}</td>
            <td>{{ patient.email || '-' }}</td>
            <td>{{ patient.phone || '-' }}</td>
            <td>{{ formatDate(patient.birth_date) }}</td>

            <td class="action-cell">
              <i
                class="pi pi-pencil edit-icon"
                @click="editPatient(patient.id)"
                title="Editar"
              ></i>

              <i
                class="pi pi-trash delete-icon"
                @click="confirmDelete(patient.id)"
                title="Eliminar"
              ></i>
            </td>
          </tr>
        </tbody>

        <!-- SIN DATOS -->
        <tbody v-else>
          <tr>
            <td colspan="7" class="text-center no-data-row">
              No se encontraron pacientes.
            </td>
          </tr>
        </tbody>
      </table>

      <!-- PAGINACIÓN -->
      <div class="pagination-controls">
        <span>Mostrando {{ patients.length }} de {{ totalRecords }} registros</span>

        <div class="pagination-buttons">
          <button
            @click="prevPage"
            :disabled="currentPage === 1"
            class="p-button p-button-sm p-button-secondary"
          >
            <i class="pi pi-angle-left"></i>
          </button>

          <span class="page-info">Página {{ currentPage }}</span>

          <button
            @click="nextPage"
            :disabled="currentPage * pageSize >= totalRecords"
            class="p-button p-button-sm p-button-secondary"
          >
            <i class="pi pi-angle-right"></i>
          </button>
        </div>
      </div>
    </CardComponent>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CardComponent from '@/components/common/CardComponent.vue';
import { usePatientStore } from '@/store/patientStore';
import { useToast } from 'primevue/usetoast';

const router = useRouter();
const patientStore = usePatientStore();
const toast = useToast();

// Estado
const filters = ref({ global: '' });
const currentPage = ref(1);
const pageSize = ref(10);

const patients = computed(() => patientStore.patients);
const isLoading = computed(() => patientStore.isLoading);
const totalRecords = computed(() => patientStore.totalRecords);

// Cargar pacientes
const loadPatients = async () => {
  await patientStore.fetchPatients({
    page: currentPage.value,
    pageSize: pageSize.value,
    search: filters.value.global,
  });
};

// Limpiar filtros
const resetFilters = () => {
  filters.value.global = '';
  currentPage.value = 1;
  loadPatients();
};

// Editar
const editPatient = (id) => {
  router.push(`/pacientes/editar/${id}`);
};

// Eliminar
const confirmDelete = async (id) => {
  if (!confirm('¿Seguro que deseas eliminar este paciente?')) return;

  try {
    await patientStore.deletePatient(id);

    toast.add({
      severity: 'success',
      summary: 'Eliminado',
      detail: 'Paciente eliminado correctamente.',
      life: 3000
    });

    loadPatients();
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Error al eliminar',
      detail: err.message || 'Error desconocido.',
      life: 4000
    });
  }
};

// Formatear fecha
const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('es-ES');
};

// Paginación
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

onMounted(loadPatients);
</script>

<style scoped>
.patient-list-container {
  padding: 2rem;
  background-color: #f7f9fc;
  min-height: calc(100vh - 60px);
}

/* Título */
.page-title {
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
  font-weight: bold;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.page-title i {
  color: #3b82f6;
}

/* Toolbar */
.toolbar-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 10px;
  border-bottom: 1px solid #e5e7eb;
}

.search-group {
  display: flex;
  gap: 10px;
}

.search-input {
  width: 300px;
  border-radius: 8px;
}

/* Botones */
.add-button {
  background: #10b981;
  color: white;
  padding: 0.75rem 1.2rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
}
.add-button:hover {
  background: #059669;
}

/* Tabla */
.patient-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 10px;
  overflow: hidden;
}

.patient-table th {
  background: #f9fafb;
  padding: 12px;
  text-transform: uppercase;
  font-size: 0.8rem;
  color: #4b5563;
}

.patient-table td {
  padding: 12px;
  border-bottom: 1px solid #f3f4f6;
}

/* Celdas */
.id-cell {
  font-weight: bold;
  color: #2563eb;
}
.name-cell {
  font-weight: 500;
}

/* Acciones */
.action-cell i {
  cursor: pointer;
  font-size: 1.2rem;
  margin: 0 8px;
  transition: 0.2s;
}
.edit-icon {
  color: #3b82f6;
}
.edit-icon:hover {
  color: #1d4ed8;
}
.delete-icon {
  color: #ef4444;
}
.delete-icon:hover {
  color: #b91c1c;
}

/* Paginación */
.pagination-controls {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}
.page-info {
  font-weight: bold;
}

/* Responsive */
@media (max-width: 768px) {
  .toolbar-controls {
    flex-direction: column;
    gap: 10px;
  }
  .search-group {
    width: 100%;
  }
  .add-button {
    width: 100%;
  }
}
</style>
