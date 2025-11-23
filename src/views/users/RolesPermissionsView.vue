<template>
  <div class="roles-permissions-container">
    <h1 class="page-title">Gestión de Roles y Permisos</h1>

    <div class="grid">
      <!-- LISTA DE ROLES -->
      <div class="col col-4">
        <div class="card role-list-card">
          <h2>Roles del Sistema</h2>
          <ul class="role-list">
            <li
              v-for="role in roles"
              :key="role.id"
              :class="{ 'selected-role': selectedRole && selectedRole.id === role.id }"
              @click="selectRole(role)"
            >
              <span>{{ role.name }} ({{ role.users_count ?? 0 }} usuarios)</span>
              <span class="edit-icon">✏️</span>
            </li>
          </ul>

          <div class="text-center">
            <button class="btn btn-success" @click="openNewRoleDialog">
              ➕ Añadir Nuevo Rol
            </button>
          </div>
        </div>
      </div>

      <!-- TARJETA DE PERMISOS -->
      <div class="col col-8">
        <div class="card permissions-card">
          <div v-if="selectedRole" class="permissions-content">
            <h2 class="editing-title">Editando: {{ selectedRole.name }}</h2>
            <p class="role-admin-label">{{ selectedRole.description || 'Sin descripción registrada.' }}</p>

            <div v-for="(perms, moduleName) in permissionsMatrix" :key="moduleName" class="permission-module">
              <h3>{{ moduleName }}</h3>
              <div class="permission-grid">
                <div v-for="perm in perms" :key="perm.key" class="permission-item">
                  <input
                    type="checkbox"
                    :id="perm.key"
                    v-model="selectedRole.assigned_permissions"
                    :value="perm.key"
                    :disabled="isRoleAdministrator"
                  />
                  <label :for="perm.key">{{ perm.label }}</label>
                </div>
              </div>
            </div>

            <div class="text-right">
              <button
                class="btn btn-primary"
                @click="savePermissions"
                :disabled="isSaving || isRoleAdministrator"
              >
                {{ isSaving ? 'Guardando...' : 'Guardar Permisos' }}
              </button>
            </div>
          </div>

          <div v-else class="empty-state">
            Seleccione un rol de la lista para gestionar sus permisos.
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL CREAR NUEVO ROL -->
    <div v-if="showNewRoleDialog" class="modal-overlay" @click.self="showNewRoleDialog = false">
      <div class="modal">
        <h3>Añadir Nuevo Rol</h3>
        <input v-model="newRole.name" placeholder="Nombre del rol" class="modal-input" />
        <textarea v-model="newRole.description" placeholder="Descripción del rol (opcional)" class="modal-input"></textarea>

        <div class="permission-checkboxes">
          <h4>Permisos asignables:</h4>
          <div v-for="(perms, moduleName) in permissionsMatrix" :key="moduleName" class="permission-module-modal">
            <strong>{{ moduleName }}</strong>
            <div class="permission-grid">
              <div v-for="perm in perms" :key="perm.key" class="permission-item">
                <input
                  type="checkbox"
                  :id="'new-' + perm.key"
                  v-model="newRole.assigned_permissions"
                  :value="perm.key"
                />
                <label :for="'new-' + perm.key">{{ perm.label }}</label>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn btn-success" @click="createRole">Guardar</button>
          <button class="btn btn-danger" @click="showNewRoleDialog = false">Cancelar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL || '/api'

const roles = ref([])
const selectedRole = ref(null)
const isSaving = ref(false)
const showNewRoleDialog = ref(false)
const newRole = reactive({ name: '', description: '', assigned_permissions: [] })

const permissionsMatrix = {
  'ROLES Y USUARIOS': [
    { key: 'ver usuarios', label: 'Ver Usuarios' },
    { key: 'crear usuarios', label: 'Crear Usuarios' },
    { key: 'editar usuarios', label: 'Editar Usuarios' },
    { key: 'eliminar usuarios', label: 'Eliminar Usuarios' },
    { key: 'ver roles', label: 'Ver Roles' },
    { key: 'crear roles', label: 'Crear Roles' },
    { key: 'editar roles', label: 'Editar Roles' },
    { key: 'eliminar roles', label: 'Eliminar Roles' },
  ],
  'CITAS': [
    { key: 'ver citas', label: 'Ver Citas' },
    { key: 'crear citas', label: 'Crear/Editar/Eliminar Citas' },
  ],
  'PACIENTES': [
    { key: 'ver pacientes', label: 'Ver Pacientes' },
    { key: 'crear pacientes', label: 'Crear/Editar/Eliminar Pacientes' },
  ],
  'DOCTORES': [
    { key: 'ver doctores', label: 'Ver Doctores' },
    { key: 'crear doctores', label: 'Crear/Editar/Eliminar Doctores' },
  ],
  'PAGOS': [
    { key: 'ver pagos', label: 'Ver Pagos' },
    { key: 'registrar pagos', label: 'Registrar/Eliminar Pagos' },
  ]
}

const isRoleAdministrator = computed(() => selectedRole.value && selectedRole.value.name.toLowerCase() === 'admin')

const selectRole = (role) => {
  selectedRole.value = reactive(JSON.parse(JSON.stringify(role)))
}

