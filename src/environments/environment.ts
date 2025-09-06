// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

// URL base de la API
const BASE_URL = 'https://backend-login-production-8683.up.railway.app';

export const environment = {
  production: false,

  // URL base
  BASE_URL,
  apiUrl: BASE_URL,

  // Endpoints de la API
  API_ENDPOINTS: {
    // Autenticación
    LOGIN: `${BASE_URL}/login`,
    REGISTER: `${BASE_URL}/register`,
    LOGOUT: `${BASE_URL}/logout`,
    CHANGE_PASSWORD: `${BASE_URL}/usuarios`,
    FORGOT_PASSWORD: `${BASE_URL}/usuarios/forgot-password`,
    
    // Datos principales
    REPUESTOS: `${BASE_URL}/repuestos`,
    MARCAS_POR_TIPO: `${BASE_URL}/marcas-por-tipo`,
    REPUESTOS_POR_MARCA_TIPO: `${BASE_URL}/repuestos`,
    VENTAS: `${BASE_URL}/ventas`,
    VENTAS_HISTORIAL: `${BASE_URL}/ventas/historial`,
    PRODUCTOS: `${BASE_URL}/productos`,
    USUARIOS: `${BASE_URL}/usuarios`,
    
    // Órdenes de servicio
    ORDENES_SERVICIO: `${BASE_URL}/ordenes-servicio`,
    MARCAS: `${BASE_URL}/marcas`,
  },

  // Función helper para construir URLs
  buildUrl: (endpoint: string) => {
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${BASE_URL}${normalizedEndpoint}`;
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
