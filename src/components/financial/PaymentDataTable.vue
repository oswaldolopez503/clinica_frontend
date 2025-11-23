<template>
    <div class="payment-list-container">
        <h1 class="page-title"><i class="pi pi-dollar"></i> Gestión de Pagos y Facturación</h1>
        
        <CardComponent>
            <template #header>
                <i class="pi pi-table"></i> Historial de Transacciones
            </template>
            
            <div class="toolbar-controls">
                <div class="filter-group">
                    <input type="text" v-model="filters.global" 
                            placeholder="Buscar por paciente o código de pago..." 
                            class="p-inputtext p-component search-input"
                            @keyup.enter="loadPayments()" />

                    <select v-model="filters.status" @change="loadPayments()" class="p-inputtext status-select">
                        <option value="">Todos los Estados</option>
                        <option value="Pagado">Pagado</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Anulado">Anulado</option>
                    </select>

                    <Button @click="loadPayments()" icon="pi pi-search" label="Filtrar" class="p-button-info ml-2" />
                    <Button @click="resetFilters" icon="pi pi-times" label="Limpiar" class="p-button-secondary ml-2" />
                </div>
                
                <div class="action-buttons">
                    <Button @click="openPaymentModal(null)" icon="pi pi-plus" label="Registrar Pago Manual" class="p-button-primary mr-3" />
                    <Button @click="router.push('/pagos/reporte')" icon="pi pi-file-excel" label="Exportar Reporte" class="p-button-success export-button" />
                </div>
            </div>

            <table class="payment-table">
                <thead>
                    <tr>
                        <th>CÓDIGO PAGO</th>
                        <th>PACIENTE</th>
                        <th>CITA/SERVICIO</th>
                        <th>MÉTODO</th>
                        <th class="text-right">MONTO</th>
                        <th>FECHA REGISTRO</th>
                        <th>ESTADO</th>
                        <th>ACCIONES</th>
                    </tr>
                </thead>
                <tbody v-if="isLoading">
                    <tr>
                        <td colspan="8" class="text-center loading-row">Cargando transacciones...</td>
                    </tr>
                </tbody>
                <tbody v-else-if="payments.length > 0">
                    <tr v-for="payment in payments" :key="payment.id">
                        <td class="code-cell">{{ payment.code }}</td>
                        <td class="name-cell">{{ payment.patient_name }}</td>
                        <td>{{ payment.service_name }}</td>
                        <td>{{ payment.method }}</td>
                        <td class="text-right amount-cell">{{ formatCurrency(payment.amount) }}</td>
                        <td>{{ formatDateTime(payment.date) }}</td>
                        <td><span :class="['status-tag', payment.status.toLowerCase()]">{{ payment.status }}</span></td>
                        <td class="action-cell">
                            <i @click="viewDetail(payment.id)" class="pi pi-eye view-icon" title="Ver Detalle"></i>
                            
                            <i v-if="payment.status !== 'Pagado' && payment.status !== 'Anulado'" 
                                @click="openPaymentModal(payment.id)" 
                                class="pi pi-credit-card pay-icon" 
                                title="Actualizar Pago">
                            </i>
                            
                            <i @click="printReceipt(payment.id)" class="pi pi-print print-icon" title="Imprimir Comprobante"></i>
                            <i @click="confirmDelete(payment.id)" class="pi pi-trash delete-icon" title="Eliminar Pago"></i>
                        </td>
                    </tr>
                </tbody>
                <tbody v-else>
                    <tr>
                        <td colspan="8" class="text-center no-data-row">No se encontraron transacciones con los filtros aplicados.</td>
                    </tr>
                </tbody>
            </table>
            
            <div class="pagination-controls">
                <Paginator :rows="perPage" :totalRecords="totalRecords" 
                            :rowsPerPageOptions="[10, 20, 30]" 
                            @update:rows="onRowsChange"
                            @page="onPageChange" 
                            template="{CurrentPageReport} {FirstPageLink} {PrevPageLink} {PageLinks} {NextPageLink} {LastPageLink}" />
            </div>
            
        </CardComponent>

        <PaymentFormModal 
            :visible="isPaymentModalVisible"
            :payment="paymentToEdit"
            @update:visible="isPaymentModalVisible = $event"
            @saved="handlePaymentSaved"
        />
        
        <ConfirmDialog /> 
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import Button from 'primevue/button';
import Paginator from 'primevue/paginator'; // Necesitas instalar y configurar Paginator
import ConfirmDialog from 'primevue/confirmdialog'; // Necesitas instalar y configurar ConfirmDialog
import { useConfirm } from "primevue/useconfirm"; // Necesitas este hook
import { useToast } from "primevue/usetoast"; // Necesitas este hook

