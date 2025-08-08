export const API_CONFIG = {
  // URLs base
  BASE_URL: 'https://backend-login-production-8683.up.railway.app',
  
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
  
  // Headers por defecto
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
};

// Función para construir URLs completas
export function buildApiUrl(endpoint: string): string {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
}

// Función para obtener headers con token
export function getAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = { ...API_CONFIG.DEFAULT_HEADERS };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
} 