// src/service/authService.js
import api from '@/service/api';
import { useAuthStore } from '@/store/authStore';

export const authService = {
  /**
   * 🔹 Iniciar sesión con las credenciales del usuario
   * y guardar el token + usuario en el store.
   * @param {Object} credentials { email, password }
   */
  async login(credentials) {
    const authStore = useAuthStore();
    authStore.isLoading = true;

    try { 
      const response = await api.post('/login', credentials);

      const { token, user } = response.data;
      authStore.setAuthData(token, user);

      return response.data;
    } catch (error) {
      console.error('❌ Error en login:', error);
      
      throw error.response?.data || new Error('Error de conexión o credenciales incorrectas.');
    } finally {
      authStore.isLoading = false;
    }
  },

  /**
   * 🔹 Cerrar sesión y limpiar el store.
   */
  logout() {
    const authStore = useAuthStore();
    authStore.logout();
  },
};
