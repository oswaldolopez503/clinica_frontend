<template>
  <div class="layout-sidebar">
    <div class="logo">
      <h3>Clínica ULS</h3>
    </div>
    <ul class="menu-list">
      <li v-for="item in menuItems" :key="item.name">
        <router-link :to="item.route" :class="{ 'active-link': $route.path.startsWith(item.route) && item.route !== '/' }">
          <i :class="item.icon"></i> <span>{{ item.label }}</span>
        </router-link>
      </li>
    </ul>
    
    <div class="menu-footer">
      <button @click="logout" class="p-button p-button-danger p-button-sm">
        <i class="pi pi-sign-out"></i> Cerrar Sesión
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';

const router = useRouter();
const authStore = useAuthStore();

const menuItems = [
    { label: 'Dashboard', icon: 'pi pi-home', route: '/' },
    { label: 'Pacientes', icon: 'pi pi-users', route: '/pacientes' },
    { label: 'Citas', icon: 'pi pi-calendar', route: '/citas' },
    { label: 'Usuarios Staff', icon: 'pi pi-id-card', route: '/usuarios' },
    { label: 'Pagos/Facturas', icon: 'pi pi-wallet', route: '/pagos' },
];

const logout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
/* (Estilos omitidos, usar los estilos del código anterior) */
</style>