<template>
  <div class="flex flex-col items-center justify-center h-full text-center p-6">
    <Card class="w-full max-w-md shadow-2xl border-round-2xl">
      <template #header>
        <div class="flex flex-col items-center py-3">
          <i class="pi pi-exclamation-triangle text-5xl text-orange-500 mb-3"></i>
          <h2 class="text-2xl font-semibold">404 - Página no encontrada</h2>
        </div>
      </template>

      <template #content>
        <p class="mb-4 text-gray-600">
          La página que intentas visitar no existe o fue movida.
        </p>
        <Button 
          label="Volver al inicio" 
          icon="pi pi-home" 
          class="p-button-primary"
          @click="goHome"
        />
      </template>
    </Card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { Button } from 'primevue/button';
import { Card } from 'primevue/card';

const router = useRouter();

const goHome = () => {
  router.push('/dashboard');
};
</script>

<style scoped>
.h-full {
  height: 100vh;
}
</style>
