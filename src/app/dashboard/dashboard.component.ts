import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol } from '@ionic/angular/standalone';
import { DecimalPipe, CommonModule } from '@angular/common';
import { AuthService } from '../../assets/marcas/services/auth.service';
import { HeaderComponent } from '../components/header/header.component';
import { VentasService } from '../services/ventas.service';
import { ProductosService } from '../services/productos.service';
import { OrdenesServicioService } from '../services/ordenes-servicio.service';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: true,
  imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonChip, IonRow, IonCol, DecimalPipe, CommonModule, HeaderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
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

  @ViewChild('ventasChart', { static: false }) ventasChartRef!: ElementRef;
  
  currentUser$ = this.authService.currentUser$;
  loading = false;
  loadingProductos = false;
  loadingEquipos = false;
  loadingGrafico = false;
  mostrarDetalleOrdenes = false;
  
  // Datos para el gráfico
  ventasChart: Chart | null = null;
  datosVentas: any[] = [];

  constructor(
    public authService: AuthService,
    private ventasService: VentasService,
    private productosService: ProductosService,
    private ordenesService: OrdenesServicioService
  ) {
    // Registrar todos los componentes de Chart.js
    Chart.register(...registerables);
  }

  ngOnInit() {
    // Solo cargar datos de ventas si no es rol tecnico
    if (!this.authService.isTecnico()) {
      this.cargarVentasDelDia();
      this.cargarDatosGrafico();
    }
    
    // Solo cargar datos de productos si no es rol ventas ni tecnico
    if (!this.authService.isVentas() && !this.authService.isTecnico()) {
      this.cargarTotalProductos();
    }
    
    // Solo cargar datos de equipos si no es rol ventas
    if (!this.authService.isVentas()) {
      this.cargarEquiposEnReparacion();
    }
  }

  ngAfterViewInit() {
    // El gráfico se creará después de cargar los datos
  }

  ngOnDestroy() {
    // Limpiar el gráfico cuando el componente se destruye
    this.limpiarGrafico();
  }

  /**
   * Hook de Ionic que se ejecuta cada vez que la vista está a punto de entrar
   * Esto asegura que los datos se recarguen cada vez que se regrese al dashboard
   */
  ionViewWillEnter() {
    // Solo cargar datos de ventas si no es rol tecnico
    if (!this.authService.isTecnico()) {
      this.cargarVentasDelDia();
      this.cargarDatosGrafico();
    }
    
    // Solo cargar datos de productos si no es rol ventas ni tecnico
    if (!this.authService.isVentas() && !this.authService.isTecnico()) {
      this.cargarTotalProductos();
    }
    
    // Solo cargar datos de equipos si no es rol ventas
    if (!this.authService.isVentas()) {
      this.cargarEquiposEnReparacion();
    }
  }

  /**
   * Hook de Ionic que se ejecuta después de que la vista ha entrado completamente
   * Esto asegura que el canvas esté disponible para el gráfico
   */
  ionViewDidEnter() {
    // Si ya tenemos datos pero no hay gráfico, recrearlo
    if (this.datosVentas.length > 0 && !this.ventasChart && this.ventasChartRef) {
      setTimeout(() => {
        this.crearGraficoVentas();
      }, 100);
    }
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

  /**
   * Verifica si el usuario puede ver información de equipos
   */
  canViewEquipos(): boolean {
    return !this.authService.isVentas();
  }

  /**
   * Verifica si el usuario puede ver información de productos
   */
  canViewProductos(): boolean {
    return !this.authService.isVentas() && !this.authService.isTecnico();
  }

  /**
   * Verifica si el usuario puede ver información de ventas
   */
  canViewVentas(): boolean {
    return !this.authService.isTecnico();
  }

  /**
   * Carga los datos para el gráfico de ventas de los últimos 7 días
   */
  cargarDatosGrafico() {
    this.loadingGrafico = true;
    
    this.ventasService.obtenerHistorialVentas().subscribe({
      next: (response) => {
        this.datosVentas = response.ventas;
        // Usar setTimeout para asegurar que el DOM esté listo
        setTimeout(() => {
          this.crearGraficoVentas();
        }, 50);
        this.loadingGrafico = false;
      },
      error: (error) => {
        console.error('Error al cargar datos del gráfico:', error);
        this.loadingGrafico = false;
      }
    });
  }

  /**
   * Crea el gráfico de ventas de los últimos 7 días
   */
  crearGraficoVentas() {
    if (!this.ventasChartRef || !this.datosVentas.length) {
      console.log('No se puede crear el gráfico: ventasChartRef o datosVentas no disponibles');
      return;
    }

    // Destruir gráfico anterior si existe
    if (this.ventasChart) {
      this.ventasChart.destroy();
      this.ventasChart = null;
    }

    // Procesar datos para los últimos 7 días
    const ultimos7Dias = this.obtenerUltimos7Dias();
    const datosGrafico = this.procesarDatosParaGrafico(ultimos7Dias);

    // Verificar que el canvas esté disponible
    if (!this.ventasChartRef.nativeElement) {
      console.log('Canvas no disponible, reintentando en 100ms...');
      setTimeout(() => {
        this.crearGraficoVentas();
      }, 100);
      return;
    }

    const ctx = this.ventasChartRef.nativeElement.getContext('2d');
    
    this.ventasChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: datosGrafico.labels,
        datasets: [{
          label: 'Ventas ($)',
          data: datosGrafico.valores,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              color: '#6b7280',
              font: {
                size: 12,
                weight: 'normal'
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: '#ffffff',
            bodyColor: '#ffffff',
            borderColor: '#10b981',
            borderWidth: 1,
            callbacks: {
              label: (context) => {
                return `Ventas: $${this.formatearNumero(context.parsed.y)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(107, 114, 128, 0.1)'
            },
            ticks: {
              color: '#6b7280',
              font: {
                size: 11
              }
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(107, 114, 128, 0.1)'
            },
            ticks: {
              color: '#6b7280',
              font: {
                size: 11
              },
              callback: (value) => {
                return `$${this.formatearNumero(Number(value))}`;
              }
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    });
  }

  /**
   * Obtiene los últimos 7 días desde hoy
   */
  private obtenerUltimos7Dias(): string[] {
    const dias = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      dias.push(fecha.toISOString().split('T')[0]);
    }
    return dias;
  }

  /**
   * Procesa los datos de ventas para el gráfico
   */
  private procesarDatosParaGrafico(ultimos7Dias: string[]): { labels: string[], valores: number[] } {
    const ventasPorDia = new Map<string, number>();
    
    // Inicializar todos los días con 0
    ultimos7Dias.forEach(dia => {
      ventasPorDia.set(dia, 0);
    });

    // Sumar ventas por día
    this.datosVentas.forEach(venta => {
      const fechaVenta = venta.fecha.split('T')[0];
      if (ventasPorDia.has(fechaVenta)) {
        const totalActual = ventasPorDia.get(fechaVenta) || 0;
        ventasPorDia.set(fechaVenta, totalActual + parseFloat(venta.total));
      }
    });

    // Convertir a arrays para el gráfico
    const labels = ultimos7Dias.map(dia => {
      const fecha = new Date(dia);
      return fecha.toLocaleDateString('es-CL', { 
        day: '2-digit', 
        month: '2-digit' 
      });
    });

    const valores = ultimos7Dias.map(dia => ventasPorDia.get(dia) || 0);

    return { labels, valores };
  }

  /**
   * Limpia el gráfico y libera recursos
   */
  private limpiarGrafico() {
    if (this.ventasChart) {
      this.ventasChart.destroy();
      this.ventasChart = null;
    }
  }
}
