<template>
    <form @submit.prevent="$emit('submit-form', localPatient)">
        <div class="form-grid">

            <!-- Nombre -->
            <div class="field">
                <label for="name">Nombre <span class="required">*</span></label>
                <input id="name" type="text" v-model="localPatient.name" required class="input" />
            </div>

            <!-- Apellido (CORREGIDO) -->
            <div class="field">
                <label for="last_name">Apellido <span class="required">*</span></label>
                <input id="last_name" type="text" v-model="localPatient.last_name" required class="input" />
            </div>

            <!-- RUT / DUI -->
            <div class="field">
                <label for="rut">RUT / DUI <span class="required">*</span></label>
                <input id="rut" type="text" v-model="localPatient.rut" required class="input" />
            </div>

            <!-- Fecha de nacimiento -->
            <div class="field">
                <label for="dob">Fecha de Nacimiento</label>
                <input id="dob" type="date" v-model="localPatient.dob" class="input" />
            </div>

            <!-- Teléfono -->
            <div class="field">
                <label for="phone">Teléfono</label>
                <input id="phone" type="text" v-model="localPatient.phone" class="input" />
            </div>

            <!-- Género -->
            <div class="field">
                <label for="gender">Género <span class="required">*</span></label>
                <Dropdown
                    id="gender"
                    v-model="localPatient.gender"
                    :options="genderOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Seleccione el género"
                    class="input"
                />
            </div>

            <!-- Dirección -->
            <div class="field field-full">
                <label for="address">Dirección</label>
                <textarea id="address" v-model="localPatient.address" class="textarea"></textarea>
            </div>

        </div>

        <div class="form-actions">
            <slot name="submit-button"></slot>
        </div>
    </form>
</template>

<script setup>
import { ref, watch } from 'vue';
import Dropdown from 'primevue/dropdown';

const props = defineProps({
    patientData: {
        type: Object,
        default: () => ({
            name: '',
            last_name: '',   // ✔ AGREGADO
            rut: '',
            dob: '',
            phone: '',
            address: '',
            gender: ''
        })
    }
});

const emit = defineEmits(['submit-form']);

const localPatient = ref({ ...props.patientData });

watch(
    () => props.patientData,
    newVal => {
        localPatient.value = { ...newVal };
    },
    { deep: true }
);

const genderOptions = [
    { label: "Masculino", value: "masculino" },
    { label: "Femenino", value: "femenino" },
    { label: "Otro", value: "otro" }
];
</script>

<style scoped>
.form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.2rem;
}

.field {
    display: flex;
    flex-direction: column;
}

.field-full {
    grid-column: 1 / -1;
}

label {
    margin-bottom: 0.4rem;
    font-weight: 600;
}

.input, .textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ccc;
    border-radius: 6px;
    box-sizing: border-box;
}

.textarea {
    resize: vertical;
    min-height: 90px;
}

.required {
    color: red;
}

.form-actions {
    margin-top: 1.5rem;
    text-align: right;
}
</style>
