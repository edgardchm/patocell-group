import { Component, Input } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonMenuButton } from '@ionic/angular/standalone';
import { AuthService } from '../../../assets/marcas/services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonMenuButton],
})
export class HeaderComponent {
  @Input() title: string = 'Dashboard';
  @Input() showMenu: boolean = true;
  @Input() showLogout: boolean = true;

  constructor(public authService: AuthService) {}

  onLogout() {
    this.authService.logout();
  }
} 