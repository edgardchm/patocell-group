import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { OrdenesServicioService } from '../../services/ordenes-servicio.service';
import { ToastController } from '@ionic/angular';
import { UtilsService } from '../../services/utils.service';
import { AuthService } from '../../../assets/marcas/services/auth.service';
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
  
  // Variables para el modal de eliminación
  mostrarModalEliminacion = false;
  ordenAEliminar: OrdenServicio | null = null;
  eliminando = false;
  
  // Variables para el modal de estado de reparación
  mostrarModalEstadoReparacion = false;
  ordenEstadoReparacion: OrdenServicio | null = null;
  nuevoEstadoReparacion: string = '';
  observacionesEstado: string = '';
  cambiandoEstado = false;
  
  // Estados de reparación disponibles
  estadosReparacionDisponibles = [
    { valor: 'PENDIENTE', nombre: 'Pendiente' },
    { valor: 'EN PROCESO', nombre: 'En Proceso' },
    { valor: 'RESUELTA', nombre: 'Resuelta' },
    { valor: 'CANCELADA', nombre: 'Cancelada' },
    { valor: 'SUSPENDIDA', nombre: 'Suspendida' }
  ];
  
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private ordenesService: OrdenesServicioService,
    private router: Router,
    private toastController: ToastController,
    private utilsService: UtilsService,
    public authService: AuthService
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
    console.log('=== ngOnInit EJECUTADO ===');
    console.log('Estados disponibles inicial:', this.estadosReparacionDisponibles);
    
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
            this.ordenes = [];
            this.totalElementos = 0;
            this.totalPaginas = 1;
            this.error = 'Error al procesar la respuesta del servidor';
          }
          
          this.loading = false;
        },
        error: (error) => {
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

  editarOrden(id: number): void {
    this.router.navigate(['/ordenes-servicio/editar', id]);
  }

  cambiarEstadoOrden(orden: OrdenServicio, nuevoEstado: EstadoOrden): void {
    const ordenId = this.getOrdenId(orden);
    this.ordenesService.cambiarEstadoOrden(ordenId, nuevoEstado)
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

  formatearMoneda(monto: string | number): string {
    return this.utilsService.toCurrencyString(monto);
  }

  trackByOrdenId(index: number, orden: OrdenServicio): number {
    return this.getOrdenId(orden) || index;
  }

  toggleFiltros(): void {
    this.filtrosExpandidos = !this.filtrosExpandidos;
  }

  presentEstadoOptions(orden: OrdenServicio): void {
    // Aquí podrías implementar un modal o action sheet para cambiar el estado
    // Por ahora, navegamos al detalle donde se puede cambiar el estado
    this.navegarADetalleOrden(this.getOrdenId(orden));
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
    if (this.authService.canCreateOrdenesServicio()) {
      this.router.navigate(['/ordenes-servicio/nueva']);
    } else {
      this.mostrarToast('No tienes permisos para crear nuevas órdenes', 'warning');
    }
  }

  navegarAEditarOrden(id: number): void {
    console.log('=== DEBUGGING NAVEGACIÓN ===');
    console.log('ID recibido:', id);
    console.log('Tipo de ID:', typeof id);
    console.log('ID es válido:', !!id);
    
    if (id && id > 0) {
      console.log('Navegando a editar orden ID:', id);
      this.router.navigate(['/ordenes-servicio/editar', id]);
    } else {
      console.error('ID de orden no válido para editar:', id);
      alert(`ID de orden no válido: ${id}`);
    }
  }

  // Métodos helper para obtener IDs
  getOrdenId(orden: OrdenServicio): number {
    console.log('=== DEBUGGING getOrdenId ===');
    console.log('Orden completa:', orden);
    console.log('orden.id:', orden.id);
    console.log('orden.id_orden:', orden.id_orden);
    
    // Intentar obtener el ID de diferentes maneras
    let id = orden.id_orden || orden.id;
    
    console.log('ID final obtenido:', id);
    console.log('Tipo de ID:', typeof id);
    
    // Si no hay ID válido, lanzar error
    if (!id) {
      console.error('No se pudo obtener ID válido para la orden:', orden.codigo_orden);
      throw new Error(`No se pudo obtener ID válido para la orden: ${orden.codigo_orden}`);
    }
    
    return id;
  }

  navegarADetalleOrden(id: number): void {
    if (id) {
      // Navegar a la pantalla de detalle (solo lectura)
      this.router.navigate(['/ordenes-servicio', id]);
    } else {
      console.error('ID de orden no válido para ver detalle');
    }
  }

  /**
   * Abre el modal de confirmación para eliminar una orden
   */
  confirmarEliminacion(orden: OrdenServicio): void {
    if (!this.authService.canDeleteOrdenesServicio()) {
      this.mostrarToast('No tienes permisos para eliminar órdenes', 'warning');
      return;
    }

    // Validar si la orden se puede eliminar
    if (orden.estado === 'ENTREGADO') {
      this.mostrarError('No se puede eliminar una orden que ya ha sido entregada');
      return;
    }
    
    if (orden.estado === 'CANCELADO') {
      this.mostrarError('No se puede eliminar una orden cancelada');
      return;
    }
    
    this.ordenAEliminar = orden;
    this.mostrarModalEliminacion = true;
  }

  /**
   * Cancela la eliminación y cierra el modal
   */
  cancelarEliminacion(): void {
    this.mostrarModalEliminacion = false;
    this.ordenAEliminar = null;
    this.eliminando = false;
  }

  /**
   * Ejecuta la eliminación de la orden
   */
  eliminarOrden(): void {
    const ordenId = this.utilsService.getOrdenId(this.ordenAEliminar);
    if (!ordenId) {
      this.mostrarError('Error: No se pudo identificar la orden a eliminar');
      return;
    }

    this.eliminando = true;
    this.error = '';

    this.ordenesService.eliminarOrden(ordenId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          // Eliminar la orden de la lista local
          this.ordenes = this.ordenes.filter(orden => this.utilsService.getOrdenId(orden) !== ordenId);
          
          // Actualizar contadores
          this.totalElementos = Math.max(0, this.totalElementos - 1);
          
          // Si la página actual está vacía y no es la primera, ir a la página anterior
          if (this.ordenes.length === 0 && this.paginaActual > 1) {
            this.paginaActual = Math.max(1, this.paginaActual - 1);
            this.cargarOrdenes();
          }
          
          // Guardar el código antes de limpiar la variable
          const codigoOrden = this.ordenAEliminar?.codigo_orden || 'Sin código';
          
          // Cerrar modal y mostrar mensaje de éxito
          this.mostrarModalEliminacion = false;
          this.ordenAEliminar = null;
          this.eliminando = false;
          
          // Mostrar mensaje de éxito
          this.mostrarExito(`Orden ${codigoOrden} eliminada correctamente`);
        },
        error: (error) => {
          this.error = error.message || 'Error al eliminar la orden';
          this.eliminando = false;
          
          // Cerrar modal en caso de error
          this.mostrarModalEliminacion = false;
          this.ordenAEliminar = null;
          
          // Mostrar mensaje de error
          this.mostrarError('Error al eliminar la orden: ' + (error.message || 'Error desconocido'));
        }
      });
  }

  /**
   * Muestra una notificación de éxito
   */
  private async mostrarExito(mensaje: string): Promise<void> {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 3000,
      color: 'success',
      position: 'top',
      buttons: [
        {
          icon: 'checkmark-circle',
          side: 'start'
        }
      ]
    });
    toast.present();
  }

  /**
   * Muestra una notificación de error
   */
  private async mostrarError(mensaje: string): Promise<void> {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 5000,
      color: 'danger',
      position: 'top',
      buttons: [
        {
          icon: 'alert-circle',
          side: 'start'
        }
      ]
    });
    toast.present();
  }

  /**
   * Muestra una notificación genérica
   */
  private async mostrarToast(mensaje: string, tipo: 'success' | 'warning' | 'danger' = 'warning'): Promise<void> {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 4000,
      color: tipo,
      position: 'top',
      buttons: [
        {
          icon: tipo === 'success' ? 'checkmark-circle' : tipo === 'warning' ? 'warning' : 'alert-circle',
          side: 'start'
        }
      ]
    });
    toast.present();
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

  /**
   * Abre el modal para cambiar el estado de reparación
   */
  abrirModalEstadoReparacion(orden: OrdenServicio): void {
    console.log('=== ABRIENDO MODAL ESTADO REPARACIÓN ===');
    console.log('Orden recibida:', orden);
    console.log('Estados disponibles:', this.estadosReparacionDisponibles);
    
    this.ordenEstadoReparacion = orden;
    this.nuevoEstadoReparacion = ''; // No preseleccionar el estado actual
    this.observacionesEstado = '';
    this.mostrarModalEstadoReparacion = true;
    
    console.log('Variables del modal:');
    console.log('- ordenEstadoReparacion:', this.ordenEstadoReparacion);
    console.log('- nuevoEstadoReparacion:', this.nuevoEstadoReparacion);
    console.log('- mostrarModalEstadoReparacion:', this.mostrarModalEstadoReparacion);
    
    // Forzar detección de cambios
    setTimeout(() => {
      console.log('Valor después de timeout:', this.nuevoEstadoReparacion);
    }, 100);
  }

  /**
   * Cierra el modal de estado de reparación
   */
  cerrarModalEstadoReparacion(): void {
    console.log('=== CERRANDO MODAL ESTADO REPARACIÓN ===');
    this.mostrarModalEstadoReparacion = false;
    this.ordenEstadoReparacion = null;
    this.nuevoEstadoReparacion = '';
    this.observacionesEstado = '';
    this.cambiandoEstado = false;
  }

  /**
   * Cambia el estado de reparación de la orden
   */
  cambiarEstadoReparacion(): void {
    if (!this.ordenEstadoReparacion || !this.nuevoEstadoReparacion) {
      this.mostrarError('Selecciona un nuevo estado');
      return;
    }

    if (this.nuevoEstadoReparacion === this.ordenEstadoReparacion.estado_reparacion) {
      this.mostrarError('El estado seleccionado es el mismo que el actual');
      return;
    }

    if (this.nuevoEstadoReparacion === '') {
      this.mostrarError('Debes seleccionar un nuevo estado');
      return;
    }

    this.cambiandoEstado = true;
    const ordenId = this.getOrdenId(this.ordenEstadoReparacion);

    this.ordenesService.cambiarEstadoReparacion(ordenId, this.nuevoEstadoReparacion, this.observacionesEstado)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ordenActualizada: Partial<OrdenServicio>) => {
          // Actualizar la orden local
          const index = this.ordenes.findIndex(o => this.getOrdenId(o) === ordenId);
          if (index !== -1) {
            this.ordenes[index] = { ...this.ordenes[index], ...ordenActualizada };
          }
          
          this.mostrarExito(`Estado de reparación cambiado a: ${this.nuevoEstadoReparacion}`);
          this.cerrarModalEstadoReparacion();
          this.cargarOrdenes(); // Recargar para obtener datos actualizados
        },
        error: (error: any) => {
          this.cambiandoEstado = false;
          this.mostrarError('Error al cambiar el estado: ' + (error.message || 'Error desconocido'));
        }
      });
  }

  /**
   * Obtiene el color del badge para el estado de reparación
   */
  obtenerColorEstadoReparacion(estado: string | undefined): string {
    if (!estado) return 'medium';
    
    switch (estado.toUpperCase()) {
      case 'PENDIENTE':
        return 'warning';
      case 'EN_PROCESO':
        return 'primary';
      case 'RESUELTA':
        return 'success';
      case 'CANCELADA':
        return 'danger';
      case 'SUSPENDIDA':
        return 'tertiary';
      default:
        return 'medium';
    }
  }

  /**
   * Obtiene el nombre del estado de reparación en español
   */
  obtenerNombreEstadoReparacion(estado: string | undefined): string {
    if (!estado) return 'Sin estado';
    
    switch (estado.toUpperCase()) {
      case 'PENDIENTE':
        return 'Pendiente';
      case 'EN PROCESO':
        return 'En Proceso';
      case 'RESUELTA':
        return 'Resuelta';
      case 'CANCELADA':
        return 'Cancelada';
      case 'SUSPENDIDA':
        return 'Suspendida';
      default:
        return estado;
    }
  }

  /**
   * Compara estados para el ion-select
   */
  compareEstados(estado1: string, estado2: string): boolean {
    return estado1 === estado2;
  }

  /**
   * Abre WhatsApp para contactar al cliente
   */
  contactarWhatsApp(orden: OrdenServicio): void {
    if (!this.authService.canContactWhatsApp()) {
      this.mostrarToast('No tienes permisos para contactar por WhatsApp', 'warning');
      return;
    }

    const telefono = orden.cliente_telefono;
    const nombreCliente = orden.cliente || orden.cliente_nombre || 'Cliente';
    
    if (!telefono) {
      this.mostrarError('No hay número de teléfono disponible para este cliente');
      return;
    }

    // Limpiar el número de teléfono (remover espacios, guiones, etc.)
    const numeroLimpio = telefono.replace(/[\s\-\(\)]/g, '');
    
    // Agregar código de país si no lo tiene (asumiendo Chile +56)
    let numeroWhatsApp = numeroLimpio;
    if (!numeroWhatsApp.startsWith('+') && !numeroWhatsApp.startsWith('56')) {
      numeroWhatsApp = '+56' + numeroLimpio;
    } else if (numeroWhatsApp.startsWith('56') && !numeroWhatsApp.startsWith('+')) {
      numeroWhatsApp = '+' + numeroWhatsApp;
    }

    // Crear mensaje predeterminado
    const mensaje = `Estimad@ ${nombreCliente}, nos comunicamos con usted de parte de *PATOCELL GROUP*, para indicarle que la reparación 🔧 con el número de orden: #${orden.codigo_orden} se encuentra en estado: *${orden.estado_reparacion}*

⚠️ *NOTA:* _Debe presentar la orden de trabajo física para retirar su equipo._
_Gracias por su comprensión!_`;
    
    // Crear URL de WhatsApp
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
    
    // Abrir WhatsApp en nueva pestaña
    window.open(urlWhatsApp, '_blank');
    
    // Mostrar mensaje de confirmación
    this.mostrarExito(`WhatsApp abierto para ${nombreCliente}`);
  }


}
