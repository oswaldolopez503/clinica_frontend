<template>
  <div class="app-container">

    <Toast position="top-right" /> 
    <ConfirmDialog></ConfirmDialog> <aside :class="['sidebar', { 'collapsed': isSidebarCollapsed }]">
      <div class="logo-area">
        <img
          v-if="!isSidebarCollapsed"
          :src="logoFullImg"
          alt="Logo ULS"
          class="logo-full"
        />
        <img
          v-else
          :src="logoIconImg"
          alt="Logo"
          class="logo-icon"
        />
      </div>
      
      <nav class="sidebar-nav">
        <router-link to="/dashboard" class="nav-item">
          <i class="pi pi-th-large"></i>
          <span v-if="!isSidebarCollapsed">Dashboard</span>
        </router-link>

        <div class="nav-separator" v-if="!isSidebarCollapsed">Administración</div>

        <router-link to="/citas/listado" class="nav-item">
          <i class="pi pi-calendar"></i>
          <span v-if="!isSidebarCollapsed">Citas</span>
        </router-link>

        <router-link to="/pacientes/listado" class="nav-item">
          <i class="pi pi-users"></i>
          <span v-if="!isSidebarCollapsed">Pacientes</span>
        </router-link>
        
        <router-link to="/doctores/listado" class="nav-item">
          <i class="pi pi-user-md"></i>
          <span v-if="!isSidebarCollapsed">Doctores</span>
        </router-link>
        
        <router-link to="/pagos" class="nav-item">
          <i class="pi pi-dollar"></i>
          <span v-if="!isSidebarCollapsed">Pagos</span>
        </router-link>
        
        <div class="nav-separator" v-if="!isSidebarCollapsed">Sistema</div>
        
        <router-link to="/usuarios-y-roles" class="nav-item">
          <i class="pi pi-user-edit"></i>
          <span v-if="!isSidebarCollapsed">Usuarios y Roles</span>
        </router-link>
      </nav>
      
      <div class="sidebar-footer">
        <button @click="handleLogout" class="logout-btn">
          <i class="pi pi-power-off"></i>
          <span v-if="!isSidebarCollapsed">Cerrar Sesión</span>
        </button>
      </div>
    </aside>

    <main class="main-content">
      <header class="app-header">
        <button @click="toggleSidebar" class="toggle-btn">
          <i :class="isSidebarCollapsed ? 'pi pi-bars' : 'pi pi-angle-double-left'"></i>
        </button>
        
        <div class="header-right">
          <span class="welcome-message">Bienvenido, {{ authStore.userName }}</span>
          
          <div class="user-profile">
            <i class="pi pi-user-circle"></i>
          </div>
        </div>
      </header>

      <section class="content-area">
        <router-view />
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';

// 🚨 COMPONENTES PRIME VUE AÑADIDOS
import Toast from 'primevue/toast'; 
import ConfirmDialog from 'primevue/confirmdialog'; // <-- ¡IMPORTACIÓN AÑADIDA!

// 🔹 Imágenes locales
import logoFullImg from '@/assets/Logo_Uls.png';
// Asumiendo que esta variable debe ser usada en el v-else
// import logoIconImg from '@/assets/Logo_Uls-icon.png';

const router = useRouter();
const authStore = useAuthStore(); 
const isSidebarCollapsed = ref(false);

// Toggle Sidebar
const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
  localStorage.setItem('sidebarCollapsed', isSidebarCollapsed.value);
};

// Logout
const handleLogout = () => {
  if (confirm('¿Está seguro de que desea cerrar la sesión?')) {
    authStore.logout();
    router.push('/login');
  }
};

// Recuperar estado del sidebar
onMounted(() => {
  const savedState = localStorage.getItem('sidebarCollapsed');
  if (savedState !== null) {
    isSidebarCollapsed.value = savedState === 'true';
  }
});
</script>

<style scoped>
/* ESTILOS SANITIZADOS Y SIN ERRORES DE SINTAXIS CSS */
.app-container { display: flex; min-height: 100vh; background-color: #f5f5f5; }

/* SIDEBAR */
.sidebar { width: 280px; background-color: #6a5bcd; color: white; transition: width 0.3s ease; flex-shrink: 0; display: flex; flex-direction: column; box-shadow: 2px 0 5px rgba(0,0,0,0.1); }
.sidebar.collapsed { width: 80px; }

.logo-area { padding: 1rem; height: 120px; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; }

.logo-full { max-height: 100px; width: 90%; object-fit: contain; }

.logo-icon { max-height: 50px; width: auto; }

.sidebar-nav { flex-grow: 1; padding: 0 0.5rem; overflow-y: auto; }
.nav-separator { color: rgba(255,255,255,0.5); font-size: 0.8em; padding: 10px 15px 5px; text-transform: uppercase; font-weight: 600; }
.nav-item { display: flex; align-items: center; padding: 12px 15px; color: white; text-decoration: none; border-radius: 8px; margin-bottom: 5px; transition: background-color 0.2s; }
.nav-item i { font-size: 1.2rem; margin-right: 15px; width: 20px; }
.nav-item span { white-space: nowrap; opacity: 1; transition: opacity 0.1s; }
.collapsed .nav-item span, .collapsed .nav-separator { opacity: 0; width: 0; overflow: hidden; }
.collapsed .nav-item i { margin-right: 0; }
.nav-item:hover { background-color: rgba(0,0,0,0.1); }
.router-link-active { background-color: #ff9800; font-weight: bold; }

.sidebar-footer { padding: 1rem; border-top: 1px solid rgba(255,255,255,0.1); }
.logout-btn { width: 100%; background: none; border: none; color: white; padding: 10px 15px; cursor: pointer; border-radius: 8px; display: flex; align-items: center; justify-content: center; transition: background-color 0.2s; }
.logout-btn i { font-size: 1.2rem; margin-right: 15px; }
.collapsed .logout-btn span { display: none; }
.collapsed .logout-btn i { margin-right: 0; }
.logout-btn:hover { background-color: rgba(255,0,0,0.2); }

/* CONTENIDO PRINCIPAL */
.main-content { flex-grow: 1; display: flex; flex-direction: column; }
.app-header { height: 60px; background-color: white; padding: 0 1.5rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 4px rgba(0,0,0,0.1); z-index: 10; }
.toggle-btn { background: none; border: none; cursor: pointer; font-size: 1.5rem; color: #6a5bcd; padding: 5px; }
.header-right { display: flex; align-items: center; gap: 15px; }
.welcome-message { font-size: 1rem; color: #333; font-weight: 500; }
.user-profile i { font-size: 2rem; color: #6c757d; }
.content-area { flex-grow: 1; padding: 0; overflow-y: auto; }

/* MEDIA QUERIES */
@media (max-width: 768px) {
    .sidebar { position: fixed; left: 0; top: 0; z-index: 1000; height: 100%; transform: translateX(0); width: 250px; }
    .sidebar.collapsed { transform: translateX(-100%); width: 0; }
    .main-content { width: 100%; }
    .toggle-btn { display: block; }
}
</style>