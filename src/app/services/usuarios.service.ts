import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { environment } from '../../environments/environment';

export interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  password?: string;
  rol: 'admin' | 'vendedor' | 'tecnico' | 'ventas' | 'usuario';
  createdAt?: string;
  updatedAt?: string;
}

export interface UsuarioCreate {
  nombre: string;
  email: string;
  password: string;
  rol: 'admin' | 'vendedor' | 'tecnico' | 'ventas' | 'usuario';
}

export interface UsuarioUpdate {
  rol?: 'admin' | 'vendedor' | 'tecnico' | 'ventas' | 'usuario';
  nombre?: string;
  email?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  constructor(private apiService: ApiService) { }

  /**
   * Obtiene todos los usuarios
   */
  getUsuarios(): Observable<Usuario[]> {
    return this.apiService.get<Usuario[]>('/usuarios');
  }

  /**
   * Crea un nuevo usuario
   */
  createUsuario(usuario: UsuarioCreate): Observable<Usuario> {
    return this.apiService.post<Usuario>('/usuarios', usuario);
  }

  /**
   * Actualiza el rol de un usuario
   */
  updateUsuarioRol(id: number, rol: 'admin' | 'vendedor' | 'tecnico' | 'ventas' | 'usuario'): Observable<Usuario> {
    return this.apiService.put<Usuario>(`/usuarios/${id}`, { rol });
  }

  /**
   * Actualiza un usuario completo
   */
  updateUsuario(id: number, usuario: UsuarioUpdate): Observable<Usuario> {
    return this.apiService.put<Usuario>(`/usuarios/${id}`, usuario);
  }

  /**
   * Elimina un usuario
   */
  deleteUsuario(id: number): Observable<any> {
    return this.apiService.delete<any>(`/usuarios/${id}`);
  }

  /**
   * Obtiene los roles disponibles
   */
  getRoles(): string[] {
    return ['admin', 'vendedor', 'tecnico', 'ventas', 'usuario'];
  }

  /**
   * Obtiene el color del rol para la UI
   */
  getRolColor(rol: string): string {
    switch (rol) {
      case 'admin':
        return 'danger';
      case 'vendedor':
        return 'primary';
      case 'tecnico':
        return 'success';
      case 'ventas':
        return 'warning';
      case 'usuario':
        return 'medium';
      default:
        return 'medium';
    }
  }

  /**
   * Obtiene el icono del rol para la UI
   */
  getRolIcon(rol: string): string {
    switch (rol) {
      case 'admin':
        return 'shield-checkmark';
      case 'vendedor':
        return 'person';
      case 'tecnico':
        return 'construct';
      case 'ventas':
        return 'cart';
      case 'usuario':
        return 'person-circle';
      default:
        return 'help-circle';
    }
  }
}
