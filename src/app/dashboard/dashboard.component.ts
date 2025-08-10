import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol } from '@ionic/angular/standalone';
import { DecimalPipe, CommonModule } from '@angular/common';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { HeaderComponent } from '../components/header/header.component';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol, DecimalPipe, CommonModule, HeaderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DashboardComponent {
  stats = {
    ventasHoy: 125000,
    clientesActivos: 45,
    equiposEnReparacion: 12,
    productosStock: 89
  };

  currentUser$ = this.authService.currentUser$;

  constructor(public authService: AuthService) {}
}
