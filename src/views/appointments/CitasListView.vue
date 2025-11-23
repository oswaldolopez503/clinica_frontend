<template>
  <div class="citas-list-container">
    <h1 class="page-title">
      <i class="pi pi-calendar-clock"></i> Listado de Citas Médicas
    </h1>

    <CardComponent class="citas-card">
      <div class="top-controls">
        <button 
          @click="router.push({ name: 'CitasRegister' })" 
          class="p-button p-button-success p-button-lg register-btn"
        >
          <i class="pi pi-plus"></i> Agendar Nueva Cita
        </button>

        <div class="search-filter">
          <input 
            type="text" 
            v-model="globalFilter"
            placeholder="Buscar por Doctor, Paciente o RUT"
            class="p-inputtext p-inputtext-lg w-full"
          />
          <i class="pi pi-search search-icon"></i>
        </div>

        <div class="date-status-filters">
          <select 
            v-model="statusFilter" 
            class="p-inputtext" 
            @change="fetchAppointments"
          >
            <option value="">Todos los Estados</option>
            <option 
              v-for="status in availableStatuses" 
              :key="status" 
              :value="status"
            >
              {{ status }}
            </option>
          </select>
          <input 
            type="date" 
            v-model="dateFilter" 
            class="p-inputtext" 
            @change="fetchAppointments"
          />
        </div>
      </div>

      <div class="data-table-wrapper">
        <table class="citas-table">
          <thead>
            <tr>
              <th>FECHA</th>
              <th>HORA</th>
              <th>ESTADO</th>
              <th>DOCTOR</th>
              <th>PACIENTE</th>
              <th>MOTIVO</th>
              <th>VALOR</th>
              <th class="text-center">ACCIONES</th>
            </tr>
          </thead>

          <tbody v-if="isLoading">
            <tr>
              <td colspan="8" class="text-center loading-row">
                <i class="pi pi-spin pi-spinner"></i> Cargando citas...
              </td>
            </tr>
          </tbody>

          <tbody v-else-if="paginatedAppointments.length > 0">
            <tr v-for="cita in paginatedAppointments" :key="cita.id">
              <td>{{ formatDate(cita.appointment_date) || 'Sin fecha' }}</td> 
              <td>{{ cita.appointment_time || 'Sin hora' }}</td> 
              <td>
                <span :class="['status-tag', (cita.status || 'desconocido').toLowerCase()]">{{ cita.status || 'Desconocido' }}</span>
              </td>
              <td class="doctor-cell">
                {{ cita.doctor?.user?.name || 'Sin asignar' }}<br />
                <small>{{ cita.doctor?.specialty || '' }}</small>
              </td>
              <td class="patient-cell">
                {{ cita.patient?.name || 'Sin paciente' }}<br />
                <small>{{ cita.patient?.rut || '' }}</small>
              </td>
              <td class="motivo-cell">
                {{ truncateText(cita.notes || '—') }}
              </td>
              <td class="value-cell">
                {{ formatCurrency(cita.valor) }}
              </td>
              <td class="action-cell">
                <button 
                  @click="editAppointment(cita.id)" 
                  title="Editar" 
                  class="p-button p-button-info p-button-sm"
                >
                  <i class="pi pi-pencil"></i>
                </button>
                
                <button 
                  v-if="cita.status === 'Pendiente'" 
                  @click="confirmAppointment(cita.id)" 
                  title="Confirmar" 
                  class="p-button p-button-success p-button-sm ml-1"
                >
                  <i class="pi pi-check"></i>
                </button>
                
                <button 
                  v-if="cita.status !== 'Cancelada' && cita.status !== 'Realizada'" 
                  @click="cancelAppointment(cita.id)" 
                  title="Marcar como Cancelada" 
                  class="p-button p-button-warning p-button-sm ml-1"
                >
                  <i class="pi pi-times"></i>
                </button>
                
                <button 
                  @click="deleteAppointmentPermanent(cita.id)" 
                  title="Eliminar Permanentemente" 
                  class="p-button p-button-danger p-button-sm ml-1"
                >
                  <i class="pi pi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr>
              <td colspan="8" class="text-center no-data-row">
                No se encontraron citas que coincidan con los filtros.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <PaginationControls 
        :currentPage="pagination.currentPage"
        :totalRecords="filteredAppointments.length"
        :perPage="pagination.perPage"
        @update:currentPage="handlePageChange"
        @update:perPage="handlePerPageChange"
      />
    </CardComponent>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CardComponent from '@/components/common/CardComponent.vue';
import PaginationControls from '@/components/common/PaginationControls.vue';
import { appointmentService } from '@/service/appointmentService';

const router = useRouter();

const globalFilter = ref('');
const statusFilter = ref('');
const dateFilter = ref('');
const isLoading = ref(false);

const pagination = ref({
  currentPage: 1,
  perPage: 10,
});

const allAppointments = ref([]);
const availableStatuses = ['Pendiente', 'Confirmado', 'Realizada', 'Cancelada'];

const fetchAppointments = async () => {
  isLoading.value = true;
  try {
    const params = {};
    if (statusFilter.value) params.status = statusFilter.value;
    if (dateFilter.value) params.date = dateFilter.value;

    const response = await appointmentService.getAppointments(params);
    allAppointments.value = Array.isArray(response.data)
      ? response.data
      : response.data.data || []; 
  } catch (error) {
    console.error('Error al obtener las citas:', error);
  } finally {
    isLoading.value = false;
  }
};

