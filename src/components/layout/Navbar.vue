<template>
  <header class="navbar">
    <div class="welcome-message">
      <h2>Bienvenido, {{ authStore.userName }}</h2>
    </div>
    <div class="user-actions">
        <i class="pi pi-bell p-overlay-badge" style="font-size: 1.5rem">
            <span class="p-badge" style="background: red;">3</span>
        </i>
        <i class="pi pi-user-circle" style="font-size: 2rem; margin-left: 15px;"></i>
    </div>
  </header>
</template>

<script setup>
import { useAuthStore } from '@/store/authStore';
const authStore = useAuthStore();
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  z-index: 10;
}
.welcome-message h2 {
    font-size: 1.2rem;
    margin: 0;
    font-weight: normal;
}
.user-actions {
    display: flex;
    align-items: center;
}
.p-overlay-badge {
    position: relative;
}
/* Estilo básico del badge */
.p-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    font-size: 0.7rem;
    padding: 0.25rem 0.5rem;
    border-radius: 50%;
    color: white;
}
</style>