<template>
  <div class="app-card">
    <div v-if="$slots.header" class="card-header">
      <slot name="header"></slot>
    </div>

    <div class="card-content">
      <slot></slot>
    </div>

    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
// No necesita lógica compleja.
</script>

<style scoped>
.app-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
  overflow: hidden; /* Asegura que bordes redondeados se vean bien */
}

.card-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e0e0e0;
  font-size: 1.2rem;
  font-weight: 600;
  color: #333;
}

.card-content {
  padding: 1.5rem;
}

.card-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e0e0e0;
  background-color: #f7f9fa;
}
</style>