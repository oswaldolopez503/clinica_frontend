<template>
  <div class="calendar-view-container">
    <h1 class="page-title"><i class="pi pi-calendar-alt"></i> Calendario de Citas</h1>
    
    <div class="calendar-layout">
        
        <CardComponent class="calendar-sidebar">
            <template #header>
                <i class="pi pi-sliders-h"></i> Filtros y Doctores
            </template>
            
            <div class="filter-group">
                <h3>Doctores</h3>
                <div v-for="doctor in doctors" :key="doctor.id" class="doctor-filter-item">
                    <input type="checkbox" :id="`doc-${doctor.id}`" v-model="doctor.checked">
                    <label :for="`doc-${doctor.id}`" :style="{ color: doctor.color }">{{ doctor.name }}</label>
                </div>
            </div>

            <div class="filter-group mt-3">
                <h3>Leyenda de Estados</h3>
                <div class="legend-item programada">Programada</div>
                <div class="legend-item finalizada">Finalizada</div>
                <div class="legend-item cancelada">Cancelada</div>
                <div class="legend-item pendiente-pago">Pendiente Pago</div>
            </div>

            <button @click="loadAppointments" class="p-button p-button-info mt-4 w-full">
                Actualizar Calendario
            </button>
        </CardComponent>

        <CardComponent class="calendar-main">
            <template #header>
                Agenda Semanal
            </template>
            
            <FullCalendar 
                :options="calendarOptions"
                @eventClick="handleEventClick"
                @dateClick="handleDateClick"
            />
        </CardComponent>
    </div>

    <Teleport to="body">
      <div v-if="showModal" class="modal-backdrop" @click.self="showModal = false">
        <div class="modal-content">
          <h2>Detalle de Cita</h2>
          <p><strong>Paciente:</strong> {{ selectedAppointment.patient }}</p>
          <p><strong>Doctor:</strong> {{ selectedAppointment.doctor }}</p>
          <p><strong>Hora:</strong> {{ selectedAppointment.time }}</p>
          <p><strong>Estado:</strong> <span :class="['status-tag', selectedAppointment.status.toLowerCase()]">{{ selectedAppointment.status }}</span></p>
          <button class="p-button p-button-danger mt-3" @click="showModal = false">Cerrar</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import CardComponent from '@/components/common/CardComponent.vue';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { appointmentService } from '@/service/appointmentService';

// --- Estado ---
const showModal = ref(false);
const selectedAppointment = ref({});
const appointmentsData = ref([]);

// Doctores y colores
const doctors = ref([
    { id: 1, name: 'Dr. Donato', color: '#6a5bcd', checked: true },
    { id: 2, name: 'Dra. López', color: '#00bcd4', checked: true },
    { id: 3, name: 'Dr. Martínez', color: '#4CAF50', checked: false },
]);

// Opciones FullCalendar
const calendarOptions = reactive({
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'timeGridWeek',
    locale: 'es',
    headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' },
    events: appointmentsData.value,
    editable: true,
    selectable: true,
    eventContent: renderEventContent
});

// --- Métodos ---
const mapToCalendarEvents = (data) => data.map(cita => {
    let color = '#3788d8';
    switch (cita.status.toLowerCase()) {
        case 'finalizada': color = '#4CAF50'; break;
        case 'cancelada': color = '#f44336'; break;
        case 'pendiente pago': color = '#ff9800'; break;
        default:
            const doctor = doctors.value.find(d => d.name === cita.doctor);
            if (doctor) color = doctor.color;
    }
    return {
        id: cita.id,
        title: `${cita.patient} (${cita.doctor})`,
        start: cita.start,
        end: cita.end,
        extendedProps: { patient: cita.patient, doctor: cita.doctor, status: cita.status, time: `${cita.start.substring(11, 16)} - ${cita.end.substring(11, 16)}` },
        backgroundColor: color,
        borderColor: color
    };
});

const loadAppointments = async () => {
    try {
        const selectedDoctorIds = doctors.value.filter(d => d.checked).map(d => d.id);
        const params = { doctors: selectedDoctorIds };
        const response = await appointmentService.getAppointments(params);
        appointmentsData.value = mapToCalendarEvents(response.data);
        calendarOptions.events = appointmentsData.value;
    } catch (error) {
        console.error('Error loading calendar events:', error);
    }
};

const handleEventClick = (clickInfo) => {
    selectedAppointment.value = clickInfo.event.extendedProps;
    selectedAppointment.value.id = clickInfo.event.id;
    showModal.value = true;
};

const handleDateClick = (clickInfo) => {
    alert(`Deseas agendar una cita para: ${clickInfo.dateStr.substring(0, 10)} a las ${clickInfo.dateStr.substring(11, 16)}`);
};

function renderEventContent(eventInfo) {
  return { html: `<b>${eventInfo.timeText}</b> - ${eventInfo.event.title}` }
}

onMounted(loadAppointments);
watch(doctors, loadAppointments, { deep: true });
</script>

<style scoped>
/* Mantener estilos de tu versión anterior */
.calendar-view-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; }

.calendar-layout { display: grid; grid-template-columns: 250px 1fr; gap: 1.5rem; }

.calendar-sidebar { height: fit-content; }
.filter-group h3 { font-size: 1.1rem; border-bottom: 2px solid #eee; padding-bottom: 5px; margin-bottom: 10px; font-weight: 600; }
.doctor-filter-item { margin-bottom: 5px; }
.doctor-filter-item label { margin-left: 5px; font-weight: 500; }

.legend-item { padding: 5px 10px; margin-bottom: 5px; border-radius: 4px; color: white; font-size: 0.9rem; font-weight: bold; }
.programada { background-color: #3788d8; }
.finalizada { background-color: #4CAF50; }
.cancelada { background-color: #f44336; }
.pendiente-pago { background-color: #ff9800; }

.calendar-main { min-height: 80vh; }

.modal-backdrop { position: fixed; top:0; left:0; width:100%; height:100%; background: rgba(0,0,0,0.5); display:flex; justify-content:center; align-items:center; z-index:1000; }
.modal-content { background:white; padding:30px; border-radius:8px; width:90%; max-width:400px; box-shadow:0 5px 15px rgba(0,0,0,0.3); }
.modal-content h2 { margin-top:0; color:#6a5bcd; }
.status-tag { display:inline-block; padding:3px 8px; border-radius:12px; font-size:0.8rem; font-weight:700; color:white; }
.programada { background-color: #3788d8; }
.finalizada { background-color: #4CAF50; }
.cancelada { background-color: #f44336; }
.pendiente-pago { background-color: #ff9800; }
.w-full { width: 100%; }
</style>
