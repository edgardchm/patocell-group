import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonMenuToggle, IonItem, IonIcon, IonLabel, IonItemDivider, IonAvatar, IonButtons, IonButton, MenuController } from '@ionic/angular/standalone';
import { AsyncPipe, TitleCasePipe } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { IconLoaderService } from './services/icon-loader.service';
import { FooterMenuComponent } from './components/footer-menu/footer-menu.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonMenuToggle, IonItem, IonIcon, IonLabel, IonItemDivider, IonAvatar, IonButtons, IonButton, AsyncPipe, TitleCasePipe, RouterLink, RouterLinkActive, FooterMenuComponent],
})
export class AppComponent implements OnInit {
  constructor(
    public authService: AuthService, 
    private menuController: MenuController,
    private router: Router,
    private iconLoaderService: IconLoaderService
  ) {}

  ngOnInit() {
    // Asegurar que los iconos se carguen correctamente
    setTimeout(() => {
      this.iconLoaderService.forceRefreshIcons();
    }, 500);
  }

  closeMenu() {
    this.menuController.close();
  }
}
