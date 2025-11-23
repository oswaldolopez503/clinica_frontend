// src/store/rolesStore.js
import { defineStore } from 'pinia';
import apiClient from '../plugins/axios'; // Usamos tu axios configurado con baseURL

export const useRolesStore = defineStore('roles', {
  state: () => ({
    roles: [],
    permissions: [],
    rolePermissions: {},
    loading: false,
  }),

  getters: {
    getRolePermissions: (state) => (roleId) => state.rolePermissions[roleId] || [],
  },

  actions: {
    async fetchRoles() {
      this.loading = true;
      try {
        const res = await apiClient.get('/roles'); // ahora usa apiClient con la baseURL correcta
        this.roles = res.data.roles;
        this.permissions = res.data.available_permissions.map((p, index) => ({
          id: index + 1,
          name: p,
        }));

        this.rolePermissions = {};
        this.roles.forEach((role) => {
          this.rolePermissions[role.id] = role.assigned_permissions;
        });
      } catch (error) {
        console.error('Error cargando roles:', error);
      } finally {
        this.loading = false;
      }
    },

    async createRole(roleData) {
      try {
        const res = await apiClient.post('/roles', roleData);
        this.roles.push(res.data);
        this.rolePermissions[res.data.id] = res.data.assigned_permissions || [];
      } catch (error) {
        console.error('Error creando rol:', error);
      }
    },

    async updateRole(roleId, roleData) {
      try {
        const res = await apiClient.put(`/roles/${roleId}`, roleData);
        const index = this.roles.findIndex(r => r.id === roleId);
        if (index !== -1) this.roles[index] = { ...this.roles[index], ...res.data.role };
      } catch (error) {
        console.error('Error actualizando rol:', error);
      }
    },

    async syncPermissions(roleId) {
      try {
        const permissions = this.rolePermissions[roleId];
        await apiClient.put(`/roles/${roleId}/permissions`, { permissions });
        alert('Permisos sincronizados ✅');
      } catch (error) {
        console.error('Error sincronizando permisos:', error);
      }
    },

    async deleteRole(roleId) {
      try {
        await apiClient.delete(`/roles/${roleId}`);
        this.roles = this.roles.filter(r => r.id !== roleId);
        delete this.rolePermissions[roleId];
      } catch (error) {
        console.error('Error eliminando rol:', error);
      }
    },

    togglePermission(roleId, permissionName) {
      const permissions = this.rolePermissions[roleId] || [];
      const exists = permissions.includes(permissionName);

      if (exists) {
        this.rolePermissions[roleId] = permissions.filter(p => p !== permissionName);
      } else {
        this.rolePermissions[roleId] = [...permissions, permissionName];
      }
    },
  },
});
