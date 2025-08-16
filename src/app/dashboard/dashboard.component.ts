import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol } from '@ionic/angular/standalone';
import { DecimalPipe, CommonModule } from '@angular/common';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { HeaderComponent } from '../components/header/header.component';
import { VentasService } from '../services/ventas.service';
import { ProductosService } from '../services/productos.service';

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
    productosStock: 0
  };

  currentUser$ = this.authService.currentUser$;
  loading = false;
  loadingProductos = false;

  constructor(
    public authService: AuthService,
    private ventasService: VentasService,
    private productosService: ProductosService
  ) {}

  ngOnInit() {
    this.cargarVentasDelDia();
    this.cargarTotalProductos();
  }

  /**
   * Hook de Ionic que se ejecuta cada vez que la vista está a punto de entrar
   * Esto asegura que los datos se recarguen cada vez que se regrese al dashboard
   */
  ionViewWillEnter() {
    this.cargarVentasDelDia();
    this.cargarTotalProductos();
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
   * Carga el total de productos en stock desde el backend
   */
  cargarTotalProductos() {
    this.loadingProductos = true;
    
    this.productosService.obtenerTotalProductos().subscribe({
      next: (total) => {
        this.stats.productosStock = total;
        this.loadingProductos = false;
      },
      error: (error) => {
        console.error('Error al cargar total de productos:', error);
        this.stats.productosStock = 0;
        this.loadingProductos = false;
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
