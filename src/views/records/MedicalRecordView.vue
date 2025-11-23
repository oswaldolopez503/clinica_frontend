// src/views/records/MedicalRecordView.vue
<template>
  <div class="medical-record-container">
    <h1 class="page-title">Registro Histórico</h1>
    
    <CardComponent class="search-card">
        <template #header>
            <i class="pi pi-search"></i> Búsqueda:
        </template>
        
        <div class="search-grid">
            <select v-model="searchFilters.patientId" class="patient-select">
                <option value="">¿Quién es la Paciente?</option>
                </select>
            
            <input type="date" v-model="searchFilters.date" placeholder="Fecha del servicio" class="date-input" />
            
            <button @click="searchRecords" class="p-button p-button-info search-button"><i class="pi pi-search"></i></button>
            <button class="p-button p-button-secondary reset-button"><i class="pi pi-times"></i></button>
        </div>
    </CardComponent>
    
    <CardComponent v-if="records.length" class="results-card mt-4">
        <template #header>
            <i class="pi pi-history"></i> Historial de Registros
        </template>
        
        <p v-for="record in records" :key="record.id" class="record-item">
            **{{ record.date }} - {{ record.type }} (Dr. {{ record.doctor }}):** {{ record.summary }}
        </p>
        <p v-if="!records.length">No se encontraron registros para los criterios seleccionados.</p>
    </CardComponent>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import CardComponent from '@/components/common/CardComponent.vue';
// import { recordService } from '@/service/recordService';

const searchFilters = ref({ patientId: '', date: null });
const records = ref([]);

const searchRecords = async () => {
    if (!searchFilters.value.patientId) {
        alert('Debe seleccionar un paciente para buscar el historial.');
        return;
    }
    
    // Aquí se llamaría a recordService.getRecords(searchFilters.value);
    
    // Simulación de datos
    records.value = [
        { id: 1, date: '2025-05-10', type: 'Consulta General', doctor: 'Donato', summary: 'Diagnóstico de gripe, se recetó medicamento XYZ.' },
        { id: 2, date: '2025-08-15', type: 'Examen de Sangre', doctor: 'Laboratorio', summary: 'Resultados dentro del rango normal.' },
    ];
    console.log('Buscando historial para:', searchFilters.value);
};
</script>

<style scoped>
.medical-record-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; }

.search-card .search-grid {
    display: grid;
    grid-template-columns: 2fr 1.5fr 0.5fr 0.5fr; /* 4 columnas */
    gap: 15px;
    align-items: center;
}
.patient-select, .date-input {
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
    box-sizing: border-box;
    width: 100%;
}
.search-button, .reset-button {
    padding: 10px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    width: 100%;
}
.search-button { background-color: #00bcd4; color: white; }
.reset-button { background-color: #6c757d; color: white; }

.record-item {
    padding: 10px 0;
    border-bottom: 1px dashed #eee;
}
.record-item:last-child { border-bottom: none; }
</style>