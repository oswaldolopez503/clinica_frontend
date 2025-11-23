import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '@/service/api';

export const useAuthStore = defineStore('auth', () => {
  // ===========================================================
  // 🔹 Estado reactivo
  // ===========================================================
  const token = ref(localStorage.getItem('authToken') || null);
  const user = ref(JSON.parse(localStorage.getItem('user')) || null);
  const isInitialized = ref(false);

  // ===========================================================
  // 🔹 Propiedades computadas
  // ===========================================================
  const isAuthenticated = computed(() => !!token.value);
  const userName = computed(() => user.value?.name || '');
  const userRole = computed(() => user.value?.role || null);

  // ===========================================================
  // 🔹 Guardar datos de autenticación (login exitoso)
  // ===========================================================
  function setAuthData(newToken, newUser) {
    token.value = newToken;
    user.value = newUser;

    // 💾 Guardar en localStorage
    localStorage.setItem('authToken', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));

    // 🔐 Configurar Axios globalmente
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  }

  // ===========================================================
  // 🔹 Cerrar sesión
  // ===========================================================
  function logout() {
    token.value = null;
    user.value = null;

    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    delete api.defaults.headers.common['Authorization'];

    // 🔁 Redirigir al login
    window.location.href = '/login';
  }

  // ===========================================================
  // 🔹 Inicializar sesión (se ejecuta al montar la app)
  // ===========================================================
  function initialize() {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');

    token.value = storedToken || null;
    user.value = storedUser ? JSON.parse(storedUser) : null;

    // ✅ Asegurar que Axios tenga el token en headers
    if (storedToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }

    isInitialized.value = true;
  }

  // ===========================================================
  // 🔹 Validar token con backend (opcional)
  // ===========================================================
  async function validateToken() {
    if (!token.value) return false;

    try {
      await api.get('/validate-token', {
        headers: { Authorization: `Bearer ${token.value}` },
      });
      return true;
    } catch (error) {
      console.error('❌ Token inválido o expirado:', error);
      logout();
      return false;
    }
  }

  // ===========================================================
  // 🔹 Retornar valores y métodos
  // ===========================================================
  return {
    token,
    user,
    isInitialized,
    isAuthenticated,
    userName,
    userRole,
    setAuthData,
    logout,
    initialize,
    validateToken,
  };
});
