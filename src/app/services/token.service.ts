import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'user_data';

  constructor() { }

  /**
   * Guarda el token de autenticación
   */
  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Obtiene el token de autenticación
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Guarda el token de refresco
   */
  setRefreshToken(refreshToken: string): void {
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
  }

  /**
   * Obtiene el token de refresco
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Guarda la información del usuario
   */
  setUser(user: any): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /**
   * Obtiene la información del usuario
   */
  getUser(): any {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Verifica si hay un token válido
   */
  hasToken(): boolean {
    const token = this.getToken();
    return token !== null && token.length > 0;
  }

  /**
   * Verifica si el token ha expirado
   */
  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationDate = new Date(payload.exp * 1000);
      return expirationDate < new Date();
    } catch (error) {
      return true;
    }
  }

  /**
   * Limpia todos los datos de autenticación
   */
  clearAuth(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  /**
   * Obtiene el payload del token decodificado
   */
  getTokenPayload(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (error) {
      return null;
    }
  }

  /**
   * Obtiene el rol del usuario desde el token
   */
  getUserRole(): string | null {
    const payload = this.getTokenPayload();
    return payload ? payload.rol : null;
  }

  /**
   * Obtiene el ID del usuario desde el token
   */
  getUserId(): number | null {
    const payload = this.getTokenPayload();
    return payload ? payload.id : null;
  }

  /**
   * Verifica si el usuario tiene un rol específico
   */
  hasRole(role: string): boolean {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  /**
   * Verifica si el usuario es administrador
   */
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  /**
   * Verifica si el usuario es vendedor
   */
  isVendedor(): boolean {
    return this.hasRole('vendedor');
  }

  /**
   * Verifica si el usuario es técnico
   */
  isTecnico(): boolean {
    return this.hasRole('tecnico');
  }

  /**
   * Verifica si el usuario es de ventas
   */
  isVentas(): boolean {
    return this.hasRole('ventas');
  }

  /**
   * Verifica si el usuario es usuario genérico
   */
  isUsuarioGenerico(): boolean {
    return this.hasRole('usuario');
  }

  /**
   * Verifica si el token es válido (existe y no ha expirado)
   */
  isTokenValid(): boolean {
    return this.hasToken() && !this.isTokenExpired();
  }

  /**
   * Elimina el token de autenticación
   */
  removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }
}
