import { Component } from '@angular/core';
import { IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../../assets/marcas/services/auth.service';

@Component({
  selector: 'app-footer-menu',
  templateUrl: './footer-menu.component.html',
  styleUrls: ['./footer-menu.component.scss'],
  standalone: true,
  imports: [IonTabBar, IonTabButton, IonIcon, IonLabel, RouterLink, RouterLinkActive, NgIf],
})
export class FooterMenuComponent {
  constructor(
    public router: Router,
    public authService: AuthService
  ) {}

  isActive(route: string): boolean {
    return this.router.url.includes(route);
  }

  // Verificar si el usuario está autenticado
  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  // Verificar si el usuario puede acceder a repuestos/inventario
  canAccessRepuestos(): boolean {
    return this.authService.canAccessInventory();
  }

  // Verificar si el usuario puede acceder a reportes
  canAccessReportes(): boolean {
    return this.authService.canViewReports();
  }

  // Verificar si el usuario puede acceder a ventas
  canAccessVentas(): boolean {
    return this.authService.canAccessVentas();
  }

  // Verificar si es rol de ventas
  isVentasRole(): boolean {
    return this.authService.isVentas();
  }

  // Verificar si es rol técnico
  isTecnicoRole(): boolean {
    return this.authService.isTecnico();
  }
} 