<template>
  <div class="data-table-container">
    <table class="users-table">
      <thead>
        <tr>
          <th>AVATAR</th>
          <th>NOMBRE Y APELLIDO</th>
          <th>ROL</th>
          <th>CORREO</th>
          <th>TELÉFONO</th>
          <th>DOCUMENTO</th>
          <th>OP</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>
            <img
              :src="user.avatar || '/images/default-avatar.png'"
              alt="Avatar"
              class="user-avatar"
            />
          </td>
          <td>{{ user.name }}</td>
          <td>
            <span
              :class="['role-tag', user.role?.toLowerCase().replace(' ', '-') || '']"
            >
              {{ user.role }}
            </span>
          </td>
          <td>{{ user.email }}</td>
          <td>{{ user.phone }}</td>
          <td>
            {{ user.document_number }}
            <small class="text-muted">({{ user.document_type }})</small>
          </td>
          <td class="action-column">
            <i
              @click="$emit('edit-user', user)"
              class="pi pi-pencil action-icon edit-icon"
              title="Editar"
            ></i>
            <i
              @click="$emit('delete-user', user.id)"
              class="pi pi-trash action-icon delete-icon"
              title="Eliminar"
            ></i>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="!users.length" class="empty-message">
      No hay personal registrado que coincida con la búsqueda.
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

defineProps({
  users: {
    type: Array,
    required: false, // ✅ ya no es obligatorio
    default: () => [], // ✅ evita errores si no se pasa
  },
})

defineEmits(['edit-user', 'delete-user'])
</script>

<style scoped>
.users-table {
  width: 100%;
  border-collapse: collapse;
}
.users-table th,
.users-table td {
  border-bottom: 1px solid #e0e0e0;
  padding: 12px 8px;
  text-align: left;
  vertical-align: middle;
}
.users-table th {
  background-color: #f7f9fa;
  font-weight: 600;
  font-size: 0.9rem;
  color: #4a5568;
}

/* Avatar */
.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

/* Columna OP */
.action-column {
  width: 80px;
}
.action-icon {
  margin: 0 5px;
  cursor: pointer;
  font-size: 1rem;
  transition: color 0.2s;
}
.edit-icon:hover {
  color: #2196f3;
}
.delete-icon:hover {
  color: #f44336;
}

/* Rol tags */
.role-tag {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}
.recepcionista {
  background-color: #e3f2fd;
  color: #1e88e5;
}
.doctor,
.medico {
  background-color: #e8f5e9;
  color: #43a047;
}
.contadores {
  background-color: #fff3e0;
  color: #fb8c00;
}
.text-muted {
  color: #999;
  font-size: 0.7rem;
}
.empty-message {
  text-align: center;
  color: #999;
  font-style: italic;
  margin-top: 20px;
}
</style>
