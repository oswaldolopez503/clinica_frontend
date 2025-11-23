<template>
    <Dialog :visible="visible" @update:visible="$emit('update:visible', $event)" 
            :modal="true" :style="{ width: '50vw' }" :header="dialogTitle">
        
        <div class="p-fluid grid form-content">
            
            <div v-if="!isEditMode" class="col-12 mb-3">
                <label for="appointment_search" class="font-bold">Buscar Cita Pendiente (*)</label>
                <InputText id="appointment_search" placeholder="Ingrese ID de Cita..." 
                           v-model="paymentData.appointment_id" 
                           :class="{ 'p-invalid': errors.appointment_id }" />
                <small class="text-xs text-blue-600 mt-1 block" v-if="paymentData.appointment_id && !errors.appointment_id">
                    Cita seleccionada: ID {{ paymentData.appointment_id }} - Paciente: {{ paymentData.patient_name }}
                </small>
                <small class="p-error">{{ errors.appointment_id ? errors.appointment_id[0] : '' }}</small>
            </div>

            <div class="col-12 mb-3" v-if="isEditMode">
                <label class="font-bold">Paciente Asociado</label>
                <div class="p-inputtext p-component p-disabled bg-gray-100 p-3 rounded">
                    {{ paymentData.patient_name || 'Cargando...' }}
                </div>
            </div>

            <div class="col-6 mb-3">
                <label for="amount" class="font-bold">Monto a Pagar (*)</label>
                <InputNumber id="amount" v-model="paymentData.amount" mode="currency" currency="CLP" locale="es-CL" :min="1" 
                             :class="{ 'p-invalid': errors.amount }" />
                <small class="p-error">{{ errors.amount ? errors.amount[0] : '' }}</small>
            </div>

            <div class="col-6 mb-3">
                <label for="payment_method" class="font-bold">Método de Pago (*)</label>
                <Dropdown id="payment_method" v-model="paymentData.payment_method" :options="paymentMethods" 
                          placeholder="Seleccione un método" optionLabel="label" optionValue="value"
                          :class="{ 'p-invalid': errors.payment_method }" />
                <small class="p-error">{{ errors.payment_method ? errors.payment_method[0] : '' }}</small>
            </div>
            
            <div class="col-6 mb-3">
                <label for="payment_date" class="font-bold">Fecha de Pago</label>
                <Calendar id="payment_date" v-model="paymentData.payment_date" dateFormat="yy-mm-dd" showIcon 
                          :class="{ 'p-invalid': errors.payment_date }" />
                <small class="p-error">{{ errors.payment_date ? errors.payment_date[0] : '' }}</small>
            </div>

            <div class="col-6 mb-3">
                <label for="status" class="font-bold">Estado (*)</label>
                <Dropdown id="status" v-model="paymentData.status" :options="paymentStatuses" 
                          placeholder="Seleccione un estado" optionLabel="label" optionValue="value"
                          :class="{ 'p-invalid': errors.status }" />
                <small class="p-error">{{ errors.status ? errors.status[0] : '' }}</small>
            </div>

            <div class="col-12">
                <label for="notes" class="font-bold">Notas/Comentarios</label>
                <Textarea id="notes" v-model="paymentData.notes" rows="3" />
            </div>

        </div>

        <template #footer>
            <Button label="Cancelar" icon="pi pi-times" class="p-button-text" @click="$emit('update:visible', false)" />
            <Button :label="saveButtonLabel" icon="pi pi-check" :loading="isSaving" @click="savePayment" />
        </template>
    </Dialog>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import axios from 'axios';
import { useToast } from "primevue/usetoast";

// PrimeVue Components
import Dialog from 'primevue/dialog';
import Button from 'primevue/button';
import InputNumber from 'primevue/inputnumber';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';
import Textarea from 'primevue/textarea';
import InputText from 'primevue/inputtext';

const props = defineProps({
    visible: Boolean,
    payment: Object, // El objeto pago para edición (opcional)
});

const emit = defineEmits(['update:visible', 'saved']);
const toast = useToast();

const API_BASE_URL = 'http://127.0.0.1:8000/api'; 

