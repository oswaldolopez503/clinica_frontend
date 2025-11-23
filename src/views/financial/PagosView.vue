<!-- src/views/financial/PagosView.vue -->
<template>
  <div class="payments-container">
    <h1 class="page-title"><i class="pi pi-wallet"></i> Pagos</h1>
    
    <CardComponent>
        <template #header>
            <i class="pi pi-money-bill"></i> Pagos
        </template>

        <div class="filters-grid">
            <select v-model="filters.serviceType">
              <option value="">Tipo de servicio...</option>
            </select>

            <input type="date" v-model="filters.dateFrom" placeholder="Fecha desde" />
            <input type="date" v-model="filters.dateTo" placeholder="Fecha hasta" />
            <select v-model="filters.gender">
              <option value="">Género...</option>
            </select>
            
            <button @click="searchPayments" class="p-button p-button-info filter-search-button">
              <i class="pi pi-search"></i>
            </button>

            <button @click="resetFilters" class="p-button p-button-secondary filter-reset-button">
              <i class="pi pi-times"></i>
            </button>

            <button class="p-button p-button-success add-payment-button">
              <i class="pi pi-plus"></i>
            </button>

            <input type="text" v-model="filters.patient" placeholder="Buscar pacientes" class="span-cols-3" />
            <input type="text" v-model="filters.doctor" placeholder="Buscar médicos" class="span-cols-3" />
            
            <select v-model="filters.paymentState" class="span-cols-3">
              <option value="">Estado de Pago...</option>
            </select>
        </div>
        
        <hr class="separator"/>

        <table class="payments-table">
            <thead>
                <tr>
                    <th>PACIENTE</th>
                    <th>GÉNERO</th>
                    <th>FECHA DEL SERVICIO</th>
                    <th>TIPO DE SERVICIO</th>
                    <th>DOCTOR</th>
                    <th>COSTO</th>
                    <th>MONTO CANCELADO</th>
                    <th>ESTADO DE PAGO</th>
                    <th>ACCIÓN</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="payment in payments" :key="payment.id">
                    <td>{{ payment.patient }}</td>
                    <td>{{ payment.gender }}</td>
                    <td>{{ payment.serviceDate }}</td>
                    <td>{{ payment.serviceType }}</td>
                    <td>{{ payment.doctor }}</td>
                    <td>{{ formatCurrency(payment.cost) }}</td>
                    <td>{{ formatCurrency(payment.amountPaid) }}</td>
                    <td>
                      <span :class="['status-tag', payment.status.toLowerCase().replace(' ', '-')]">
                        {{ payment.status }}
                      </span>
                    </td>
                    <td class="action-cell">
                        <i @click="viewPayment(payment.id)" class="pi pi-eye edit-icon"></i>
                    </td>
                </tr>
            </tbody>
        </table>

        <div class="pagination-controls"></div>
    </CardComponent>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import CardComponent from '@/components/common/CardComponent.vue';
// import { financialService } from '@/service/financialService';

const filters = ref({
  serviceType: '', dateFrom: null, dateTo: null, gender: '', patient: '', doctor: '', paymentState: ''
});

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount);
};

const searchPayments = () => {
  // financialService.getPayments(filters.value);
  console.log('Buscando pagos con filtros:', JSON.parse(JSON.stringify(filters.value)));
};

const resetFilters = () => {
  filters.value = { serviceType: '', dateFrom: null, dateTo: null, gender: '', patient: '', doctor: '', paymentState: '' };
  searchPayments();
};

const viewPayment = (id) => {
  alert(`Ver detalle de pago ${id}`);
};

onMounted(searchPayments);
</script>

<style scoped>
.payments-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; }

.filters-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr); 
  gap: 10px;
  margin-bottom: 1.5rem;
}

.filters-grid select,
.filters-grid input,
.filters-grid button {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-sizing: border-box;
}

.filters-grid .span-cols-3 { 
  grid-column: span 3; 
} 

.filter-search-button { background-color: #00bcd4; color: white; border: none; }
.filter-reset-button { background-color: #6c757d; color: white; border: none; }
.add-payment-button { background-color: #4CAF50; color: white; border: none; }

.payments-table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
.payments-table th, .payments-table td { padding: 12px 8px; text-align: left; border-bottom: 1px solid #eee; }
.payments-table th { background-color: #f7f9fa; }

.status-tag { display: inline-block; padding: 4px 8px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; }
.pagado { background-color: #e8f5e9; color: #43a047; }
.pendiente { background-color: #fff3e0; color: #fb8c00; }
</style>
