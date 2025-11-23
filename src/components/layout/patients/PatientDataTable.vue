<template>
    <div class="data-table-container">
        <table class="patients-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre Completo</th>
                    <th>RUT</th>
                    <th>Fecha Nac.</th>
                    <th>Teléfono</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="patient in patients" :key="patient.id">
                    <td>{{ patient.id }}</td>
                    <td>{{ patient.name }}</td>
                    <td>{{ patient.rut }}</td>
                    <td>{{ patient.dob }}</td>
                    <td>{{ patient.phone }}</td>
                    <td>
                        <button @click="$emit('view-details', patient.id)" class="p-button p-button-sm p-button-info">Ver</button>
                    </td>
                </tr>
            </tbody>
        </table>
        <div v-if="!patients.length" class="empty-message">
            No hay pacientes registrados que coincidan con la búsqueda.
        </div>
    </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

defineProps({
    patients: {
        type: Array,
        required: true
    }
});

defineEmits(['view-details']);
</script>

<style scoped>
.patients-table {
    width: 100%;
    border-collapse: collapse;
}
.patients-table th, .patients-table td {
    border: 1px solid #e0e0e0;
    padding: 10px;
    text-align: left;
}
.patients-table th {
    background-color: #f5f5f5;
    font-weight: bold;
}
.empty-message {
    text-align: center;
    padding: 20px;
    color: #6c757d;
}
.p-button-info {
    background-color: #17a2b8;
    color: white;
    border: none;
    padding: 0.3rem 0.6rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.8rem;
}
</style>