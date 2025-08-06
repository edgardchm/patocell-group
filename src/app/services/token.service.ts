import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  
  constructor() {}

  /**
   * Guarda el token en localStorage
   */
  setToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  /**
   * Obtiene el token del localStorage
   */
  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  /**
   * Elimina el token del localStorage
   */
  removeToken(): void {
    localStorage.removeItem('authToken');
  }

  /**
   * Verifica si el token existe
   */
  hasToken(): boolean {
    return this.getToken() !== null;
  }

  /**
   * Verifica si el token está expirado (si es un JWT válido)
   */
  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) {
      return true;
    }

    try {
      // Decodificar el JWT (solo la parte del payload)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      // Verificar si el token ha expirado
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error al decodificar token:', error);
      return true;
    }
  }

  /**
   * Obtiene la información del usuario desde el token
   */
  getUserFromToken(): any {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error al decodificar token:', error);
      return null;
    }
  }

  /**
   * Verifica si el token es válido (existe y no está expirado)
   */
  isTokenValid(): boolean {
    return this.hasToken() && !this.isTokenExpired();
  }
} 