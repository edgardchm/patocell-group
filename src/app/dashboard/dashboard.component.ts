import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol } from '@ionic/angular/standalone';
import { DecimalPipe, CommonModule } from '@angular/common';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { HeaderComponent } from '../components/header/header.component';
import { VentasService } from '../services/ventas.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol, DecimalPipe, CommonModule, HeaderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DashboardComponent implements OnInit {
  stats = {
    ventasHoy: 0,
    clientesActivos: 45,
    equiposEnReparacion: 12,
    productosStock: 89
  };

  currentUser$ = this.authService.currentUser$;
  loading = false;

  constructor(
    public authService: AuthService,
    private ventasService: VentasService
  ) {}

  ngOnInit() {
    this.cargarVentasDelDia();
  }

  /**
   * Carga las ventas del día desde el backend
   */
  cargarVentasDelDia() {
    this.loading = true;
    
    this.ventasService.obtenerTotalVentasHoy().subscribe({
      next: (total) => {
        this.stats.ventasHoy = total;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar ventas del día:', error);
        this.stats.ventasHoy = 0;
        this.loading = false;
      }
    });
  }

  /**
   * Formatea un número usando puntos como separadores de miles (formato chileno)
   */
  formatearNumero(numero: number): string {
    return numero.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
}