// Importaciones locales
import CardComponent from '@/components/common/CardComponent.vue';
import PaymentFormModal from '@/components/financial/PaymentFormModal.vue'; 

const router = useRouter();
const confirm = useConfirm();
const toast = useToast();

// --- Configuración de API ---
const API_BASE_URL = 'http://127.0.0.1:8000/api'; 

// --- Estado Reactivo ---
const filters = ref({
    global: '',
    status: '',
});
const isLoading = ref(false);
const payments = ref([]);
const totalRecords = ref(0);
const currentPage = ref(1);
const perPage = ref(10);
const isPaymentModalVisible = ref(false);
const paymentToEdit = ref(null); 

// --- Métodos de Interacción con la API ---

/**
 * Carga los pagos desde el backend de Laravel.
 * @param {number} page Número de página a cargar.
 */
const loadPayments = async (page = 1) => {
    isLoading.value = true;
    currentPage.value = page;

    try {
        const response = await axios.get(`${API_BASE_URL}/payments`, {
            params: {
                page: currentPage.value,
                per_page: perPage.value,
                // Estos parámetros (search, status) requieren implementación en el PaymentController
                search: filters.value.global, 
                status: filters.value.status,
            }
        });
        
        // Mapeo de datos (response.data.data es el array de pagos)
        payments.value = response.data.data.map(item => ({
            id: item.id,
            // Asume que la ID se usa para generar un código
            code: `PAG-${item.id.toString().padStart(4, '0')}`, 
            // Acceso a relaciones anidadas definidas en PaymentController::index
            patient_name: item.appointment?.patient?.name || 'N/A', 
            service_name: item.appointment?.service_name || 'Cita/Servicio', 
            method: item.payment_method || 'N/A',
            amount: item.amount || 0,
            date: item.created_at, 
            status: item.status || 'Pendiente',
            // Guardamos el objeto completo para pasarlo al modal de edición
            original_data: item
        }));

        totalRecords.value = response.data.total;

    } catch (error) {
        console.error("Error al cargar pagos:", error);
        toast.add({ severity: 'error', summary: 'Error de Carga', detail: 'No se pudieron cargar los pagos.', life: 3000 });
    } finally {
        isLoading.value = false;
    }
};

const resetFilters = () => {
    filters.value.global = '';
    filters.value.status = '';
    loadPayments();
};

// --- Métodos de Paginación y CRUD ---

const onPageChange = (event) => {
    loadPayments(event.page + 1); // PrimeVue usa índice base 0, Laravel usa base 1
};

const onRowsChange = (rows) => {
    perPage.value = rows;
    loadPayments(1);
};


/**
 * Abre el modal para crear un nuevo pago o editar uno existente.
 * @param {number | null} id ID del pago a editar, o null para crear.
 */
const openPaymentModal = (id) => {
    if (id) {
        // Modo Edición: Cargar el objeto completo del pago
        const payment = payments.value.find(p => p.id === id);
        paymentToEdit.value = payment ? payment.original_data : null;
    } else {
        // Modo Creación
        paymentToEdit.value = null; 
    }
    isPaymentModalVisible.value = true;
};

/**
 * Maneja la respuesta después de guardar (crear o editar) un pago.
 */
const handlePaymentSaved = (newOrUpdatedPayment) => {
    toast.add({ severity: 'success', summary: 'Éxito', detail: 'Pago registrado/actualizado correctamente.', life: 3000 });
    // Recarga la página actual para reflejar los cambios
    loadPayments(currentPage.value); 
};


const viewDetail = (id) => {
    router.push(`/pagos/${id}`); 
};

