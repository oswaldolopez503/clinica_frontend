// src/main.js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';

// --- PrimeVue ---
import PrimeVue from 'primevue/config';
import Card from 'primevue/card';

// 🚨 CORRECCIÓN CLAVE 🚨
import ToastService from 'primevue/toastservice';
import ConfirmationService from 'primevue/confirmationservice'; // <-- ¡NUEVA IMPORTACIÓN!
// ----------------------

// --- Axios ---
import apiClient from './api/axios';

// --- Importar store de autenticación ---
import { useAuthStore } from '@/store/authStore';

// --- Crear aplicación Vue ---
const app = createApp(App);

// =====================================================
// 1️⃣ Registrar Pinia antes de usar cualquier store
// =====================================================
const pinia = createPinia();
app.use(pinia);

// =====================================================
// 2️⃣ Inicializar autenticación antes de montar la app
// =====================================================
const authStore = useAuthStore();
authStore.initialize(); 

// =====================================================
// 3️⃣ Configurar PrimeVue
// =====================================================
app.use(PrimeVue, { ripple: true });

// 🚨 CORRECCIÓN CLAVE 🚨
app.use(ToastService); 
app.use(ConfirmationService); // <-- ¡USAR EL SERVICIO!
// ----------------------

app.component('PrimeCard', Card);

// =====================================================
// 4️⃣ Configurar Router
// =====================================================
app.use(router);

// =====================================================
// 5️⃣ Configuración global de Axios
// =====================================================
app.config.globalProperties.$http = apiClient;

// =====================================================
// 6️⃣ Montar la aplicación
// =====================================================
app.mount('#app');