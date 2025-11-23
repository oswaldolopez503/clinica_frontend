<template>
  <div class="login-page">
    <div class="login-card">
      <h2 class="title">Acceso al Sistema</h2>
      <p class="subtitle">Clínica ULS</p>

      <form @submit.prevent="loginUser">
        <!-- Usuario o Correo -->
        <div class="form-group">
          <label for="email">Usuario o Correo</label>
          <input
            v-model="email"
            id="email"
            type="text"
            placeholder="Ej: admin@clinica.com"
            class="form-input"
            autocomplete="username"
          />
          <p v-if="errors.email" class="error-message">{{ errors.email }}</p>
        </div>

        <!-- Contraseña -->
        <div class="form-group">
          <label for="password">Contraseña</label>
          <div class="password-wrapper">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              id="password"
              placeholder="********"
              class="form-input"
              autocomplete="current-password"
            />
            <button type="button" class="toggle-pass" @click="togglePassword">
              {{ showPassword ? '🙈' : '👀' }}
            </button>
          </div>
          <p v-if="errors.password" class="error-message">{{ errors.password }}</p>
        </div>

        <!-- Botón login -->
        <button type="submit" class="btn-login" :disabled="isLoading">
          <span v-if="isLoading" class="loader"></span>
          {{ isLoading ? 'Ingresando...' : 'Iniciar Sesión' }}
        </button>

        <!-- Mensaje global -->
        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';
import api from '@/service/api';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');
const errors = ref({});

const togglePassword = () => (showPassword.value = !showPassword.value);

const loginUser = async () => {
  errorMessage.value = '';
  errors.value = {};

  // ✅ Validaciones básicas
  if (!email.value) errors.value.email = 'Debes ingresar usuario o correo';
  if (!password.value) errors.value.password = 'Debes ingresar la contraseña';
  if (Object.keys(errors.value).length > 0) return;

  isLoading.value = true;

  try {
    // 🔹 Importante: NO pongas /api/ si tu axios ya tiene baseURL con /api
    const response = await api.post('/login', {
      email: email.value,
      password: password.value,
    });

    console.log('📦 Respuesta del backend:', response.data);

    // ✅ El backend devuelve user y token
    const { user, token } = response.data;

    if (!user || !token) throw new Error('Respuesta del servidor inválida.');

    // 🔑 Guardar token y usuario en Pinia + localStorage
    authStore.setAuthData(token, user);

    // 👀 Configurar Axios para futuras peticiones
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    await nextTick();

    // ✅ Redirigir al dashboard
    router.push({ name: 'Dashboard' });
  } catch (error) {
    console.error('❌ Error al iniciar sesión:', error);
    errorMessage.value =
      error.response?.data?.message ||
      'Credenciales incorrectas o error de conexión.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(145deg, #3f51b5, #2196f3);
  font-family: sans-serif;
}

.login-card {
  background-color: #fff;
  padding: 2.5rem;
  border-radius: 15px;
  width: 360px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.title { font-size: 1.8rem; color: #333; margin-bottom: 0.2rem; }
.subtitle { color: #666; font-size: 0.95rem; margin-bottom: 2rem; }

.form-group { margin-bottom: 1.2rem; text-align: left; }
label { font-weight: bold; margin-bottom: 0.4rem; display: block; color: #333; }

.form-input {
  width: 100%;
  padding: 0.7rem;
  border-radius: 10px;
  border: 1px solid #ccc;
  outline: none;
  font-size: 1rem;
}
.form-input:focus { border-color: #3f51b5; }

.password-wrapper { display: flex; align-items: center; gap: 10px; }
.toggle-pass { cursor: pointer; background:#3f51b5; color:#fff; border:none; border-radius:10px; padding:0.6rem 0.8rem; }

.btn-login { width:100%; padding:0.8rem; border:none; border-radius:12px; background:#3f51b5; color:#fff; font-weight:bold; cursor:pointer; position:relative; }
.btn-login:hover { background:#303f9f; }
.btn-login:disabled { background:#9fa8da; cursor:not-allowed; }

.loader {
  border:2px solid #fff;
  border-top:2px solid #3f51b5;
  border-radius:50%;
  width:16px;
  height:16px;
  margin-right:8px;
  display:inline-block;
  animation:spin 1s linear infinite;
}
@keyframes spin { 0%{transform:rotate(0deg);}100%{transform:rotate(360deg);} }

.error-message {
  color: #d32f2f;
  margin-top: 0.5rem;
  font-weight: bold;
  background: #fdecea;
  padding: 0.5rem;
  border-radius: 5px;
}
</style>
