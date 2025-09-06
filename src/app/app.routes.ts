import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { VentasGuard } from './guards/ventas.guard';
import { TecnicoGuard } from './guards/tecnico.guard';
import { NoAuthGuard } from './guards/no-auth.guard';

export const routes: Routes = [
  // Rutas de autenticación
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then((m) => m.LoginComponent),
    canActivate: [NoAuthGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register.component').then((m) => m.RegisterComponent),
    canActivate: [NoAuthGuard],
  },
  {
    path: 'change-password',
    loadComponent: () => import('./auth/change-password/change-password.component').then((m) => m.ChangePasswordComponent),
    canActivate: [NoAuthGuard],
  },
  
  // Dashboard
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.component').then((m) => m.DashboardComponent),
    canActivate: [AuthGuard],
  },
  
  // Clientes (solo admin y user, no ventas)
  {
    path: 'clientes',
    loadComponent: () => import('./clientes/cliente-list/cliente-list.component').then((m) => m.ClienteListComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  {
    path: 'clientes/nuevo',
    loadComponent: () => import('./clientes/cliente-form/cliente-form.component').then((m) => m.ClienteFormComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  {
    path: 'clientes/editar/:id',
    loadComponent: () => import('./clientes/cliente-form/cliente-form.component').then((m) => m.ClienteFormComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  
  // Órdenes de Servicio (admin, user y tecnico, no ventas)
  {
    path: 'ordenes-servicio',
    loadComponent: () => import('./ordenes-servicio/ordenes-servicio-list/ordenes-servicio-list.component').then((m) => m.OrdenesServicioListComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'ordenes-servicio/nueva',
    loadComponent: () => import('./ordenes-servicio/orden-servicio-form/orden-servicio-form.component').then((m) => m.OrdenServicioFormComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  {
    path: 'ordenes-servicio/editar/:id',
    loadComponent: () => import('./ordenes-servicio/orden-servicio-form/orden-servicio-form.component').then((m) => m.OrdenServicioFormComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  {
    path: 'ordenes-servicio/:id',
    loadComponent: () => import('./ordenes-servicio/orden-servicio-detail/orden-servicio-detail.component').then((m) => m.OrdenServicioDetailComponent),
    canActivate: [AuthGuard],
  },
  
  // Equipos (admin, user y tecnico, no ventas)
  {
    path: 'equipos',
    loadComponent: () => import('./equipos/equipo-list/equipo-list.component').then((m) => m.EquipoListComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'equipos/nuevo',
    loadComponent: () => import('./equipos/equipo-form/equipo-form.component').then((m) => m.EquipoFormComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'equipos/editar/:id',
    loadComponent: () => import('./equipos/equipo-form/equipo-form.component').then((m) => m.EquipoFormComponent),
    canActivate: [AuthGuard],
  },
  
  // Inventario (solo admin)
  {
    path: 'inventario',
    loadComponent: () => import('./inventario/inventario-list/inventario-list.component').then((m) => m.InventarioListComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  

  
  // Gestión de Inventario de Repuestos (solo admin)
  {
    path: 'gestionar-inventario-repuestos',
    loadComponent: () => import('./gestionar-inventario-repuestos/gestionar-inventario-repuestos.component').then((m) => m.GestionarInventarioRepuestosComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  
  // Gestión de Productos (solo admin)
  {
    path: 'gestionar-productos',
    loadComponent: () => import('./gestionar-productos/gestionar-productos.component').then((m) => m.GestionarProductosComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  
  // Ingreso de Repuestos (solo admin)
  {
    path: 'ingreso-repuestos',
    loadComponent: () => import('./ingreso-repuestos/ingreso-repuestos.component').then((m) => m.IngresoRepuestosComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  
  // Ventas (admin, user y ventas, no tecnico)
  {
    path: 'ventas/nueva',
    loadComponent: () => import('./ventas/venta-nueva/venta-nueva.component').then((m) => m.VentaNuevaComponent),
    canActivate: [AuthGuard],
  },
  {
    path: 'ventas/historial',
    loadComponent: () => import('./ventas/venta-historial/venta-historial.component').then((m) => m.VentaHistorialComponent),
    canActivate: [AuthGuard],
  },
  
  // Boletas (admin, user y ventas, no tecnico)
  {
    path: 'boletas/preview',
    loadComponent: () => import('./boletas/boleta-preview/boleta-preview.component').then((m) => m.BoletaPreviewComponent),
    canActivate: [AuthGuard],
  },
  
  // Reportes (admin, user y ventas, no tecnico)
  {
    path: 'reportes/ventas',
    loadComponent: () => import('./reportes/reporte-ventas/reporte-ventas.component').then((m) => m.ReporteVentasComponent),
    canActivate: [AuthGuard],
  },
  
  // Usuarios (solo admin)
  {
    path: 'usuarios',
    loadComponent: () => import('./usuarios/usuario-admin/usuario-admin.component').then((m) => m.UsuarioAdminComponent),
    canActivate: [AuthGuard, AdminGuard],
  },
  
  // Acceso secreto del creador (sin autenticación requerida)
  {
    path: 'creator-access',
    loadComponent: () => import('./pages/creator-access-page/creator-access-page.component').then((m) => m.CreatorAccessPageComponent),
  },
  
  // Ruta por defecto
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    canActivate: [AuthGuard],
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
