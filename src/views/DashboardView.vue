<template>
  <div class="dashboard p-4">
    <!-- Título -->
    <h1 class="text-3xl font-bold mb-6 text-purple-700 flex items-center">
      <i class="pi pi-chart-bar mr-2"></i> Dashboard de {{ userName }}
    </h1>

    <!-- KPI Cards -->
    <div class="p-grid p-mb-6">
      <div class="p-col-12 p-md-6 p-lg-3" v-for="k in kpiList" :key="k.title">
        <Card class="kpi-card">
          <template #title>
            <div class="kpi-title">
              <i :class="k.icon"></i>
              <span>{{ k.title }}</span>
            </div>
          </template>
          <template #content>
            <div class="kpi-value">{{ k.value }}</div>
            <div class="kpi-subtitle">{{ k.subtitle }}</div>
          </template>
        </Card>
      </div>
    </div>

    <!-- Listas -->
    <div class="p-grid">
      <!-- Próximas Citas -->
      <div class="p-col-12 p-lg-6">
        <Card class="list-card">
          <template #title>
            <i class="pi pi-calendar-plus mr-2"></i> Próximas Citas (Hoy)
          </template>
          <template #content>
            <ul v-if="pendingAppointments.length" class="list">
              <li v-for="app in pendingAppointments" :key="app.id" class="list-item">
                <div class="item-info">
                  <span class="item-time">{{ app.time }}</span>
                  <span class="item-patient">{{ app.patient }}</span>
                  <span class="item-doctor">Dr. {{ app.doctor }}</span>
                </div>
                <Badge :value="app.status || 'PENDIENTE'" :severity="getStatusSeverity(app.status)" />
              </li>
            </ul>
            <p v-else class="empty-text">🎉 ¡No hay citas para el resto del día!</p>
          </template>
          <template #footer>
            <Button label="Ver todas las Citas" icon="pi pi-arrow-right" class="p-button-outlined p-button-purple" @click="router.push('/citas/listado')" />
          </template>
        </Card>
      </div>

      <!-- Últimos Pagos -->
      <div class="p-col-12 p-lg-6">
        <Card class="list-card">
          <template #title>
            <i class="pi pi-wallet mr-2"></i> Últimos Pagos
          </template>
          <template #content>
            <ul v-if="recentPayments.length" class="list">
              <li v-for="pay in recentPayments" :key="pay.id" class="list-item">
                <div class="item-info">
                  <span class="item-patient">{{ pay.patient }}</span>
                  <span class="item-method">{{ pay.method }}</span>
                </div>
                <span class="item-amount">{{ formatCurrency(pay.amount) }}</span>
              </li>
            </ul>
            <p v-else class="empty-text">No se han registrado pagos recientes.</p>
          </template>
          <template #footer>
            <Button label="Ver todos los Pagos" icon="pi pi-arrow-right" class="p-button-outlined p-button-purple" @click="router.push('/pagos')" />
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';
import axios from 'axios';

// PrimeVue Components
import Card from 'primevue/card';
import Button from 'primevue/button';
import Badge from 'primevue/badge';

const router = useRouter();
const authStore = useAuthStore();

const userName = computed(() => authStore.userName);

const kpi = ref({
  appointmentsToday: 0,
  revenueToday: 0,
  newPatientsMonth: 0,
  activeDoctors: 0
});

const pendingAppointments = ref([]);
const recentPayments = ref([]);

const kpiList = computed(() => [
  {
    title: 'Citas Hoy',
    value: kpi.value.appointmentsToday,
    subtitle: 'Total de citas',
    icon: 'pi pi-calendar-plus text-purple-500'
  },
  {
    title: 'Ingresos Hoy',
    value: formatCurrency(kpi.value.revenueToday),
    subtitle: 'Pagos registrados',
    icon: 'pi pi-money-bill text-green-500'
  },
  {
    title: 'Pacientes Nuevos',
    value: kpi.value.newPatientsMonth,
    subtitle: 'Este mes',
    icon: 'pi pi-users text-blue-500'
  },
  {
    title: 'Doctores Activos',
    value: kpi.value.activeDoctors,
    subtitle: 'Disponibles',
    icon: 'pi pi-user-plus text-red-500'
  }
]);

const formatCurrency = (value) => {
  if (value == null) return '$0';
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(value);
};

const getStatusSeverity = (status) => {
  switch ((status || 'PENDIENTE').toUpperCase()) {
    case 'CONFIRMADO': return 'success';
    case 'CANCELADO': return 'danger';
    case 'ATENDIDO': return 'info';
    default: return 'warning';
  }
};

const loadDashboardData = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/dashboard');
    kpi.value = response.data.kpi;
    pendingAppointments.value = response.data.pendingAppointments;
    recentPayments.value = response.data.recentPayments;
  } catch (err) {
    console.error(err);
  }
};

onMounted(loadDashboardData);
</script>

<style scoped>
.dashboard {
  background-color: #f8f9fa;
  min-height: 100vh;
}

/* KPI Card */
.kpi-card {
  transition: transform 0.2s;
}
.kpi-card:hover {
  transform: translateY(-3px);
}
.kpi-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}
.kpi-value {
  font-size: 2.5rem;
  font-weight: bold;
  margin-top: 0.5rem;
}
.kpi-subtitle {
  color: #6b7280;
  font-size: 0.875rem;
  margin-top: 0.2rem;
}

/* Lists */
.list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0.5rem;
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}
.list-item:hover {
  background-color: #f3f4f6;
}
.item-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.item-time {
  font-weight: bold;
  color: #6b21a8;
}
.item-patient {
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.item-doctor, .item-method {
  font-size: 0.875rem;
  color: #6b7280;
}
.item-amount {
  font-weight: bold;
  color: #16a34a;
}

/* Empty Text */
.empty-text {
  text-align: center;
  color: #6b7280;
  font-style: italic;
  padding: 1rem;
}

/* PrimeVue Button custom color */
.p-button-purple {
  border-color: #6b21a8;
  color: #6b21a8;
}
.p-button-purple:hover {
  background-color: #6b21a8;
  color: white;
}
</style>
