import { createRouter, createWebHistory } from "vue-router";
import AppLayout from "@/components/layout/AppLayout.vue";

// Vistas de Autenticación y Principales
const LoginView = () => import("@/views/auth/LoginView.vue");
const DashboardView = () => import("@/views/DashboardView.vue");

// Módulo de Doctores (Importaciones)
const DoctorRegisterView = () => import("@/views/doctors/DoctorRegisterView.vue");
const DoctorListView = () => import("@/views/doctors/DoctorListView.vue");

// Módulo de Pacientes (Importaciones)
const PatientRegisterView = () => import("@/views/patients/PatientRegisterView.vue");
const PatientListView = () => import("@/views/patients/PatientListView.vue");

// Módulo de Citas (Importaciones)
const CitasRegisterView = () => import("@/views/appointments/CitasRegisterView.vue");
const CitasListView = () => import("@/views/appointments/CitasListView.vue");
const CalendarioView = () => import("@/views/appointments/CalendarioView.vue");

// 👇 AGREGAR: Módulo de Pagos (Importaciones)
const PaymentDataTable = () => import("@/components/financial/PaymentDataTable.vue");

// === Módulo de Gestión de Sistema ===
const RolesPermissionsView = () => import("@/views/users/RolesPermissionsView.vue");

const routes = [
    {
        path: "/login",
        name: "Login",
        component: LoginView,
    },
    {
        // Ruta Principal que usa el layout (AppLayout)
        path: "/",
        component: AppLayout,
        children: [
            // Redirección por defecto si solo se accede a '/'
            { path: "", redirect: "/dashboard" }, 
            {
                path: "dashboard",
                name: "Dashboard",
                component: DashboardView,
                meta: { requiresAuth: true },
            }, 
            
            // === MÓDULO DE DOCTORES ===
            {
                path: "doctores/listado",
                name: "DoctorList",
                component: DoctorListView,
                meta: { requiresAuth: true, permission: "view doctors" },
            },
            {
                path: "doctores/registrar",
                name: "DoctorRegister",
                component: DoctorRegisterView,
                meta: { requiresAuth: true, permission: "manage doctors" },
            },
            {
                path: "doctores/editar/:id",
                name: "DoctorEdit",
                component: DoctorRegisterView,
                meta: { requiresAuth: true, permission: "manage doctors" },
            }, 
            
            // === MÓDULO DE PACIENTES ===
            {
                path: "pacientes/listado",
                name: "PatientList",
                component: PatientListView,
                meta: { requiresAuth: true, permission: "view patients" },
            },
            {
                path: "pacientes/registrar",
                name: "PatientRegister",
                component: PatientRegisterView,
                meta: { requiresAuth: true, permission: "manage patients" },
            },
            {
                path: "pacientes/editar/:id",
                name: "PatientEdit",
                component: PatientRegisterView,
                meta: { requiresAuth: true, permission: "manage patients" },
            }, 
            
            // === MÓDULO DE CITAS ===
            {
                path: "citas/listado",
                name: "CitasList",
                component: CitasListView,
                meta: { requiresAuth: true, permission: "view appointments" },
            },
            {
                path: "citas/registrar/:id?",
                name: "CitasRegister",
                component: CitasRegisterView,
                meta: { requiresAuth: true, permission: "manage appointments" },
            },
            {
                path: "calendario",
                name: "Calendario",
                component: CalendarioView,
                meta: { requiresAuth: true, permission: "view appointments" },
            }, 
            
            // === MÓDULO DE PAGOS (Añadido) ===
            {
                path: "pagos", 
                name: "PaymentList",
                component: PaymentDataTable,
                // Mantendremos la meta sin el permiso 'view payments' por ahora, según tu solicitud.
                meta: { requiresAuth: true /* , permission: "view payments" */ }, 
            },

            // === MÓDULO DE SISTEMA (Usuarios y Roles) ===
            {
                path: "usuarios-y-roles",
                name: "UsersAndRoles",
                component: RolesPermissionsView,
                meta: { requiresAuth: true }, 
            },
        ],
    }, 
    
    // === RUTA CATCH-ALL (404) ===
    {
        path: "/:pathMatch(.*)*",
        redirect: "/dashboard",
    },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

export default router;