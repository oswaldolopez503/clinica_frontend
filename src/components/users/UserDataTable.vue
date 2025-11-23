<template>
  <div class="user-list-container">
    <h1 class="page-title"><i class="pi pi-shield"></i> Gestión de Usuarios y Roles</h1>
    
    <CardComponent>
        <template #header>
            <i class="pi pi-table"></i> Usuarios Registrados
        </template>
        
        <div class="toolbar-controls">
            <div class="search-group">
                <input type="text" v-model="filters.global" 
                       placeholder="Buscar por nombre, email, o rol..." 
                       class="p-inputtext p-component search-input"
                       @keyup.enter="loadUsers" />
                <button @click="loadUsers" class="p-button p-button-info">
                    <i class="pi pi-search"></i>
                </button>
            </div>
            
            <button @click="openCreateModal" class="p-button p-button-primary add-button">
                <i class="pi pi-user-plus"></i> Añadir Usuario
            </button>
        </div>

        <table class="user-table">
            <thead>
                <tr>
                    <th>NOMBRE</th>
                    <th>EMAIL</th>
                    <th>ROL</th>
                    <th>ÚLTIMO ACCESO</th>
                    <th>ESTADO</th>
                    <th>ACCIONES</th>
                </tr>
            </thead>
            <tbody v-if="isLoading">
                <tr>
                    <td colspan="6" class="text-center loading-row">Cargando usuarios...</td>
                </tr>
            </tbody>
            <tbody v-else-if="users.length > 0">
                <tr v-for="user in users" :key="user.id">
                    <td class="name-cell">{{ user.name }}</td>
                    <td>{{ user.email }}</td>
                    <td><span :class="['role-tag', user.role.toLowerCase()]">{{ user.role }}</span></td>
                    <td>{{ formatDateTime(user.last_login) }}</td>
                    <td><span :class="['status-tag', user.status.toLowerCase()]">{{ user.status }}</span></td>
                    <td class="action-cell">
                        <i @click="openEditModal(user)" class="pi pi-pencil edit-icon" title="Editar Usuario"></i>
                        <i @click="confirmDelete(user.id)" class="pi pi-trash delete-icon" title="Eliminar Usuario"></i>
                        <i @click="resetPassword(user.id)" class="pi pi-lock-open reset-icon" title="Resetear Contraseña"></i>
                    </td>
                </tr>
            </tbody>
            <tbody v-else>
                <tr>
                    <td colspan="6" class="text-center no-data-row">No se encontraron usuarios registrados.</td>
                </tr>
            </tbody>
        </table>
        
        <div class="pagination-controls">
            <span>Mostrando 1-{{ users.length }} de {{ totalRecords }} registros</span>
            </div>
        
    </CardComponent>
    
    <UserFormModal 
        :isVisible="isModalVisible"
        :user="selectedUser"
        :role="modalRole"
        @close="closeModal"
        @success="handleSuccess"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import CardComponent from '@/components/common/CardComponent.vue';
import UserFormModal from '@/components/users/UserFormModal.vue';
// import { useAuthStore } from '@/store/authStore'; 

// const authStore = useAuthStore();

// --- Estado de la Tabla ---
const filters = ref({
    global: '',
});
const isLoading = ref(false); // O computed(() => authStore.isLoading);
const totalRecords = ref(0);

// --- Estado del Modal ---
const isModalVisible = ref(false);
const selectedUser = ref(null);
const modalRole = ref('admin'); // Rol por defecto si se crea desde aquí

// --- Datos del Store (Simulación) ---
const users = ref([]);

// --- Métodos de Interacción con el Store ---
const loadUsers = async () => {
    isLoading.value = true;
    
    // **Lógica Real:** await authStore.fetchUsers({ search: filters.value.global });
    
    // SIMULACIÓN DE DATOS
    users.value = [
        { id: 1, name: 'Administrador Principal', email: 'admin@clinica.cl', role: 'Administrador', last_login: '2025-10-22 09:30:00', status: 'Activo' },
        { id: 2, name: 'Dr. Javier Donato', email: 'jdonato@clinica.cl', role: 'Doctor', last_login: '2025-10-21 15:45:00', status: 'Activo' },
        { id: 3, name: 'Ana Sofía Recepcionista', email: 'arecepcion@clinica.cl', role: 'Recepción', last_login: '2025-10-22 08:00:00', status: 'Activo' },
        { id: 4, name: 'Luis Pérez', email: 'lperez@clinica.cl', role: 'Doctor', last_login: '2025-09-10 10:15:00', status: 'Inactivo' },
    ].filter(u => u.name.toLowerCase().includes(filters.value.global.toLowerCase()) || 
                   u.email.toLowerCase().includes(filters.value.global.toLowerCase()));
    
    totalRecords.value = users.value.length;
    isLoading.value = false;
};

