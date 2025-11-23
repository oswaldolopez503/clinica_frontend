<template>
  <div class="doctor-list-container">
    <div class="card">
      
      <h1 class="page-title">
        <i class="pi pi-briefcase"></i> Gestión de Médicos
      </h1>

      <h3 class="list-subtitle">Listado de Médicos</h3>

      <div class="toolbar-controls">
        <div class="search-group">
          
          <input
            v-model="searchTerm"
            @input="loadDoctors(true)"
            placeholder="Buscar por nombre o especialidad"
            class="search-input"
            type="text"
          />

          <button class="btn btn-blue p-button-search" @click="loadDoctors(true)">
            <i class="pi pi-search"></i> Buscar
          </button>

          <button class="btn btn-gray p-button-reset" @click="clearSearch">
            <i class="pi pi-times"></i> Limpiar
          </button>
        </div>

        <button
          class="add-button"
          @click="router.push({ name: 'DoctorRegister' })"
        >
          <i class="pi pi-user-plus"></i> Registrar nuevo doctor
        </button>
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre Completo</th>
            <th>Especialidad</th>
            <th>Licencia Profesional</th>
            <th class="action-cell">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="isLoading">
            <td colspan="5" class="loading-row">Cargando datos...</td>
          </tr>

          <tr v-else-if="doctors.length === 0">
            <td colspan="5" class="no-data-row">No se encontraron médicos.</td>
          </tr>

          <tr v-for="doctor in doctors" :key="doctor.id">
            <td class="id-cell">{{ doctor.id }}</td>
            <td class="name-cell">{{ doctor.name }} {{ doctor.last_name }}</td>
            <td>{{ doctor.designation }}</td>
            <td>{{ doctor.professional_license }}</td>
            <td class="action-cell">
              <i class="pi pi-pencil edit-icon" @click="editDoctor(doctor)"></i>
              <i
                class="pi pi-trash delete-icon"
                @click="confirmDelete(doctor)"
              ></i>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="table-footer">
        
        <div class="table-footer-info" v-if="!isLoading && doctorStore.allDoctors.total > 0">
          <p>Mostrando {{ doctors.length }} de {{ doctorStore.allDoctors.total }} registros</p>
        </div>
        <div v-else></div> <div class="pagination-controls" v-if="totalPages > 1">
          <button
            :disabled="currentPage === 1"
            @click="changePage(currentPage - 1)"
          >
            ‹
          </button>
          <span>Página {{ currentPage }} de {{ totalPages }}</span>
          <button
            :disabled="currentPage === totalPages"
            @click="changePage(currentPage + 1)"
          >
            ›
          </button>
        </div>
      </div>
    </div>

    <div v-if="deleteModal" class="modal-overlay">
      <div class="modal">
        <h3>Confirmar Eliminación</h3>
        <p>
          ¿Está seguro de que desea eliminar al médico
          <b>{{ selectedDoctor?.name }} {{ selectedDoctor?.last_name }}</b
          >?
        </p>

        <div class="modal-actions">
          <button class="btn btn-gray" @click="deleteModal = false">
            Cancelar
          </button>
          <button class="btn btn-red" @click="deleteDoctor">
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
// Asumiendo que esta ruta es correcta para tu proyecto
import { useDoctorStore } from "@/store/doctorStore"; 

const router = useRouter();
const doctorStore = useDoctorStore();

const searchTerm = ref("");
const doctors = ref([]);
const isLoading = ref(false);
const currentPage = ref(1);
const totalPages = ref(1);
const deleteModal = ref(false);
const selectedDoctor = ref(null);

// 🔹 Cargar médicos
const loadDoctors = async (resetPage = false) => {
  if (resetPage) currentPage.value = 1;
  isLoading.value = true;

  try {
    const params = { page: currentPage.value, search: searchTerm.value };
    // Usamos el método de tu store para cargar los datos
    await doctorStore.loadAllDoctors(params); 

    // Asignamos los valores de la respuesta del store
    doctors.value = doctorStore.allDoctors.data || [];
    totalPages.value = doctorStore.allDoctors.last_page || 1; 
  } catch (error) {
    console.error("Error al cargar doctores:", error);
  } finally {
    isLoading.value = false;
  }
};

// 🔹 Paginación
const changePage = (page) => {
  if (page > 0 && page <= totalPages.value) {
    currentPage.value = page;
    loadDoctors();
  }
};

// 🔹 Buscar / limpiar
const clearSearch = () => {
  searchTerm.value = "";
  loadDoctors(true);
};

// 🔹 Editar
const editDoctor = (doctor) => {
  router.push({ name: "DoctorEdit", params: { id: doctor.id } });
};

// 🔹 Eliminar
const confirmDelete = (doctor) => {
  selectedDoctor.value = doctor;
  deleteModal.value = true;
};

const deleteDoctor = async () => {
  deleteModal.value = false;
  try {
    await doctorStore.deleteDoctor(selectedDoctor.value.id);
    loadDoctors();
    alert(
      `Médico ${selectedDoctor.value.name} ${selectedDoctor.value.last_name} eliminado correctamente.`
    );
  } catch (error) {
    alert("Error al eliminar el médico.");
  }
};