const printReceipt = (id) => {
    // Lógica para generar PDF/imprimir
    toast.add({ severity: 'info', summary: 'Comprobante', detail: `Generando comprobante para PAG-${id.toString().padStart(4, '0')}`, life: 3000 });
};

const confirmDelete = (id) => {
    confirm.require({
        message: '¿Está seguro de que desea eliminar este registro de pago? Esta acción es irreversible.',
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        acceptClass: 'p-button-danger',
        accept: () => {
            deletePayment(id);
        },
        reject: () => {
            // Usuario canceló
        }
    });
};

const deletePayment = async (id) => {
    try {
        await axios.delete(`${API_BASE_URL}/payments/${id}`);
        toast.add({ severity: 'warn', summary: 'Eliminado', detail: 'El pago ha sido eliminado.', life: 3000 });
        loadPayments(currentPage.value); // Recargar la lista
    } catch (error) {
        console.error("Error al eliminar pago:", error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar el pago.', life: 3000 });
    }
}


// --- Utilidades ---
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CL', { 
        style: 'currency', 
        currency: 'CLP',
        minimumFractionDigits: 0 
    }).format(amount);
};

const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '-';
    // Formatea de YYYY-MM-DD HH:MM:SS a DD/MM/YYYY HH:MM
    const date = new Date(dateTimeString);
    return date.toLocaleString('es-CL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).replace(',', '');
};

// --- Inicialización ---
onMounted(loadPayments);
</script>

<style scoped>
/* ======================================= */
/* Estilos Generales y Layout */
/* ======================================= */
.payment-list-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; color: #3f51b5; } /* Azul más corporativo */

/* Barra de Herramientas (Filtros y Botones) */
.toolbar-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    padding-bottom: 15px;
    border-bottom: 1px solid #e0e0e0;
}
.filter-group {
    display: flex;
    gap: 8px;
    align-items: center;
}
.action-buttons {
    display: flex;
    gap: 10px;
}
.search-input { width: 250px; }
.status-select {
    width: 150px;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
}
.p-button-primary { background-color: #3f51b5; border-color: #3f51b5; }
.p-button-info { background-color: #00bcd4; border-color: #00bcd4; }
.p-button-secondary { background-color: #9e9e9e; border-color: #9e9e9e; }
.export-button {
    background-color: #4CAF50; 
    border-color: #4CAF50;
}

/* ======================================= */
/* Estilos de la Tabla (Mejorados) */
/* ======================================= */
.payment-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}
.payment-table th, .payment-table td {
    padding: 12px 10px;
    text-align: left;
    border-bottom: 1px solid #f0f0f0;
}
.payment-table th { 
    background-color: #f5f5f5; 
    font-weight: 700; 
    color: #333;
    text-transform: uppercase;
    font-size: 0.8rem;
}

/* Celdas específicas */
.code-cell { font-weight: bold; color: #3f51b5; }
.amount-cell { font-weight: 700; color: #4CAF50; font-size: 1.05rem; } 
.text-right { text-align: right; }
.text-center { text-align: center; }

/* Tags de Estado */
.status-tag {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 700;
}
.pagado { background-color: #e8f5e9; color: #388e3c; } /* Verde Oscuro */
.pendiente { background-color: #fff3e0; color: #f57f17; } /* Ámbar */
.anulado { background-color: #ffebee; color: #d32f2f; } /* Rojo */

/* Acciones */
.action-cell {
    white-space: nowrap; 
}
.action-cell i {
    cursor: pointer;
    font-size: 1.15rem;
    margin: 0 6px;
    transition: color 0.2s;
}
.view-icon:hover { color: #2196F3; }
.pay-icon:hover { color: #6a5bcd; }
.print-icon:hover { color: #00bcd4; }
.delete-icon:hover { color: #f44336; }

/* Mensajes y Paginación */
.loading-row, .no-data-row {
    font-style: italic;
    color: #999;
    padding: 20px 0 !important;
}
.pagination-controls {
    display: flex;
    justify-content: flex-end;
    padding-top: 15px;
    margin-top: 1rem;
    border-top: 1px solid #eee;
}
</style>