const savePermissions = async () => {
  if (!selectedRole.value?.id) return
  if (isRoleAdministrator.value) return alert('No se pueden modificar los permisos del rol admin.')

  isSaving.value = true
  try {
    await axios.put(`${API_BASE_URL}/roles/${selectedRole.value.id}/permissions`, {
      permissions: selectedRole.value.assigned_permissions
    })
    alert('Permisos guardados con éxito')
    await fetchRoles()
  } catch (err) {
    alert('Error al guardar permisos: ' + (err.response?.data?.message || err.message))
  } finally { isSaving.value = false }
}

const openNewRoleDialog = () => {
  newRole.name = ''
  newRole.description = ''
  newRole.assigned_permissions = []
  showNewRoleDialog.value = true
}

const createRole = async () => {
  if (!newRole.name.trim()) return alert('Debe ingresar un nombre para el rol.')

  try {
    const { data } = await axios.post(`${API_BASE_URL}/roles`, {
      name: newRole.name,
      description: newRole.description,
      permissions: newRole.assigned_permissions
    })
    roles.value.push(data)
    showNewRoleDialog.value = false
    selectRole(data)
    newRole.name = ''
    newRole.description = ''
    newRole.assigned_permissions = []
    alert(`Rol "${data.name}" creado con éxito.`)
  } catch (err) {
    let msg = 'Error al crear rol: '
    if (err.response?.data?.message) msg += err.response.data.message
    alert(msg)
  }
}

const fetchRoles = async () => {
  try {
    const { data } = await axios.get(`${API_BASE_URL}/roles`)
    roles.value = data.roles || []
    if (roles.value.length > 0) selectRole(roles.value[0])
  } catch (err) {
    alert('Error al cargar roles')
  }
}

onMounted(() => { fetchRoles() })
</script>

<style scoped>
.roles-permissions-container { padding: 20px; font-family: 'Segoe UI', sans-serif; background: #f5f6f8; }
.page-title { margin-bottom: 20px; font-size: 24px; color: #3b3a72; font-weight: 600; }

.grid { display: flex; gap: 20px; }
.col-4 { flex: 0 0 330px; }
.col-8 { flex: 1; }

.card { background: #fff; padding: 20px 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.card h2 { font-size: 18px; font-weight: 600; margin-bottom: 15px; }

.role-list { list-style: none; padding: 0; margin: 10px 0 20px; }
.role-list li { display: flex; justify-content: space-between; align-items: center; padding: 10px 15px; margin-bottom: 8px; background: #eef2ff; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
.role-list li:hover { background: #dee5f4; }
.selected-role { background: #4a3ec4; color: #fff; font-weight: bold; }
.selected-role .edit-icon { color: #fff; }
.edit-icon { font-size: 14px; color: #fff; }

.permissions-card { display: flex; flex-direction: column; justify-content: space-between; min-height: 400px; max-height: 600px; }

.editing-title { font-size: 20px; font-weight: 500; color: #333; margin-bottom: 5px; }
.role-admin-label { margin-bottom: 25px; font-size: 14px; color: #888; border-bottom: 1px solid #eee; padding-bottom: 10px; }

.permission-module { margin-bottom: 12px; padding: 0; border-bottom: 1px solid #f0f0f0; }
.permission-module h3 { margin-bottom: 8px; font-size: 16px; color: #3b3a72; font-weight: bold; text-transform: uppercase; }

.permission-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 40px; padding-left: 5px; }
.permission-item { display: flex; align-items: center; gap: 8px; }
.permission-item input[type="checkbox"] { transform: scale(1.1); accent-color: #4a3ec4; }
.permission-item label { font-size: 14px; }

.btn { padding: 10px 18px; border-radius: 4px; border: none; cursor: pointer; font-size: 14px; font-weight: bold; transition: background-color 0.2s; }
.btn-success { background: #00a859; color: #fff; }
.btn-success:hover { background: #008f4c; }
.btn-primary { background: #4a3ec4; color: #fff; box-shadow: 0 2px 4px rgba(74,62,196,0.3); }
.btn-primary:hover { background: #3b3a72; }
.btn-danger { background: #e74c3c; color: #fff; }
.btn-danger:hover { background: #c0392b; }

.text-center { text-align: center; }
.text-right { text-align: right; margin-top: auto; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 999; }
.modal { background: #fff; padding: 30px; border-radius: 10px; width: 650px; max-height: 90vh; overflow-y: auto; max-width: 95%; box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
.modal h3 { margin-bottom: 20px; color: #3b3a72; font-size: 22px; }
.modal-input { width: 100%; padding: 10px; margin-bottom: 15px; border-radius: 6px; border: 1px solid #ddd; box-sizing: border-box; }
textarea.modal-input { resize: vertical; }

.permission-checkboxes h4 { margin: 15px 0 10px; color: #3b3a72; font-size: 16px; font-weight: bold; }
.permission-module-modal { margin-bottom: 10px; padding: 8px 0; }
.permission-module-modal strong { display: block; margin-bottom: 5px; color: #444; }

.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 30px; }
.empty-state { padding: 40px 20px; color: #aaa; font-style: italic; text-align: center; }
</style>
