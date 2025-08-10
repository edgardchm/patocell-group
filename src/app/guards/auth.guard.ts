import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { TokenService } from '../../assets/marcas/services/token.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private tokenService: TokenService,
    private router: Router
  ) {}

  canActivate(): boolean {
    // Verificar si hay token válido y usuario autenticado
    const isTokenValid = this.tokenService.isTokenValid();
    const isAuthenticated = this.authService.isAuthenticated();
    
    if (isTokenValid && isAuthenticated) {
      return true;
    } else {
      // Limpiar datos de autenticación si no hay token válido
      this.authService.clearAuth();
      
      // Solo navegar si no estamos ya en la página de login
      if (this.router.url !== '/login') {
        this.router.navigate(['/login']);
      }
      return false;
    }
  }
} 