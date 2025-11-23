<template>
  <div class="pagination-container">
    <!-- Selección de artículos por página -->
    <div class="items-per-page">
      <span>Artículos por página:</span>
      <select v-model="internalPerPage" class="p-inputtext">
        <option v-for="option in perPageOptions" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
    </div>

    <!-- Información de registros -->
    <div class="records-info">
      {{ infoText }}
    </div>

    <!-- Controles de navegación -->
    <div class="navigation-controls">
      <!-- Primera página -->
      <button
        @click="goToPage(1)"
        :disabled="internalCurrentPage === 1"
        class="p-button p-button-sm control-btn"
        aria-label="Primera página"
      >
        <i class="pi pi-angle-double-left"></i>
      </button>

      <!-- Página anterior -->
      <button
        @click="goToPage(internalCurrentPage - 1)"
        :disabled="internalCurrentPage === 1"
        class="p-button p-button-sm control-btn"
        aria-label="Página anterior"
      >
        <i class="pi pi-angle-left"></i>
      </button>

      <!-- Botones numéricos de páginas -->
      <button
        v-for="page in pageNumbers"
        :key="page"
        @click="goToPage(page)"
        :class="['p-button p-button-sm page-btn', { active: page === internalCurrentPage }]"
        :disabled="page === '...' "
        :aria-label="'Página ' + page"
      >
        {{ page }}
      </button>

      <!-- Página siguiente -->
      <button
        @click="goToPage(internalCurrentPage + 1)"
        :disabled="internalCurrentPage === totalPages"
        class="p-button p-button-sm control-btn"
        aria-label="Página siguiente"
      >
        <i class="pi pi-angle-right"></i>
      </button>

      <!-- Última página -->
      <button
        @click="goToPage(totalPages)"
        :disabled="internalCurrentPage === totalPages"
        class="p-button p-button-sm control-btn"
        aria-label="Última página"
      >
        <i class="pi pi-angle-double-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

// Props
const props = defineProps({
  currentPage: { type: Number, required: true },
  totalRecords: { type: Number, required: true },
  perPage: { type: Number, default: 10 },
  perPageOptions: { type: Array, default: () => [5, 10, 25, 50] }
});

// Emits
const emit = defineEmits(['update:currentPage', 'update:perPage', 'page-change']);

// Estado interno
const internalCurrentPage = ref(props.currentPage);
const internalPerPage = ref(props.perPage);

// Total de páginas
const totalPages = computed(() => Math.max(Math.ceil(props.totalRecords / internalPerPage.value), 1));

// Rangos de registros
const startIndex = computed(() =>
  props.totalRecords === 0 ? 0 : (internalCurrentPage.value - 1) * internalPerPage.value + 1
);
const endIndex = computed(() => Math.min(internalCurrentPage.value * internalPerPage.value, props.totalRecords));

const infoText = computed(() =>
  props.totalRecords === 0
    ? 'Mostrando 0 de 0 registros'
    : `Mostrando ${startIndex.value}-${endIndex.value} de ${props.totalRecords} registros`
);

// Botones numéricos con “...”
const pageNumbers = computed(() => {
  const pages = [];
  const total = totalPages.value;
  const current = internalCurrentPage.value;
  const delta = 2;

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    const left = Math.max(2, current - delta);
    const right = Math.min(total - 1, current + delta);

    pages.push(1);
    if (left > 2) pages.push('...');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < total - 1) pages.push('...');
    pages.push(total);
  }
  return pages;
});

// Cambiar de página
const goToPage = (page) => {
  if (page === '...') return;
  const newPage = Math.max(1, Math.min(page, totalPages.value));
  if (newPage !== internalCurrentPage.value) {
    internalCurrentPage.value = newPage;
    emit('update:currentPage', newPage);
    emit('page-change', newPage);
  }
};

// Cambiar artículos por página
watch(internalPerPage, (newVal) => {
  emit('update:perPage', newVal);
  internalCurrentPage.value = Math.min(internalCurrentPage.value, totalPages.value);
  emit('update:currentPage', internalCurrentPage.value);
  emit('page-change', internalCurrentPage.value);
});

// Sincronizar props externas
watch(() => props.currentPage, val => internalCurrentPage.value = val);
watch(() => props.perPage, val => internalPerPage.value = val);

</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  padding: 10px 0;
  font-size: 0.9rem;
  color: #666;
}

.items-per-page {
  display: flex;
  align-items: center;
  gap: 8px;
}
.items-per-page select {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.records-info {
  font-weight: 500;
  color: #333;
}

.navigation-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.control-btn,
.page-btn {
  background-color: transparent;
  border: 1px solid #ccc;
  color: #666;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  height: 32px;
  min-width: 32px;
}
.control-btn:hover:not(:disabled),
.page-btn:hover:not(:disabled) {
  background-color: #f0f0f0;
  border-color: #aaa;
}
.control-btn:disabled,
.page-btn:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.page-btn.active {
  background-color: #6a5bcd;
  color: #fff;
  border-color: #6a5bcd;
}
</style>
