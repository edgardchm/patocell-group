import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { OrdenesServicioService } from '../../services/ordenes-servicio.service';
import { UtilsService } from '../../services/utils.service';
import { AuthService } from '../../../assets/marcas/services/auth.service';
import { 
  OrdenServicio, 
  EstadoOrden,
  VerificacionEquipo,
  Falla,
  RepuestoOrden,
  FotoOrden 
} from '../../models/orden-servicio.model';

@Component({
  selector: 'app-orden-servicio-detail',
  templateUrl: './orden-servicio-detail.component.html',
  styleUrls: ['./orden-servicio-detail.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HeaderComponent]
})
export class OrdenServicioDetailComponent implements OnInit, OnDestroy {
  orden: OrdenServicio | null = null;
  ordenId?: number;
  loading = false;
  error = '';
  
  // Estados disponibles para cambio
  estadosDisponibles: EstadoOrden[] = [
    'PENDIENTE',
    'EN_DIAGNOSTICO',
    'EN_REPARACION',
    'ESPERANDO_REPUESTOS',
    'LISTO_PARA_ENTREGA',
    'ENTREGADO',
    'CANCELADO'
  ];
  
  // Formulario para cambio de estado
  nuevoEstado?: EstadoOrden;
  observacionesEstado = '';
  
  // Galería de fotos
  fotoSeleccionada?: FotoOrden;
  mostrarGaleria = false;
  
  private destroy$ = new Subject<void>();

  constructor(
    private ordenesService: OrdenesServicioService,
    private router: Router,
    private route: ActivatedRoute,
    private utilsService: UtilsService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.ordenId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.ordenId) {
      this.cargarOrden();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private cargarOrden(): void {
    if (!this.ordenId) return;
    
    this.loading = true;
    this.error = '';

    this.ordenesService.obtenerOrdenPorId(this.ordenId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (respuesta) => {
          this.orden = respuesta.orden;
          this.nuevoEstado = respuesta.orden.estado;
          this.loading = false;
        },
        error: (error) => {
          this.error = error.message || 'Error al cargar la orden';
          this.loading = false;
        }
      });
  }

  // Cambio de estado
  cambiarEstado(): void {
    if (!this.orden || !this.nuevoEstado || this.nuevoEstado === this.orden.estado) {
      return;
    }

    this.loading = true;
    this.error = '';

    const ordenId = this.utilsService.getOrdenId(this.orden);
    if (!ordenId) {
      this.error = 'No se pudo identificar la orden';
      this.loading = false;
      return;
    }
    
    this.ordenesService.cambiarEstadoOrden(ordenId, this.nuevoEstado, this.observacionesEstado)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ordenActualizada) => {
          this.orden = ordenActualizada;
          this.ordenesService.actualizarOrdenLocal(ordenActualizada);
          this.observacionesEstado = '';
          this.loading = false;
          this.mostrarMensajeExito('Estado actualizado exitosamente');
        },
        error: (error) => {
          this.error = error.message || 'Error al cambiar el estado';
          this.loading = false;
        }
      });
  }

  // Navegación
  editarOrden(): void {
    if (this.orden) {
      const ordenId = this.utilsService.getOrdenId(this.orden);
      if (ordenId) {
        this.router.navigate(['/ordenes-servicio/editar', ordenId]);
      }
    }
  }

  volverALista(): void {
    this.router.navigate(['/ordenes-servicio']);
  }

  // Galería de fotos
  abrirGaleria(foto: FotoOrden): void {
    this.fotoSeleccionada = foto;
    this.mostrarGaleria = true;
  }

  cerrarGaleria(): void {
    this.mostrarGaleria = false;
    this.fotoSeleccionada = undefined;
  }

  // Utilidades
  obtenerNombreEstado(estado: EstadoOrden): string {
    return this.ordenesService.obtenerNombreEstado(estado);
  }

  obtenerColorEstado(estado: EstadoOrden): string {
    return this.ordenesService.obtenerColorEstado(estado);
  }

  getPrioridadColor(prioridad: string): string {
    const colores: Record<string, string> = {
      'BAJA': 'success',
      'MEDIA': 'warning',
      'ALTA': 'danger',
      'CRITICA': 'danger'
    };
    return colores[prioridad] || 'medium';
  }

  getEstadoColor(estado: string): string {
    const colores: Record<string, string> = {
      'PENDIENTE': 'warning',
      'EN_PROCESO': 'primary',
      'RESUELTA': 'success'
    };
    return colores[estado] || 'medium';
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatearMoneda(monto: string | number): string {
    return this.utilsService.toCurrencyString(monto);
  }

  // Getters para el template
  get puedeCambiarEstado(): boolean {
    if (!this.orden) return false;
    // Verificar que el usuario tenga permisos para cambiar estado
    if (!this.authService.canChangeEstadoOrdenesServicio()) return false;
    return this.orden.estado !== 'ENTREGADO' && this.orden.estado !== 'CANCELADO';
  }

  get puedeEditar(): boolean {
    if (!this.orden) return false;
    // Solo admin y user pueden editar, no técnico
    if (!this.authService.canCreateOrdenesServicio()) return false;
    return this.orden.estado !== 'ENTREGADO' && this.orden.estado !== 'CANCELADO';
  }

  get totalRepuestos(): number {
    if (!this.orden?.repuestos) return 0;
    return this.orden.repuestos.reduce((sum, rep) => sum + rep.subtotal, 0);
  }

  get saldoPendiente(): number {
    if (!this.orden) return 0;
    const total = this.utilsService.toNumber(this.orden.total);
    const anticipo = this.utilsService.toNumber(this.orden.anticipo);
    return total - anticipo;
  }

  private mostrarMensajeExito(mensaje: string): void {
    // Aquí podrías implementar un toast o notificación
    console.log(mensaje);
  }
}
