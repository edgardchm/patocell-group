// URL base de la API
export const BASE_URL = 'https://backend-login-production-8683.up.railway.app';

export const API_CONFIG = {
  // URLs base
  BASE_URL,
  
  // Endpoints de autenticación
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
    LOGOUT: '/logout',
    REFRESH_TOKEN: '/refresh-token',
  },
  
  // Endpoints de datos
  DATA: {
    REPUESTOS: '/repuestos',
    MARCAS_POR_TIPO: '/marcas-por-tipo',
    REPUESTOS_POR_MARCA_TIPO: '/repuestos',
    PRODUCTOS_SKU: '/productos',
    CLIENTES: '/clientes',
    EQUIPOS: '/equipos',
    VENTAS: '/ventas',
    USUARIOS: '/usuarios',
  },

  // Endpoints de productos
  PRODUCTOS: {
    LISTA: '/productos',
    OBTENER: (id: number) => `/productos/${id}`,
    CREAR: '/productos',
    ACTUALIZAR: (id: number) => `/productos/${id}`,
    ELIMINAR: (id: number) => `/productos/${id}`,
    ACTUALIZAR_STOCK: (id: number) => `/productos/${id}/stock`,
    BUSCAR: (busqueda: string) => `/productos/buscar/${busqueda}`,
    TOTAL: '/productos/total',
  },

  // Endpoints de órdenes de servicio
  ORDENES_SERVICIO: {
    LISTA: '/ordenes-servicio',
    CREAR: '/ordenes-servicio',
    OBTENER: (id: number) => `/ordenes-servicio/${id}`,
    ACTUALIZAR: (id: number) => `/ordenes-servicio/${id}`,
    CAMBIAR_ESTADO: (id: number) => `/ordenes-servicio/${id}/estado`,
    ELIMINAR: (id: number) => `/ordenes-servicio/${id}`,
  },

  // Endpoints de datos maestros para órdenes
  MAESTROS: {
    MARCAS: '/marcas',
    REPUESTOS: '/repuestos',
    USUARIOS: '/usuarios',
  },
  
  // Headers por defecto
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
};

// Función helper para construir URLs de manera robusta
export function buildApiUrl(endpoint: string): string {
  // Asegurar que el endpoint comience con /
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${BASE_URL}${normalizedEndpoint}`;
}

// Función para obtener headers con token
export function getAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = { ...API_CONFIG.DEFAULT_HEADERS };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
} 