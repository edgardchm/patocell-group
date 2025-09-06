import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonMenuToggle, IonItem, IonIcon, IonLabel, IonItemDivider, IonAvatar, IonButtons, IonButton, MenuController } from '@ionic/angular/standalone';
import { AsyncPipe, TitleCasePipe, CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../assets/marcas/services/auth.service';
import { IconLoaderService } from '../assets/marcas/services/icon-loader.service';
import { AppBlockingService } from './services/app-blocking.service';
import { FooterMenuComponent } from './components/footer-menu/footer-menu.component';
import { AppBlockedComponent } from './components/app-blocked/app-blocked.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonMenuToggle, IonItem, IonIcon, IonLabel, IonItemDivider, IonAvatar, IonButtons, IonButton, AsyncPipe, TitleCasePipe, CommonModule, RouterLink, RouterLinkActive, FooterMenuComponent, AppBlockedComponent],
})
export class AppComponent implements OnInit {
  // Propiedad para controlar el estado del sub-menú
  isInventorySubmenuOpen = false;

  constructor(
    public authService: AuthService, 
    private menuController: MenuController,
    private router: Router,
    private iconLoaderService: IconLoaderService,
    public appBlockingService: AppBlockingService
  ) {}

  async ngOnInit() {
    // Cargar iconos de forma robusta
    try {
      await this.iconLoaderService.waitForIcons();
      console.log('Iconos cargados correctamente');
      
      // Diagnosticar iconos
      this.iconLoaderService.diagnoseIcons();
    } catch (error) {
      console.error('Error al cargar iconos:', error);
    }
    
    // Forzar refresco de iconos después de un tiempo
    setTimeout(() => {
      this.iconLoaderService.forceRefreshIcons();
    }, 500);
    
    // Refrescar iconos nuevamente después de 2 segundos
    setTimeout(() => {
      this.iconLoaderService.forceRefreshIcons();
    }, 2000);
  }

  closeMenu() {
    this.menuController.close();
  }

  // Método para alternar el estado del sub-menú de inventario
  toggleInventorySubmenu() {
    this.isInventorySubmenuOpen = !this.isInventorySubmenuOpen;
  }
}
