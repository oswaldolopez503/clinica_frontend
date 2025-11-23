<template>
  <div class="doctor-list-container">
    <h1 class="page-title"><i class="pi pi-user-md"></i> Gestión de Doctores</h1>
    
    <CardComponent>
      <template #header>
        <i class="pi pi-table"></i> Listado de Profesionales Médicos
      </template>

      <!-- 🔍 FILTROS -->
      <div class="toolbar-controls">
        <div class="filter-group">
          <input 
            type="text" 
            v-model="filters.global" 
            placeholder="Buscar por nombre, licencia o email..." 
            class="p-inputtext p-component search-input"
          />

          <select v-model="filters.specialty" class="p-inputtext specialty-select">
            <option value="">Todas las Especialidades</option>
            <option v-for="s in specialities" :key="s.id" :value="s.name">
              {{ s.name }}
            </option>
          </select>

          <select v-model="filters.status" class="p-inputtext status-select">
            <option value="">Todos los Estados</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
            <option value="Vacaciones">Vacaciones</option>
          </select>

          <button @click="resetFilters" class="p-button p-button-secondary ml-2">
            <i class="pi pi-times"></i> Limpiar
          </button>
        </div>

        <button @click="router.push('/doctores/registrador')" class="p-button p-button-primary add-button">
          <i class="pi pi-user-plus"></i> Registrar Nuevo Doctor
        </button>
      </div>

      <!-- 📋 TABLA -->
      <table class="doctor-table">
        <thead>
          <tr>
            <th>NOMBRE</th>
            <th>ESPECIALIDAD</th>
            <th>LICENCIA</th>
            <th>TELÉFONO</th>
            <th>EMAIL</th>
            <th>ESTADO</th>
            <th>ACCIONES</th>
          </tr>
        </thead>

        <tbody v-if="isLoading">
          <tr>
            <td colspan="7" class="text-center loading-row">Cargando doctores...</td>
          </tr>
        </tbody>

        <tbody v-else-if="filteredDoctors.length > 0">
          <tr v-for="doctor in filteredDoctors" :key="doctor.id">
            <td class="name-cell">{{ doctor.name }}</td>
            <td class="specialty-text">{{ doctor.specialty || 'N/A' }}</td>
            <td class="license-cell">{{ doctor.license_number }}</td>
            <td>{{ doctor.phone }}</td>
            <td>{{ doctor.email }}</td>
            <td>
              <span :class="['status-tag', doctor.status ? doctor.status.toLowerCase() : '']">
                {{ doctor.status || 'N/A' }}
              </span>
            </td>
            <td class="action-cell">
              <i @click="viewSchedule(doctor.id)" class="pi pi-calendar schedule-icon" title="Ver Agenda"></i>
              <i @click="editDoctor(doctor.id)" class="pi pi-pencil edit-icon" title="Editar"></i>
              <i @click="confirmDelete(doctor.id)" class="pi pi-trash delete-icon" title="Eliminar"></i>
            </td>
          </tr>
        </tbody>

        <tbody v-else>
          <tr>
            <td colspan="7" class="text-center no-data-row">No se encontraron doctores.</td>
          </tr>
        </tbody>
      </table>

      <div class="pagination-controls">
        <span>Mostrando {{ filteredDoctors.length }} registros</span>
      </div>
    </CardComponent>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CardComponent from '@/components/common/CardComponent.vue';
import api from '@/service/api'; 


const router = useRouter();

// 📦 Variables reactivas
const doctors = ref([]);
const specialities = ref([]);
const filters = ref({
  global: '',
  specialty: '',
  status: '',
});
const isLoading = ref(false);

// 🚀 Cargar doctores desde el backend
const loadDoctors = async () => {
  try {
    isLoading.value = true;
    const response = await api.get('/doctors');
    // Laravel puede devolver la lista como `data` o como arreglo plano
    doctors.value = response.data.data || response.data || [];

    // Extraer especialidades únicas
    const uniqueSpecialties = [
      ...new Set(doctors.value.map(d => d.specialty || 'Sin especialidad'))
    ].map((name, idx) => ({ id: idx + 1, name }));
    specialities.value = uniqueSpecialties;

    console.log('✅ Doctores cargados:', doctors.value);
  } catch (error) {
    console.error('❌ Error al cargar doctores:', error);
  } finally {
    isLoading.value = false;
  }
};

// 🔍 Filtros locales
const filteredDoctors = computed(() => {
  return doctors.value.filter(d => {
    const global = filters.value.global.toLowerCase();
    const matchesGlobal =
      !global ||
      d.name?.toLowerCase().includes(global) ||
      d.license_number?.toLowerCase().includes(global) ||
      d.email?.toLowerCase().includes(global);

    const matchesSpecialty = !filters.value.specialty || d.specialty === filters.value.specialty;
    const matchesStatus = !filters.value.status || d.status === filters.value.status;

    return matchesGlobal && matchesSpecialty && matchesStatus;
  });
});

// 🧹 Limpiar filtros
const resetFilters = () => {
  filters.value = { global: '', specialty: '', status: '' };
};

// 🧭 Acciones
const viewSchedule = (id) => router.push(`/doctores/${id}/agenda`);
const editDoctor = (id) => router.push(`/doctores/editar/${id}`);
const confirmDelete = async (id) => {
  if (confirm('¿Está seguro de eliminar este doctor?')) {
    try {
      await api.delete(`/doctors/${id}`);
      alert('Doctor eliminado con éxito');
      loadDoctors();
    } catch (err) {
      console.error('❌ Error al eliminar doctor:', err);
      alert('No se pudo eliminar el doctor');
    }
  }
};

onMounted(loadDoctors);
</script>

<style scoped>
.doctor-list-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; font-weight: bold; }

.toolbar-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}
.filter-group {
  display: flex;
  gap: 8px;
  align-items: center;
}
.search-input { width: 250px; }
.specialty-select, .status-select {
  width: 180px;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
}
.add-button {
  background-color: #6a5bcd;
  color: white; 
  border: none;
  font-weight: bold;
}
.p-button-secondary { background-color: #6c757d; border-color: #6c757d; }

.doctor-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}
.doctor-table th, .doctor-table td {
  padding: 12px 8px;
  text-align: left;
  border-bottom: 1px solid #eee;
}
.doctor-table th {
  background-color: #f7f9fa;
  font-weight: 600;
  color: #444;
}
.name-cell { font-weight: 600; color: #333; }
.license-cell { font-weight: bold; color: #00bcd4; }
.specialty-text { font-style: italic; color: #666; }

.status-tag {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 700;
}
.activo { background-color: #e8f5e9; color: #4CAF50; }
.inactivo { background-color: #fbecec; color: #f44336; }
.vacaciones { background-color: #fff3e0; color: #ff9800; }

.action-cell { white-space: nowrap; }
.action-cell i {
  cursor: pointer;
  font-size: 1.1rem;
  margin: 0 8px;
  transition: color 0.2s;
}
.schedule-icon:hover { color: #6a5bcd; }
.edit-icon:hover { color: #2196F3; }
.delete-icon:hover { color: #f44336; }

.loading-row, .no-data-row {
  font-style: italic;
  color: #999;
  padding: 20px 0 !important;
}
.pagination-controls {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-top: 15px;
  margin-top: 1rem;
  border-top: 1px solid #eee;
  font-size: 0.9rem;
  color: #666;
}
</style>
