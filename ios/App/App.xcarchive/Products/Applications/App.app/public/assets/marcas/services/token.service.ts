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
      // Verificar que el token tenga el formato correcto de JWT (3 partes separadas por puntos)
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) {
        return true;
      }

      // Decodificar el JWT (solo la parte del payload)
      const payload = JSON.parse(atob(tokenParts[1]));
      const currentTime = Date.now() / 1000;
      
      // Verificar si el token ha expirado
      return payload.exp < currentTime;
    } catch (error) {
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
      // Verificar que el token tenga el formato correcto de JWT
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) {
        return null;
      }

      const payload = JSON.parse(atob(tokenParts[1]));
      return payload;
    } catch (error) {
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