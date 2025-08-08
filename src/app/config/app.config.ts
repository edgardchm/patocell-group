export const APP_CONFIG = {
  // Configuración de la aplicación
  APP_NAME: 'Patocell Group',
  APP_VERSION: '1.0.0',
  
  // Configuración de desarrollo
  DEVELOPMENT: {
    API_TIMEOUT: 60000, // 60 segundos
    RETRY_ATTEMPTS: 3,
    DEBUG_MODE: true,
  },
  
  // Configuración de producción
  PRODUCTION: {
    API_TIMEOUT: 30000, // 30 segundos
    RETRY_ATTEMPTS: 2,
    DEBUG_MODE: false,
  },
  
  // Configuración de autenticación
  AUTH: {
    TOKEN_EXPIRY_WARNING: 5 * 60 * 1000, // 5 minutos antes de expirar
    SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutos
    REFRESH_TOKEN_INTERVAL: 10 * 60 * 1000, // 10 minutos
  },
  
  // Configuración de UI
  UI: {
    LOADING_TIMEOUT: 10000, // 10 segundos
    TOAST_DURATION: 3000, // 3 segundos
    ANIMATION_DURATION: 300, // 300ms
  },
  
  // Configuración de errores
  ERRORS: {
    NETWORK_TIMEOUT: 'Tiempo de espera agotado. Verifica tu conexión.',
    SERVER_ERROR: 'Error del servidor. Intenta más tarde.',
    AUTH_ERROR: 'Error de autenticación. Inicia sesión nuevamente.',
    UNKNOWN_ERROR: 'Ha ocurrido un error inesperado.',
  }
};

// Función para obtener configuración según el entorno
export function getConfig() {
  // En Angular, podemos detectar el entorno de otras maneras
  const isProduction = window.location.hostname !== 'localhost';
  
  return isProduction
    ? { ...APP_CONFIG, ...APP_CONFIG.PRODUCTION }
    : { ...APP_CONFIG, ...APP_CONFIG.DEVELOPMENT };
} 