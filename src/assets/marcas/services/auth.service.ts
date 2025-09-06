import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { HttpService } from './http.service';
import { TokenService } from './token.service';
import { ApiService } from './api.service';
import { API_CONFIG, BASE_URL } from '../../../app/config/api.config';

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
    private apiService: ApiService,
    private menuController: MenuController
  ) {
    // Verificar si hay un usuario guardado en localStorage y token válido
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser && this.tokenService.isTokenValid()) {
      try {
        const user = JSON.parse(savedUser);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error al parsear usuario guardado:', error);
        this.clearAuth();
      }
    } else if (!this.tokenService.isTokenValid()) {
      // Si no hay token válido, limpiar todo sin navegar
      this.clearAuth();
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
    const url = `${BASE_URL}/login`;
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
    // Cerrar el menú hamburguesa si está abierto
    this.menuController.close();
    
    localStorage.removeItem('currentUser');
    this.tokenService.removeToken();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  /**
   * Limpia la autenticación sin navegar (para evitar bucles)
   */
  clearAuth(): void {
    // Cerrar el menú hamburguesa si está abierto
    this.menuController.close();
    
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
        console.error('Error al restaurar usuario:', error);
        this.clearAuth();
      }
    }
    
    // Si no hay token válido, limpiar todo pero NO llamar a logout() para evitar bucles
    if (!isTokenValid && hasLocalStorage) {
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

  isVentas(): boolean {
    const user = this.getCurrentUser();
    return user?.rol === 'ventas';
  }

  isTecnico(): boolean {
    const user = this.getCurrentUser();
    return user?.rol === 'tecnico';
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
    return this.isAdmin() || this.isUser() || this.isVentas();
  }

  canManageInventory(): boolean {
    return this.isAdmin();
  }

  canManageSales(): boolean {
    return this.isAdmin() || this.isUser() || this.isVentas();
  }

  canAccessVentasOnly(): boolean {
    return this.isVentas();
  }

  canAccessTecnicoOnly(): boolean {
    return this.isTecnico();
  }

  canAccessInventory(): boolean {
    return this.isAdmin();
  }

  canAccessClientes(): boolean {
    return this.isAdmin() || this.isUser();
  }

  canAccessEquipos(): boolean {
    return this.isAdmin() || this.isUser() || this.isTecnico();
  }

  canAccessOrdenesServicio(): boolean {
    return this.isAdmin() || this.isUser() || this.isTecnico() || this.isVentas();
  }

  canAccessVentas(): boolean {
    return this.isAdmin() || this.isUser() || this.isVentas();
  }

  canCreateOrdenesServicio(): boolean {
    return this.isAdmin() || this.isUser() || this.isVentas();
  }

  canChangeEstadoOrdenesServicio(): boolean {
    return this.isAdmin() || this.isUser() || this.isTecnico() || this.isVentas();
  }

  canViewStock(): boolean {
    return this.isAdmin() || this.isUser() || this.isVentas();
  }

  canDeleteOrdenesServicio(): boolean {
    return this.isAdmin() || this.isUser();
  }

  canContactWhatsApp(): boolean {
    return this.isAdmin() || this.isUser() || this.isVentas();
  }

  // Método para obtener información de la plataforma
  getPlatformInfo(): string {
    return this.httpService.getPlatformInfo();
  }

  // Método para obtener el token (alias para getAuthToken)
  getToken(): string | null {
    return this.getAuthToken();
  }

  // Método para cambiar contraseña
  changePassword(userId: number, nuevaPassword: string, confirmarPassword: string): Promise<any> {
    const url = `${BASE_URL}/usuarios/${userId}/password`;
    const token = this.getToken();

    if (!token) {
      return Promise.reject(new Error('No hay token de autenticación'));
    }

    const data = {
      nueva_password: nuevaPassword,
      confirmar_password: confirmarPassword
    };

    return fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    .then(response => {
      if (!response.ok) {
        return response.json().then(errorData => {
          throw new Error(errorData.message || 'Error al cambiar la contraseña');
        });
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
  }

  // Método para forgot password (no requiere autenticación)
  forgotPassword(email: string, nuevaPassword: string, confirmarPassword: string): Promise<any> {
    const url = `${BASE_URL}/usuarios/forgot-password`;

    const data = {
      email: email,
      nueva_password: nuevaPassword,
      confirmar_password: confirmarPassword
    };

    return fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    .then(response => {
      if (!response.ok) {
        return response.json().then(errorData => {
          throw new Error(errorData.message || 'Error al cambiar la contraseña');
        });
      }
      return response.json();
    })
    .catch(error => {
      throw error;
    });
  }
}
