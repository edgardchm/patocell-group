import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol } from '@ionic/angular/standalone';
import { DecimalPipe, CommonModule } from '@angular/common';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { HeaderComponent } from '../components/header/header.component';
import { VentasService } from '../services/ventas.service';
import { ProductosService } from '../services/productos.service';
import { OrdenesServicioService } from '../services/ordenes-servicio.service';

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
    equiposEnReparacion: 0,
    ordenesPendientes: 0,
    ordenesEnProceso: 0,
    ordenesResueltas: 0,
    ordenesCanceladas: 0,
    productosStock: 0
  };

  currentUser$ = this.authService.currentUser$;
  loading = false;
  loadingProductos = false;
  loadingEquipos = false;
  mostrarDetalleOrdenes = false;

  constructor(
    public authService: AuthService,
    private ventasService: VentasService,
    private productosService: ProductosService,
    private ordenesService: OrdenesServicioService
  ) {}

  ngOnInit() {
    this.cargarVentasDelDia();
    this.cargarTotalProductos();
    this.cargarEquiposEnReparacion();
  }

  /**
   * Hook de Ionic que se ejecuta cada vez que la vista está a punto de entrar
   * Esto asegura que los datos se recarguen cada vez que se regrese al dashboard
   */
  ionViewWillEnter() {
    this.cargarVentasDelDia();
    this.cargarTotalProductos();
    this.cargarEquiposEnReparacion();
  }

  /**
   * Carga las ventas del día desde el backend
   */
  cargarVentasDelDia() {
    this.loading = true;
    
    this.ventasService.obtenerTotalVentasHoy().subscribe({
      next: (total: number) => {
        this.stats.ventasHoy = total;
        this.loading = false;
      },
      error: (error: any) => {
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
    
    this.productosService.getTotalProductos().subscribe({
      next: (response: { total: number }) => {
        this.stats.productosStock = response.total;
        this.loadingProductos = false;
      },
      error: (error: any) => {
        console.error('Error al cargar total de productos:', error);
        this.stats.productosStock = 0;
        this.loadingProductos = false;
      }
    });
  }

  /**
   * Carga el total de equipos en reparación (órdenes abiertas) desde el backend
   */
  cargarEquiposEnReparacion() {
    this.loadingEquipos = true;
    
    // Obtener todas las órdenes de servicio
    this.ordenesService.obtenerOrdenes().subscribe({
      next: (response: any) => {
        // Contar todas las órdenes (equipos en reparación)
        this.stats.equiposEnReparacion = response.paginacion?.total_elementos || response.ordenes?.length || 0;
        
        // Contar órdenes por estado
        this.contarOrdenesPorEstado(response.ordenes);
        
        this.loadingEquipos = false;
        console.log('✅ Equipos en reparación cargados:', this.stats.equiposEnReparacion);
      },
      error: (error: any) => {
        console.error('❌ Error al cargar equipos en reparación:', error);
        this.stats.equiposEnReparacion = 0;
        this.loadingEquipos = false;
      }
    });
  }

  /**
   * Cuenta las órdenes por cada estado
   */
  private contarOrdenesPorEstado(ordenes: any[]): void {
    this.stats.ordenesPendientes = ordenes.filter(orden => orden.estado_reparacion === 'PENDIENTE').length;
    this.stats.ordenesEnProceso = ordenes.filter(orden => orden.estado_reparacion === 'EN_PROCESO').length;
    this.stats.ordenesResueltas = ordenes.filter(orden => orden.estado_reparacion === 'RESUELTA').length;
    this.stats.ordenesCanceladas = ordenes.filter(orden => orden.estado_reparacion === 'CANCELADA').length;
    
    console.log('📊 Órdenes por estado:', {
      pendientes: this.stats.ordenesPendientes,
      enProceso: this.stats.ordenesEnProceso,
      resueltas: this.stats.ordenesResueltas,
      canceladas: this.stats.ordenesCanceladas
    });
  }

  /**
   * Alterna la visibilidad del detalle de estados de órdenes
   */
  toggleDetalleOrdenes(): void {
    this.mostrarDetalleOrdenes = !this.mostrarDetalleOrdenes;
    console.log('🔄 Detalle de órdenes:', this.mostrarDetalleOrdenes ? 'Mostrado' : 'Oculto');
  }

  /**
   * Formatea un número usando puntos como separadores de miles (formato chileno)
   */
  formatearNumero(numero: number): string {
    return numero.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
}
