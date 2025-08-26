import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, timeout } from 'rxjs/operators';
import { buildApiUrl, getAuthHeaders, API_CONFIG } from '../config/api.config';
import { TokenService } from './token.service';
import { getConfig } from '../config/app.config';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  
  constructor(
    private http: HttpClient,
    private tokenService: TokenService
  ) {}

  /**
   * Verifica si hay conectividad a internet
   */
  private checkConnectivity(): boolean {
    return navigator.onLine;
  }

  /**
   * Realiza una petición GET
   */
  get<T>(endpoint: string): Observable<T> {
    const url = buildApiUrl(endpoint);
    const headers = getAuthHeaders(this.tokenService.getToken() || undefined);
    const config = getConfig();
    
    // Verificar conectividad antes de hacer la petición
    if (!this.checkConnectivity()) {
      return throwError(() => new Error('Sin conexión a internet'));
    }
    
    return this.http.get<T>(url, { headers })
      .pipe(
        timeout(config.API_TIMEOUT),
        retry(config.RETRY_ATTEMPTS),
        catchError(this.handleError)
      );
  }

  /**
   * Realiza una petición POST
   */
  post<T>(endpoint: string, data: any): Observable<T> {
    const url = buildApiUrl(endpoint);
    const headers = getAuthHeaders(this.tokenService.getToken() || undefined);
    const config = getConfig();
    
    // Verificar conectividad antes de hacer la petición
    if (!this.checkConnectivity()) {
      return throwError(() => new Error('Sin conexión a internet'));
    }
    
    return this.http.post<T>(url, data, { headers })
      .pipe(
        timeout(config.API_TIMEOUT),
        retry(config.RETRY_ATTEMPTS),
        catchError(this.handleError)
      );
  }

  /**
   * Realiza una petición PUT
   */
  put<T>(endpoint: string, data: any): Observable<T> {
    const url = buildApiUrl(endpoint);
    const headers = getAuthHeaders(this.tokenService.getToken() || undefined);
    const config = getConfig();
    
    // Verificar conectividad antes de hacer la petición
    if (!this.checkConnectivity()) {
      return throwError(() => new Error('Sin conexión a internet'));
    }
    
    return this.http.put<T>(url, data, { headers })
      .pipe(
        timeout(config.API_TIMEOUT),
        retry(config.RETRY_ATTEMPTS),
        catchError(this.handleError)
      );
  }

  /**
   * Realiza una petición PATCH
   */
  patch<T>(endpoint: string, data: any): Observable<T> {
    const url = buildApiUrl(endpoint);
    const headers = getAuthHeaders(this.tokenService.getToken() || undefined);
    const config = getConfig();
    
    // Verificar conectividad antes de hacer la petición
    if (!this.checkConnectivity()) {
      return throwError(() => new Error('Sin conexión a internet'));
    }
    
    return this.http.patch<T>(url, data, { headers })
      .pipe(
        timeout(config.API_TIMEOUT),
        retry(config.RETRY_ATTEMPTS),
        catchError(this.handleError)
      );
  }

  /**
   * Realiza una petición DELETE
   */
  delete<T>(endpoint: string): Observable<T> {
    const url = buildApiUrl(endpoint);
    const headers = getAuthHeaders(this.tokenService.getToken() || undefined);
    const config = getConfig();
    
    // Verificar conectividad antes de hacer la petición
    if (!this.checkConnectivity()) {
      return throwError(() => new Error('Sin conexión a internet'));
    }
    
    return this.http.delete<T>(url, { headers })
      .pipe(
        timeout(config.API_TIMEOUT),
        retry(config.RETRY_ATTEMPTS),
        catchError(this.handleError)
      );
  }

  /**
   * Maneja los errores de las peticiones HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    const config = getConfig();
    let errorMessage = config.ERRORS.UNKNOWN_ERROR;
    
    if (error.error instanceof ErrorEvent) {
      // Error del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del servidor
      switch (error.status) {
        case 0:
          errorMessage = config.ERRORS.NETWORK_TIMEOUT;
          break;
        case 400:
          errorMessage = 'Datos incorrectos';
          break;
        case 401:
          errorMessage = config.ERRORS.AUTH_ERROR;
          break;
        case 403:
          errorMessage = 'Acceso denegado';
          break;
        case 404:
          errorMessage = 'Recurso no encontrado';
          break;
        case 408:
          errorMessage = config.ERRORS.NETWORK_TIMEOUT;
          break;
        case 500:
          errorMessage = config.ERRORS.SERVER_ERROR;
          break;
        case 502:
        case 503:
        case 504:
          errorMessage = config.ERRORS.SERVER_ERROR;
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }
    
    // Si es un error de timeout o red, no reintentar
    if (error.status === 0 || error.status === 408) {
      console.warn('Error de red detectado, no se reintentará');
    }
    
    return throwError(() => new Error(errorMessage));
  }
} 