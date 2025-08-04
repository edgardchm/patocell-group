import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private isMobile = Capacitor.isNativePlatform();

  constructor(private http: HttpClient) {}

  private getDefaultHeaders(): any {
    return {
      'accept': 'application/json, text/plain, */*',
      'accept-language': 'en,es-US;q=0.9,es-419;q=0.8,es;q=0.7'
    };
  }

  private async makeCapacitorRequest(url: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body?: any, customHeaders?: any): Promise<any> {
    const headers = { ...this.getDefaultHeaders(), ...customHeaders };
    
    const options: any = {
      url: url,
      method: method,
      headers: headers
    };

    if (body) {
      options.data = body;
      if (options.headers) {
        options.headers['content-type'] = 'application/json';
      }
    }

    try {
      // Usar fetch nativo en lugar de Capacitor HTTP para evitar problemas de compatibilidad
      const fetchOptions: RequestInit = {
        method: method,
        headers: options.headers,
        body: body ? JSON.stringify(body) : undefined
      };

      const response = await fetch(url, fetchOptions);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error en petición HTTP:', error);
      throw error;
    }
  }

  get<T>(url: string, headers?: any): Observable<T> {
    if (this.isMobile) {
      return from(this.makeCapacitorRequest(url, 'GET', undefined, headers));
    } else {
      const httpHeaders = new HttpHeaders({ ...this.getDefaultHeaders(), ...headers });
      return this.http.get<T>(url, { headers: httpHeaders });
    }
  }

  post<T>(url: string, body: any, headers?: any): Observable<T> {
    if (this.isMobile) {
      return from(this.makeCapacitorRequest(url, 'POST', body, headers));
    } else {
      const httpHeaders = new HttpHeaders({ 
        ...this.getDefaultHeaders(), 
        'content-type': 'application/json',
        ...headers 
      });
      return this.http.post<T>(url, body, { headers: httpHeaders });
    }
  }

  put<T>(url: string, body: any, headers?: any): Observable<T> {
    if (this.isMobile) {
      return from(this.makeCapacitorRequest(url, 'PUT', body, headers));
    } else {
      const httpHeaders = new HttpHeaders({ 
        ...this.getDefaultHeaders(), 
        'content-type': 'application/json',
        ...headers 
      });
      return this.http.put<T>(url, body, { headers: httpHeaders });
    }
  }

  delete<T>(url: string, headers?: any): Observable<T> {
    if (this.isMobile) {
      return from(this.makeCapacitorRequest(url, 'DELETE', undefined, headers));
    } else {
      const httpHeaders = new HttpHeaders({ ...this.getDefaultHeaders(), ...headers });
      return this.http.delete<T>(url, { headers: httpHeaders });
    }
  }

  // Método para verificar si estamos en móvil
  isNativePlatform(): boolean {
    return this.isMobile;
  }

  // Método para obtener información de la plataforma
  getPlatformInfo(): string {
    return this.isMobile ? 'mobile' : 'web';
  }
} 