const initialPaymentData = {
    id: null,
    appointment_id: null,
    patient_name: 'N/A', // Solo para display/simulación de paciente de la cita
    amount: 0,
    payment_method: 'Efectivo',
    status: 'Pagado',
    payment_date: new Date(),
    notes: '',
};

const paymentData = ref({ ...initialPaymentData });
const errors = ref({});
const isSaving = ref(false);

const paymentMethods = ref([
    { label: 'Efectivo', value: 'Efectivo' },
    { label: 'Tarjeta Crédito', value: 'Tarjeta' },
    { label: 'Transferencia', value: 'Transferencia' },
    { label: 'Otro', value: 'Otro' },
]);
const paymentStatuses = ref([
    { label: 'Pagado', value: 'Pagado' },
    { label: 'Pendiente', value: 'Pendiente' },
    { label: 'Anulado', value: 'Anulado' },
]);

// --- Computed Properties ---
const isEditMode = computed(() => !!props.payment?.id);
const dialogTitle = computed(() => isEditMode.value ? 'Editar Pago' : 'Registrar Nuevo Pago Manual');
const saveButtonLabel = computed(() => isEditMode.value ? 'Guardar Cambios' : 'Registrar Pago');


// --- Watcher para inicializar datos al abrir/editar ---
watch(() => props.visible, (newVal) => {
    if (newVal) {
        errors.value = {};
        if (props.payment) {
            // Modo Edición: Cargar datos del pago (props.payment es original_data del listado)
            paymentData.value = {
                ...props.payment,
                // Si el backend envía el patient_id, se puede usar
                patient_name: props.payment.appointment?.patient?.name || 'N/A',
                // Conversión de fecha de string a objeto Date para el Calendar de PrimeVue
                payment_date: props.payment.payment_date ? new Date(props.payment.payment_date) : new Date(),
            };
        } else {
            // Modo Creación: Resetear a valores iniciales
            paymentData.value = { ...initialPaymentData };
        }
    }
}, { immediate: true });


// --- Método de Guardado ---
const savePayment = async () => {
    isSaving.value = true;
    errors.value = {};
    
    // Preparar el objeto para la API (quitamos datos solo de display)
    const dataToSend = { ...paymentData.value };
    delete dataToSend.patient_name; 
    delete dataToSend.original_data;
    delete dataToSend.id; 

    // Formatear la fecha a string YYYY-MM-DD para Laravel
    if (dataToSend.payment_date instanceof Date) {
        dataToSend.payment_date = dataToSend.payment_date.toISOString().split('T')[0];
    }

    try {
        let response;
        if (isEditMode.value) {
            // PUT para Actualizar (Ruta: /api/payments/{id})
            response = await axios.put(`${API_BASE_URL}/payments/${props.payment.id}`, dataToSend);
        } else {
            // POST para Crear (Ruta: /api/payments)
            response = await axios.post(`${API_BASE_URL}/payments`, dataToSend);
        }
        
        // Éxito
        emit('saved', response.data); // Notificar a la tabla que se guardó
        emit('update:visible', false); // Cerrar modal
        toast.add({ severity: 'success', summary: 'Éxito', detail: 'Pago registrado/actualizado.', life: 3000 });

    } catch (error) {
        if (error.response && error.response.status === 422) {
            // Error de Validación de Laravel (422)
            errors.value = error.response.data.errors;
            toast.add({ severity: 'error', summary: 'Error de Validación', detail: 'Por favor, revise los campos marcados.', life: 4000 });
        } else {
            // Otro tipo de error (500, 403, 404, etc.)
            console.error('Error al guardar el pago:', error);
            toast.add({ severity: 'error', summary: 'Error de Sistema', detail: 'Ocurrió un error al procesar el pago.', life: 4000 });
        }
    } finally {
        isSaving.value = false;
    }
};
</script>

<style scoped>
.form-content {
    padding: 1rem 0;
}
/* Estilos para PrimeVue si son necesarios */
.p-error {
    font-size: 0.75rem;
    display: block; /* Asegura que el error aparezca en una nueva línea */
    margin-top: 4px;
}
.bg-gray-100 {
    background-color: #f8f9fa;
    border: 1px solid #dee2e6;
}
</style>