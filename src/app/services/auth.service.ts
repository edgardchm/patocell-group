import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { HttpService } from './http.service';
import { TokenService } from './token.service';
import { ApiService } from './api.service';
import { buildApiUrl, API_CONFIG } from '../config/api.config';

export interface User {
  id: number;
  email: string;
  nombre: string;
  rol: string;
}

export interface LoginResponse {
  id: number;
  email: string;
  nombre: string;
  rol: string;
  token: string; // Agregamos el token JWT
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

  login(email: string, password: string): Observable<boolean> {
    const loginData = {
      email: email,
      password: password
    };

    return this.apiService.post<LoginResponse>(API_CONFIG.AUTH.LOGIN, loginData)
      .pipe(
        map(response => {
          if (response && response.id && response.token) {
            // Crear objeto usuario con la respuesta del backend
            const user: User = {
              id: response.id,
              email: response.email,
              nombre: response.nombre,
              rol: response.rol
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

  isAuthenticated(): boolean {
    const user = this.currentUserSubject.value;
    const hasUser = user !== null;
    const hasLocalStorage = localStorage.getItem('currentUser') !== null;
    const isTokenValid = this.tokenService.isTokenValid();
    
    console.log('Auth check:', { user, hasUser, hasLocalStorage, isTokenValid });
    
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
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('currentUser');
        this.tokenService.removeToken();
      }
    }
    
    // Si no hay token válido, limpiar todo
    if (!isTokenValid) {
      this.logout();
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
