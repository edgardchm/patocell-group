// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,

  URLs: {
    LOGIN: 'https://backend-login-production-8683.up.railway.app',
    REPUESTOS: 'https://backend-login-production-8683.up.railway.app/repuestos',
    MARCAS_POR_TIPO: 'https://backend-login-production-8683.up.railway.app/marcas-por-tipo',
    REPUESTOS_POR_MARCA_TIPO: 'https://backend-login-production-8683.up.railway.app/repuestos',
    VENTAS: 'https://backend-login-production-8683.up.railway.app/ventas',
    PRODUCTOS: 'https://backend-login-production-8683.up.railway.app/productos',
    USUARIOS: 'https://backend-login-production-8683.up.railway.app/usuarios'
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