onMounted(() => loadDoctors());
</script>

<style scoped>
/* Contenedor Principal */
.doctor-list-container {
    display: flex;
    justify-content: center;
    padding: 0.5rem;
    background-color: #f7f9fc;
    min-height: calc(100vh - 60px);
}

.card {
    width: 100%;
    max-width: 1600px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
    padding: 2rem;
}

/* Títulos */
.page-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.8rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 0.5rem;
}
.page-title i {
    color: #3b82f6;
    
}

.list-subtitle {
    font-size: 1.25rem;
    font-weight: 600;
    color: #4b5563;
    margin-bottom: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 10px;
}

/* --- BARRA DE ACCIONES (Toolbar) --- */
.toolbar-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
    gap: 15px;
}

.search-group {
    display: flex;
    gap: 8px;
   
}

.search-input {
    width: 300px;
    padding: 8px 10px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    transition: all 0.2s ease;
}
.search-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 1px #3b82f6;
    
}

/* Estilos base para todos los botones de la barra de acciones */
.btn {
    padding: 8px 12px;
    font-weight: 500;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
    transition: background-color 0.2s;
}

/* Botón Buscar (azul) */
.btn-blue.p-button-search {
    background-color: #3b82f6;
    color: white;
}
.btn-blue.p-button-search:hover {
    background-color: #2563eb;
}

/* Botón Limpiar (gris) */
.btn-gray.p-button-reset {
    background-color: #6b7280;
    color: white;
}
.btn-gray.p-button-reset:hover {
    background-color: #4b5563;
}

/* Botón Registrar Nuevo Doctor (verde) */
.add-button {
    background-color: #10b981; 
    color: white;
    font-weight: 600;
    border-radius: 4px;
    border: none;
    padding: 15px 15px;
    transition: 0.2s;
    display: flex;
    align-items: center;
    gap: 5px;
}
.add-button:hover {
    background-color: #059669;
}

/* --- TABLA DE DATOS --- */
.data-table {
    width: 100%;
    border-collapse: collapse;
}

.data-table th, .data-table td {
    padding: 12px 12px;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
    font-size: 0.9rem;
}

.data-table th {
    background-color: #f9fafb;
    font-weight: 600;
    color: #4b5563;
    text-transform: uppercase;
}

.data-table tr:hover {
    background-color: #f1f5f9;
}

.id-cell {
    color: #3b82f6;
    font-weight: bold;
}

.name-cell {
    font-weight: 500;
    color: #1f2937;
}

/* Alineación de Acciones a la derecha y control de iconos */
.action-cell {
    text-align: right; 
    white-space: nowrap; /* Evita que los iconos salten de línea */
}

.action-cell i {
    cursor: pointer;
    font-size: 1.1rem;
    margin-left: 10px;
    transition: color 0.2s;
}
.edit-icon { color: #3b82f6; }
.edit-icon:hover { color: #2563eb; }

.delete-icon { color: #ef4444; }
.delete-icon:hover { color: #dc2626; }

/* --- PIE DE TABLA Y PAGINACIÓN --- */
.table-footer {
    display: flex;
    justify-content: space-between; /* Alinea el conteo a la izquierda y paginación a la derecha */
    align-items: center;
    margin-top: 1rem;
    padding-top: 10px;
}

.table-footer-info {
    font-size: 0.9rem;
    color: #6b7280;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 8px;
}

.pagination-controls button {
    border-radius: 50%;
    width: 30px;
    height: 30px;
    background-color: #fff;
    border: 1px solid #d1d5db;
    color: #4b5563;
    font-weight: bold;
    transition: background-color 0.2s, border-color 0.2s;
    cursor: pointer;
}

.pagination-controls button:hover:not(:disabled) {
    background-color: #f1f5f9;
    border-color: #3b82f6;
}

.pagination-controls button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.pagination-controls span {
    font-size: 0.9rem;
    color: #4b5563;
}


/* --- MODAL --- */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal {
    background: white;
    padding: 25px;
    border-radius: 8px;
    width: 90%;
    max-width: 400px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.modal h3 {
    margin-top: 0;
    color: #ef4444;
}

.modal-actions {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.btn-red {
    background-color: #ef4444;
    color: white;
    padding: 10px 15px;
    border-radius: 4px;
}

/* --- RESPONSIVE --- */
@media (max-width: 768px) {
    .toolbar-controls {
        flex-direction: column;
        align-items: stretch;
    }
    .search-group {
        width: 100%;
        flex-direction: column;
        gap: 5px;
    }
    .search-input {
        width: 100%;
    }
    .btn-blue, .btn-gray {
        width: 100%;
        justify-content: center;
    }
    .add-button {
        width: 100%;
        justify-content: center;
    }
    .data-table th, .data-table td {
        font-size: 0.8rem;
        padding: 8px 6px;
    }
    .table-footer {
        flex-direction: column;
        gap: 10px;
        align-items: center;
    }
    .pagination-controls {
        justify-content: center;
    }
}
</style>