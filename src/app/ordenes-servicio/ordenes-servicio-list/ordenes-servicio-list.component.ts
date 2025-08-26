import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { OrdenesServicioService } from '../../services/ordenes-servicio.service';
import { 
  OrdenServicio, 
  FiltroOrdenes, 
  EstadoOrden, 
  Marca, 
  Usuario,
  RespuestaOrdenes 
} from '../../models/orden-servicio.model';

@Component({
  selector: 'app-ordenes-servicio-list',
  templateUrl: './ordenes-servicio-list.component.html',
  styleUrls: ['./ordenes-servicio-list.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HeaderComponent]
})
export class OrdenesServicioListComponent implements OnInit, OnDestroy {
  ordenes: OrdenServicio[] = [];
  marcas: Marca[] = [];
  tecnicos: Usuario[] = [];
  
  filtros: FiltroOrdenes = {};
  paginaActual = 1;
  elementosPorPagina = 20;
  totalElementos = 0;
  totalPaginas = 0;
  
  loading = false;
  error = '';
  
  terminoBusqueda = '';
  filtrosExpandidos = false;
  
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private ordenesService: OrdenesServicioService,
    private router: Router
  ) {
    // Configurar búsqueda con debounce
    this.searchSubject
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(termino => {
        this.filtros.termino_busqueda = termino;
        this.paginaActual = 1;
        this.cargarOrdenes();
      });
  }

  ngOnInit(): void {
    // Inicializar valores por defecto
    this.ordenes = [];
    this.totalElementos = 0;
    this.totalPaginas = 1;
    this.paginaActual = 1;
    this.loading = false;
    this.error = '';
    
    this.cargarDatosMaestros();
    this.cargarOrdenes();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarDatosMaestros(): void {
    this.ordenesService.cargarDatosMaestros();
    
    this.ordenesService.marcas$.pipe(takeUntil(this.destroy$)).subscribe(marcas => {
      this.marcas = marcas;
    });
    
    this.ordenesService.tecnicos$.pipe(takeUntil(this.destroy$)).subscribe(tecnicos => {
      this.tecnicos = tecnicos;
    });
  }

    cargarOrdenes(): void {
    this.loading = true;
    this.error = '';
    
    this.ordenesService.obtenerOrdenes(this.filtros, this.paginaActual)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (respuesta: any) => {
          console.log('Respuesta de la API:', respuesta);
          
          try {
            // Manejar diferentes formatos de respuesta
            if (respuesta && Array.isArray(respuesta)) {
              // Si la API devuelve directamente un array de órdenes
              this.ordenes = respuesta;
              this.totalElementos = respuesta.length;
              this.totalPaginas = 1;
            } else if (respuesta && respuesta.ordenes && Array.isArray(respuesta.ordenes)) {
              // Si la API devuelve el formato esperado con paginación
              this.ordenes = respuesta.ordenes;
              this.totalElementos = respuesta.paginacion?.total_elementos || respuesta.ordenes.length;
              this.totalPaginas = respuesta.paginacion?.total_paginas || 1;
            } else if (respuesta && Array.isArray(respuesta.data)) {
              // Si la API devuelve { data: [...], pagination: {...} }
              this.ordenes = respuesta.data;
              this.totalElementos = respuesta.pagination?.total || respuesta.data.length;
              this.totalPaginas = respuesta.pagination?.pages || 1;
            } else {
              // Respuesta inesperada
              console.warn('Formato de respuesta inesperado:', respuesta);
              this.ordenes = [];
              this.totalElementos = 0;
              this.totalPaginas = 1;
            }
            
            // Asegurar que los valores sean números válidos
            this.totalElementos = Math.max(0, Number(this.totalElementos) || 0);
            this.totalPaginas = Math.max(1, Number(this.totalPaginas) || 1);
            
            // Si no hay órdenes, mostrar mensaje informativo
            if (this.ordenes.length === 0) {
              this.error = 'No se encontraron órdenes de servicio';
            }
            
          } catch (error) {
            console.error('Error al procesar respuesta:', error);
            this.ordenes = [];
            this.totalElementos = 0;
            this.totalPaginas = 1;
            this.error = 'Error al procesar la respuesta del servidor';
          }
          
          this.loading = false;
        },
        error: (error) => {
          console.error('Error al cargar órdenes:', error);
          this.error = error.message || 'Error al cargar las órdenes';
          this.loading = false;
          this.ordenes = [];
          this.totalElementos = 0;
          this.totalPaginas = 1;
        }
      });
  }

  onBuscar(event: any): void {
    const termino = event.target.value.trim();
    this.searchSubject.next(termino);
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    this.cargarOrdenes();
  }

  limpiarFiltros(): void {
    this.filtros = {};
    this.terminoBusqueda = '';
    this.paginaActual = 1;
    this.cargarOrdenes();
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
      this.cargarOrdenes();
    }
  }

  navegarACrearOrden(): void {
    this.router.navigate(['/ordenes-servicio/nueva']);
  }

  navegarADetalleOrden(id: number): void {
    this.router.navigate(['/ordenes-servicio', id]);
  }

  editarOrden(id: number): void {
    this.router.navigate(['/ordenes-servicio/editar', id]);
  }

  cambiarEstadoOrden(orden: OrdenServicio, nuevoEstado: EstadoOrden): void {
    this.ordenesService.cambiarEstadoOrden(orden.id!, nuevoEstado)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ordenActualizada) => {
          this.ordenesService.actualizarOrdenLocal(ordenActualizada);
          this.cargarOrdenes(); // Recargar para obtener datos actualizados
        },
        error: (error) => {
          this.error = error.message || 'Error al cambiar el estado';
        }
      });
  }

  eliminarOrden(id: number): void {
    if (confirm('¿Estás seguro de que quieres eliminar esta orden?')) {
      this.ordenesService.eliminarOrden(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.ordenesService.eliminarOrdenLocal(id);
            this.cargarOrdenes();
          },
          error: (error) => {
            this.error = error.message || 'Error al eliminar la orden';
          }
        });
    }
  }

  obtenerNombreEstado(estado: EstadoOrden): string {
    if (!estado) return 'Sin estado';
    try {
      return this.ordenesService.obtenerNombreEstado(estado);
    } catch (error) {
      console.error('Error al obtener nombre de estado:', error);
      return 'Estado desconocido';
    }
  }

  obtenerColorEstado(estado: EstadoOrden): string {
    if (!estado) return 'medium';
    try {
      return this.ordenesService.obtenerColorEstado(estado);
    } catch (error) {
      console.error('Error al obtener color de estado:', error);
      return 'medium';
    }
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return 'Sin fecha';
    
    try {
      const fechaObj = new Date(fecha);
      if (isNaN(fechaObj.getTime())) return 'Fecha inválida';
      
      return fechaObj.toLocaleDateString('es-CL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return 'Error en fecha';
    }
  }

  formatearMoneda(monto: number): string {
    if (monto === null || monto === undefined || isNaN(monto)) return 'Sin precio';
    
    try {
      return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        minimumFractionDigits: 0
      }).format(monto);
    } catch (error) {
      console.error('Error al formatear moneda:', error);
      return 'Error en precio';
    }
  }

  trackByOrdenId(index: number, orden: OrdenServicio): number {
    return orden.id || index;
  }

  toggleFiltros(): void {
    this.filtrosExpandidos = !this.filtrosExpandidos;
  }

  presentEstadoOptions(orden: OrdenServicio): void {
    // Aquí podrías implementar un modal o action sheet para cambiar el estado
    // Por ahora, navegamos al detalle donde se puede cambiar el estado
    this.navegarADetalleOrden(orden.id!);
  }

  buscarOrdenes(): void {
    this.paginaActual = 1;
    this.cargarOrdenes();
  }

  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtros.termino_busqueda = '';
    this.paginaActual = 1;
    this.cargarOrdenes();
  }

  navegarANuevaOrden(): void {
    this.router.navigate(['/ordenes-servicio/nueva']);
  }

  navegarAEditarOrden(id: number): void {
    this.router.navigate(['/ordenes-servicio/editar', id]);
  }

  obtenerPaginas(): number[] {
    const paginas: number[] = [];
    const inicio = Math.max(1, this.paginaActual - 2);
    const fin = Math.min(this.totalPaginas, this.paginaActual + 2);
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    
    return paginas;
  }
}
