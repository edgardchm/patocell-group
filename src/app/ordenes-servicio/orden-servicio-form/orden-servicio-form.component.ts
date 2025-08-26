import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { OrdenesServicioService } from '../../services/ordenes-servicio.service';
import { 
  OrdenServicio, 
  Marca, 
  Repuesto, 
  Usuario, 
  VerificacionEquipo,
  Falla,
  RepuestoOrden,
  EstadoOrden 
} from '../../models/orden-servicio.model';

@Component({
  selector: 'app-orden-servicio-form',
  templateUrl: './orden-servicio-form.component.html',
  styleUrls: ['./orden-servicio-form.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule, HeaderComponent]
})
export class OrdenServicioFormComponent implements OnInit, OnDestroy {
  ordenForm: FormGroup;
  marcas: Marca[] = [];
  repuestos: Repuesto[] = [];
  tecnicos: Usuario[] = [];
  
  ordenId?: number;
  isEditMode = false;
  loading = false;
  error = '';
  
  // Verificaciones del equipo
  verificaciones: VerificacionEquipo[] = [
    { tipo: 'Enciende', estado: false, observaciones: '' },
    { tipo: 'Bandeja SIM', estado: false, observaciones: '' },
    { tipo: 'Golpes visibles', estado: false, observaciones: '' },
    { tipo: 'Humedad', estado: false, observaciones: '' },
    { tipo: 'Pantalla rota', estado: false, observaciones: '' },
    { tipo: 'Carcasa dañada', estado: false, observaciones: '' }
  ];
  
  // Fallas reportadas
  fallas: Falla[] = [];
  nuevaFalla = { descripcion: '', prioridad: 'MEDIA' as const, estado: 'PENDIENTE' as const };
  
  // Repuestos utilizados
  repuestosUtilizados: RepuestoOrden[] = [];
  repuestoSeleccionado?: Repuesto;
  cantidadRepuesto = 1;
  
  // Fotos
  fotos: File[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ordenesService: OrdenesServicioService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.ordenForm = this.fb.group({
      codigo_orden: ['', Validators.required],
      fecha_ingreso: ['', Validators.required],
      cliente_nombre: ['', Validators.required],
      cliente_telefono: ['', Validators.required],
      cliente_correo: ['', [Validators.required, Validators.email]],
      marca: ['', Validators.required],
      modelo: ['', Validators.required],
      tipo_equipo: ['', Validators.required],
      estado_equipo: ['', Validators.required],
      diagnostico: ['', Validators.required],
      costo_reparacion: [0, [Validators.required, Validators.min(0)]],
      anticipo: [0, [Validators.required, Validators.min(0)]],
      tecnico_id: [''],
      observaciones: [''],
      fecha_entrega_estimada: ['']
    });
  }

  ngOnInit(): void {
    this.cargarDatosMaestros();
    this.configurarFormulario();
    this.cargarOrdenSiEdicion();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private configurarFormulario(): void {
    // Generar código automáticamente si es nueva orden
    if (!this.isEditMode) {
      this.ordenForm.patchValue({
        codigo_orden: this.ordenesService.generarCodigoOrden(),
        fecha_ingreso: new Date().toISOString().split('T')[0]
      });
    }

    // Escuchar cambios en costo de reparación y anticipo para calcular total
    this.ordenForm.get('costo_reparacion')?.valueChanges.subscribe(() => {
      this.calcularTotal();
    });

    this.ordenForm.get('anticipo')?.valueChanges.subscribe(() => {
      this.calcularTotal();
    });
  }

  private cargarDatosMaestros(): void {
    this.ordenesService.cargarDatosMaestros();
    
    this.ordenesService.marcas$.pipe(takeUntil(this.destroy$)).subscribe(marcas => {
      this.marcas = marcas;
    });
    
    this.ordenesService.repuestos$.pipe(takeUntil(this.destroy$)).subscribe(repuestos => {
      this.repuestos = repuestos;
    });
    
    this.ordenesService.tecnicos$.pipe(takeUntil(this.destroy$)).subscribe(tecnicos => {
      this.tecnicos = tecnicos;
    });
  }

  private cargarOrdenSiEdicion(): void {
    this.ordenId = Number(this.route.snapshot.paramMap.get('id'));
    
    if (this.ordenId) {
      this.isEditMode = true;
      this.loading = true;
      
      this.ordenesService.obtenerOrdenPorId(this.ordenId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (orden) => {
            this.cargarOrdenEnFormulario(orden);
            this.loading = false;
          },
          error: (error) => {
            this.error = error.message || 'Error al cargar la orden';
            this.loading = false;
          }
        });
    }
  }

  private cargarOrdenEnFormulario(orden: OrdenServicio): void {
    this.ordenForm.patchValue({
      codigo_orden: orden.codigo_orden,
      fecha_ingreso: orden.fecha_ingreso.split('T')[0],
      cliente_nombre: orden.cliente_nombre,
      cliente_telefono: orden.cliente_telefono,
      cliente_correo: orden.cliente_correo,
      marca: orden.marca,
      modelo: orden.modelo,
      tipo_equipo: orden.tipo_equipo,
      estado_equipo: orden.estado_equipo,
      diagnostico: orden.diagnostico,
      costo_reparacion: orden.costo_reparacion,
      anticipo: orden.anticipo,
      tecnico_id: orden.tecnico_id,
      observaciones: orden.observaciones,
      fecha_entrega_estimada: orden.fecha_entrega_estimada?.split('T')[0]
    });

    if (orden.verificaciones) {
      this.verificaciones = [...orden.verificaciones];
    }
    
    if (orden.fallas) {
      this.fallas = [...orden.fallas];
    }
    
    if (orden.repuestos) {
      this.repuestosUtilizados = [...orden.repuestos];
    }
  }

  // Gestión de verificaciones
  toggleVerificacion(index: number): void {
    this.verificaciones[index].estado = !this.verificaciones[index].estado;
  }

  // Gestión de fallas
  agregarFalla(): void {
    if (this.nuevaFalla.descripcion.trim()) {
      this.fallas.push({
        id: Date.now(), // ID temporal
        descripcion: this.nuevaFalla.descripcion,
        prioridad: this.nuevaFalla.prioridad,
        estado: this.nuevaFalla.estado
      });
      
      this.nuevaFalla = { descripcion: '', prioridad: 'MEDIA', estado: 'PENDIENTE' };
    }
  }

  eliminarFalla(index: number): void {
    this.fallas.splice(index, 1);
  }

  // Gestión de repuestos
  seleccionarRepuesto(repuesto: Repuesto): void {
    this.repuestoSeleccionado = repuesto;
  }

  agregarRepuesto(): void {
    if (this.repuestoSeleccionado && this.cantidadRepuesto > 0) {
      const repuestoOrden: RepuestoOrden = {
        id: Date.now(), // ID temporal
        repuesto_id: this.repuestoSeleccionado.id,
        repuesto_nombre: this.repuestoSeleccionado.nombre,
        cantidad: this.cantidadRepuesto,
        precio_unitario: this.repuestoSeleccionado.precio,
        subtotal: this.repuestoSeleccionado.precio * this.cantidadRepuesto
      };
      
      this.repuestosUtilizados.push(repuestoOrden);
      this.repuestoSeleccionado = undefined;
      this.cantidadRepuesto = 1;
      this.calcularTotal();
    }
  }

  eliminarRepuesto(index: number): void {
    this.repuestosUtilizados.splice(index, 1);
    this.calcularTotal();
  }

  // Gestión de fotos
  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        this.fotos.push(files[i]);
      }
    }
  }

  eliminarFoto(index: number): void {
    this.fotos.splice(index, 1);
  }

  // Cálculos
  calcularTotal(): void {
    const costoReparacion = this.ordenForm.get('costo_reparacion')?.value || 0;
    const costoRepuestos = this.repuestosUtilizados.reduce((sum, rep) => sum + rep.subtotal, 0);
    const total = costoReparacion + costoRepuestos;
    
    // Actualizar el total en el formulario si existe el campo
    if (this.ordenForm.contains('total')) {
      this.ordenForm.patchValue({ total });
    }
  }

  // Validaciones
  validarFormulario(): boolean {
    if (this.ordenForm.invalid) {
      this.marcarCamposInvalidos();
      return false;
    }
    
    if (this.fallas.length === 0) {
      this.error = 'Debe agregar al menos una falla reportada';
      return false;
    }
    
    return true;
  }

  private marcarCamposInvalidos(): void {
    Object.keys(this.ordenForm.controls).forEach(key => {
      const control = this.ordenForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }

  // Envío del formulario
  async onSubmit(): Promise<void> {
    if (!this.validarFormulario()) {
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      const ordenData = this.prepararDatosOrden();
      
      if (this.isEditMode && this.ordenId) {
        await this.actualizarOrden(ordenData);
      } else {
        await this.crearOrden(ordenData);
      }
    } catch (error: any) {
      this.error = error.message || 'Error al procesar la orden';
      this.loading = false;
    }
  }

  private prepararDatosOrden(): OrdenServicio {
    const formValue = this.ordenForm.value;
    
    return {
      ...formValue,
      estado: 'PENDIENTE' as EstadoOrden,
      verificaciones: this.verificaciones,
      fallas: this.fallas,
      repuestos: this.repuestosUtilizados,
      total: this.calcularTotalOrden()
    };
  }

  private calcularTotalOrden(): number {
    const costoReparacion = this.ordenForm.get('costo_reparacion')?.value || 0;
    const costoRepuestos = this.repuestosUtilizados.reduce((sum, rep) => sum + rep.subtotal, 0);
    return costoReparacion + costoRepuestos;
  }

  private async crearOrden(ordenData: OrdenServicio): Promise<void> {
    this.ordenesService.crearOrden(ordenData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ordenCreada) => {
          this.ordenesService.agregarOrdenLocal(ordenCreada);
          this.mostrarMensajeExito('Orden creada exitosamente');
          this.router.navigate(['/ordenes-servicio']);
        },
        error: (error) => {
          this.error = error.message || 'Error al crear la orden';
          this.loading = false;
        }
      });
  }

  private async actualizarOrden(ordenData: Partial<OrdenServicio>): Promise<void> {
    if (!this.ordenId) return;
    
    this.ordenesService.actualizarOrden(this.ordenId, ordenData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ordenActualizada) => {
          this.ordenesService.actualizarOrdenLocal(ordenActualizada);
          this.mostrarMensajeExito('Orden actualizada exitosamente');
          this.router.navigate(['/ordenes-servicio']);
        },
        error: (error) => {
          this.error = error.message || 'Error al actualizar la orden';
          this.loading = false;
        }
      });
  }

  private mostrarMensajeExito(mensaje: string): void {
    // Aquí podrías implementar un toast o notificación
    console.log(mensaje);
  }

  // Navegación
  cancelar(): void {
    if (this.ordenForm.dirty) {
      if (confirm('¿Estás seguro de que quieres cancelar? Los cambios se perderán.')) {
        this.router.navigate(['/ordenes-servicio']);
      }
    } else {
      this.router.navigate(['/ordenes-servicio']);
    }
  }

  // Getters para el template
  get totalOrden(): number {
    return this.calcularTotalOrden();
  }

  get saldoPendiente(): number {
    const total = this.totalOrden;
    const anticipo = this.ordenForm.get('anticipo')?.value || 0;
    return total - anticipo;
  }

  get isFormValid(): boolean {
    return this.ordenForm.valid && this.fallas.length > 0;
  }

  formatearMoneda(monto: number): string {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(monto);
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

  getTotalRepuestos(): number {
    return this.repuestosUtilizados.reduce((sum, rep) => sum + rep.subtotal, 0);
  }

  abrirSelectorArchivos(): void {
    const fileInput = document.getElementById('file-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }
}
