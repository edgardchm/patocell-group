import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { HttpService } from './http.service';
import { TokenService } from './token.service';
import { ApiService } from './api.service';
import { API_CONFIG } from '../../../app/config/api.config';

export interface User {
  id: number;
  email: string;
  nombre: string;
  rol: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    email: string;
    nombre: string;
    rol: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private router: Router,
    private httpService: HttpService,
    private tokenService: TokenService,
    private apiService: ApiService
  ) {
    // Verificar si hay un usuario guardado en localStorage y token válido
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser && this.tokenService.isTokenValid()) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    } else if (!this.tokenService.isTokenValid()) {
      // Si no hay token válido, limpiar todo
      this.logout();
    }
  }

  /**
   * Método de prueba para verificar la conectividad con el backend
   */
  testBackendConnection(): Observable<any> {
    return this.apiService.get<any>('/health');
  }

  /**
   * Método de prueba usando fetch directamente
   */
  testLoginWithFetch(email: string, password: string): Promise<any> {
    const url = `https://backend-login-production-8683.up.railway.app/login`;
    const data = {
      email: email.trim().toLowerCase(),
      password: password
    };

    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(data)
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
  }

  login(email: string, password: string): Observable<boolean> {
    const loginData = {
      email: email.trim().toLowerCase(),
      password: password
    };

    return this.apiService.post<LoginResponse>(API_CONFIG.AUTH.LOGIN, loginData)
      .pipe(
        map(response => {
          if (response && response.token && response.user) {
            // Crear objeto usuario con la respuesta del backend
            const user: User = {
              id: response.user.id,
              email: response.user.email,
              nombre: response.user.nombre,
              rol: response.user.rol
            };
            
            // Guardar información del usuario y el token JWT
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.tokenService.setToken(response.token);
            this.currentUserSubject.next(user);
            return true;
          } else {
            return false;
          }
        }),
        catchError(error => {
          console.error('Error en login:', error);
          return of(false);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.tokenService.removeToken();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  /**
   * Limpia la autenticación sin navegar (para evitar bucles)
   */
  clearAuth(): void {
    localStorage.removeItem('currentUser');
    this.tokenService.removeToken();
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    const user = this.currentUserSubject.value;
    const hasUser = user !== null;
    const hasLocalStorage = localStorage.getItem('currentUser') !== null;
    const isTokenValid = this.tokenService.isTokenValid();
    
    // Verificar que haya tanto usuario como token válido
    if (hasUser && isTokenValid) {
      return true;
    }
    
    // Si no hay usuario en el subject pero hay en localStorage y token válido, restaurar
    if (!hasUser && hasLocalStorage && isTokenValid) {
      try {
        const savedUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        if (savedUser) {
          this.currentUserSubject.next(savedUser);
          return true;
        }
      } catch (error) {
        localStorage.removeItem('currentUser');
        this.tokenService.removeToken();
      }
    }
    
    // Si no hay token válido, limpiar todo pero NO llamar a logout() para evitar bucles
    if (!isTokenValid) {
      this.clearAuth();
    }
    
    return false;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getAuthToken(): string | null {
    return this.tokenService.getToken();
  }

  // Métodos para verificar roles
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.rol === 'admin';
  }

  isUser(): boolean {
    const user = this.getCurrentUser();
    return user?.rol === 'user';
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.rol === role;
  }

  canAccessAdminFeatures(): boolean {
    return this.isAdmin();
  }

  canManageUsers(): boolean {
    return this.isAdmin();
  }

  canViewReports(): boolean {
    return this.isAdmin() || this.isUser();
  }

  canManageInventory(): boolean {
    return this.isAdmin();
  }

  canManageSales(): boolean {
    return this.isAdmin() || this.isUser();
  }

  // Método para obtener información de la plataforma
  getPlatformInfo(): string {
    return this.httpService.getPlatformInfo();
  }
}
