import { HttpRequest, HttpHandlerFn, HttpErrorResponse, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { TokenService } from '../../assets/marcas/services/token.service';

export function authInterceptor(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);
  const router = inject(Router);

  // Obtener el token válido
  const token = tokenService.getToken();
  
  // Si hay token válido, agregarlo al header Authorization
  if (token && tokenService.isTokenValid()) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si el error es 401 (Unauthorized), limpiar autenticación y redirigir al login
      if (error.status === 401) {
        // Limpiar datos de autenticación sin llamar a logout() para evitar bucles
        authService.clearAuth();
        
        // Solo navegar si no estamos ya en la página de login
        if (router.url !== '/login') {
          router.navigate(['/login']);
        }
      }
      return throwError(() => error);
    })
  );
} 