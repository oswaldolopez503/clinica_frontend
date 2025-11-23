<template>
  <router-view />
</template>

<script setup>
// No necesita código JS/TS aquí.
</script>

<style>
/* Estilos globales básicos */
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}
/* Estilo para que el grid de PrimeVue funcione correctamente si lo usas */
.p-grid {
    display: flex;
    flex-wrap: wrap;
    margin: 0 -0.5rem; /* Ajuste para el padding de las columnas */
}
.p-col-12 { width: 100%; padding: 0.5rem; }
.p-md-6 { width: 50%; padding: 0.5rem; }
.p-lg-3 { width: 25%; padding: 0.5rem; }
</style>