// --- Lógica del Modal ---

const openCreateModal = () => {
    selectedUser.value = null; // Para asegurar que es modo "crear"
    modalRole.value = 'recepcion'; // Rol por defecto para un nuevo empleado que no es doctor
    isModalVisible.value = true;
};

const openEditModal = (user) => {
    selectedUser.value = user; // Pasar el objeto de usuario para el modo "editar"
    modalRole.value = user.role.toLowerCase(); // Establecer el rol para el formulario
    isModalVisible.value = true;
};

const closeModal = () => {
    isModalVisible.value = false;
    selectedUser.value = null; // Limpiar el usuario seleccionado al cerrar
};

const handleSuccess = () => {
    loadUsers(); // Recargar la tabla después de crear/editar
};

// --- Acciones de Fila ---

const confirmDelete = async (id) => {
    if (confirm('¿Está seguro de que desea eliminar este usuario?')) {
        // **Lógica Real:** await authStore.deleteUser(id);
        alert(`Usuario ${id} eliminado (simulación).`);
        loadUsers();
    }
};

const resetPassword = async (id) => {
    if (confirm('¿Está seguro de que desea resetear la contraseña de este usuario?')) {
        // **Lógica Real:** await authStore.resetPassword(id);
        alert(`Contraseña de Usuario ${id} reseteada (simulación).`);
    }
};

// --- Utilidades ---
const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '-';
    // Formatea de YYYY-MM-DD HH:MM:SS a DD/MM/YYYY HH:MM
    const date = new Date(dateTimeString);
    return date.toLocaleString('es-CL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).replace(',', '');
};

// --- Inicialización ---
onMounted(loadUsers);
</script>

<style scoped>
.user-list-container { padding: 1.5rem; }
.page-title { margin-bottom: 1.5rem; font-size: 1.8rem; }

/* Barra de Herramientas (Filtros y Botones) */
.toolbar-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    padding-bottom: 15px;
    border-bottom: 1px solid #eee;
}
.search-group {
    display: flex;
    gap: 8px;
}
.search-input {
    width: 300px;
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
}
.add-button {
    background-color: #6a5bcd; /* Morado */
    color: white; 
    border: none;
    font-weight: bold;
}
.p-button-info { background-color: #00bcd4; border-color: #00bcd4; }

/* Estilos de la tabla */
.user-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}
.user-table th, .user-table td {
    padding: 12px 8px;
    text-align: left;
    border-bottom: 1px solid #eee;
}
.user-table th { 
    background-color: #f7f9fa; 
    font-weight: 600; 
    color: #444;
}

/* Tags de Rol */
.role-tag {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 700;
    color: white;
}
.administrador { background-color: #f44336; } /* Rojo */
.doctor { background-color: #00bcd4; } /* Cyan */
.recepcion { background-color: #ff9800; } /* Naranja */

/* Tags de Estado */
.status-tag {
    display: inline-block;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 0.8rem;
    font-weight: 600;
}
.activo { background-color: #e8f5e9; color: #4CAF50; } /* Verde claro */
.inactivo { background-color: #fbecec; color: #f44336; } /* Rojo claro */


/* Acciones */
.action-cell i {
    cursor: pointer;
    font-size: 1.1rem;
    margin: 0 8px;
    transition: color 0.2s;
}
.edit-icon:hover { color: #2196F3; }
.delete-icon:hover { color: #f44336; }
.reset-icon:hover { color: #ff9800; }

/* Paginación */
.pagination-controls {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding-top: 15px;
    margin-top: 1rem;
    border-top: 1px solid #eee;
    font-size: 0.9rem;
    color: #666;
}
.text-center { text-align: center; }
.loading-row, .no-data-row {
    font-style: italic;
    color: #999;
    padding: 20px 0 !important;
}
</style>