const filteredAppointments = computed(() => {
  const search = globalFilter.value.toLowerCase();
  return allAppointments.value.filter(app => {
    const doctorName = (app.doctor?.user?.name || '').toString().toLowerCase(); 
    const patientName = (app.patient?.name || '').toString().toLowerCase();
    const patientRut = (app.patient?.rut || '').toString().toLowerCase(); 
    
    const status = (app.status || '').toString().toLowerCase();
    const date = (app.appointment_date || '').toString(); 

    return (
      (!search || doctorName.includes(search) || patientName.includes(search) || patientRut.includes(search)) &&
      (!statusFilter.value || status === statusFilter.value.toLowerCase()) &&
      (!dateFilter.value || date === dateFilter.value)
    );
  });
});

const paginatedAppointments = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.perPage;
  const end = start + pagination.value.perPage;
  return filteredAppointments.value.slice(start, end);
});

const handlePageChange = (newPage) => (pagination.value.currentPage = newPage);
const handlePerPageChange = (newPerPage) => {
  pagination.value.perPage = newPerPage;
  pagination.value.currentPage = 1;
};

const editAppointment = (id) => router.push({ name: 'CitasRegister', params: { id } });

const confirmAppointment = async (id) => {
  try {
    await appointmentService.updateAppointment(id, { status: 'Confirmada' });
    fetchAppointments();
    alert(`Cita ID ${id} confirmada con éxito.`);
  } catch (err) {
    console.error('❌ Error confirmando cita:', err.response?.data || err);
  }
};

const cancelAppointment = async (id) => {
  if (!confirm('¿Seguro de marcar esta cita como Cancelada?')) return;
  try {
    await appointmentService.updateAppointment(id, { status: 'Cancelada' });
    fetchAppointments(); 
    alert(`Cita ID ${id} marcada como Cancelada.`);
  } catch (err) {
    console.error('❌ Error cancelando cita. Respuesta del servidor:', err.response?.data || err);
    
  }
};

const deleteAppointmentPermanent = async (id) => {
    if (!confirm('ADVERTENCIA: ¿Seguro de ELIMINAR PERMANENTEMENTE esta cita del sistema?')) return;
    try {
        await appointmentService.deleteAppointment(id);
        fetchAppointments(); 
        alert(`🗑️ Cita ID ${id} eliminada permanentemente.`);
    } catch (err) {
        console.error('❌ Error eliminando cita permanentemente:', err.response?.data || err);
    }
};

const formatDate = (dateString) => {
    if (!dateString) return null;
    try {
        const dateOnly = dateString.split('T')[0];
        const date = new Date(dateOnly + 'T12:00:00'); // Añadir hora para evitar problemas de zona horaria en el parseo de fecha
        return date.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
        return dateString.split('T')[0]; 
    }
}

// ✅ FUNCIÓN DE FORMATO: Moneda (Defensiva)
const formatCurrency = (value) => {
    // Si el valor es null, undefined, o string vacío, parsea a 0
    const numericValue = typeof value === 'number' ? value : (parseInt(value) || 0);

    return new Intl.NumberFormat('es-CL', { 
        style: 'currency', 
        currency: 'CLP', 
        minimumFractionDigits: 0, 
        maximumFractionDigits: 0
    }).format(numericValue);
}

const truncateText = (text, maxLength = 30) =>
  text && text.length > maxLength ? text.substring(0, maxLength) + '...' : text;

onMounted(fetchAppointments);
</script>


<style scoped>
.citas-list-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; color: #6a5bcd; }
.citas-card { max-width: 1200px; margin: auto; }

.top-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}
.register-btn {
  background-color: #6a5bcd;
  border-color: #6a5bcd;
  font-weight: bold;
}
.register-btn:hover { background-color: #5d4aae; }

.search-filter { position: relative; flex-grow: 1; max-width: 400px; }
.search-filter input { padding-left: 35px; border-radius: 6px; }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #999; }

.date-status-filters { display: flex; gap: 10px; }
.date-status-filters select, .date-status-filters input {
  padding: 10px;
  border-radius: 6px;
  min-width: 150px;
}

.data-table-wrapper { overflow-x: auto; }
.citas-table { width: 100%; border-collapse: collapse; }
.citas-table th, .citas-table td { padding: 12px 10px; text-align: left; border-bottom: 1px solid #eee; }
.citas-table th { background-color: #f7f9fa; font-weight: 600; color: #444; white-space: nowrap; }
.citas-table tbody tr:hover { background-color: #f0f8ff; }

.doctor-cell, .patient-cell { font-weight: 500; }
.doctor-cell small, .patient-cell small { color: #666; font-size: 0.8em; }
.motivo-cell { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.value-cell { font-weight: bold; color: #4CAF50; }

.status-tag { display: inline-block; padding: 5px 8px; border-radius: 4px; font-size: 0.85rem; font-weight: 700; text-transform: uppercase; }
.pendiente { background-color: #fff3cd; color: #856404; }
.confirmado { background-color: #d1ecf1; color: #0c5460; }
.realizada { background-color: #c3e6cb; color: #155724; }
.cancelada { background-color: #f8d7da; color: #721c24; }

.action-cell button { margin-right: 5px; }

.loading-row, .no-data-row { text-align: center; padding: 20px; color: #777; font-style: italic; }

@media (max-width: 768px) {
  .top-controls { flex-direction: column; align-items: stretch; gap: 10px; }
  .date-status-filters { flex-direction: column; }
}
</style>
