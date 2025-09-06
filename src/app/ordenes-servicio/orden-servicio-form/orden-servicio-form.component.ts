import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HeaderComponent } from '../../components/header/header.component';
import { OrdenesServicioService } from '../../services/ordenes-servicio.service';
import { TokenService } from '../../services/token.service';
import { 
  OrdenServicio, 
  Marca, 
  Repuesto, 
  Usuario, 
  VerificacionEquipo,
  VerificacionEquipoAPI,
  Falla,
  RepuestoOrden,
  EstadoOrden,
  RespuestaOrdenCompleta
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
  modoSoloLectura = false;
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
  
  // Nueva marca
  mostrarInputNuevaMarca = false;
  nuevaMarca = '';
  
  // Modelos dinámicos
  modelosDisponibles: any[] = [];
  mostrarInputNuevoModelo = false;
  nuevoModelo = '';
  cargandoModelos = false;
  creandoModelo = false;
  marcaSeleccionadaId: number | null = null;
  tipoEquipoSeleccionado: string | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ordenesService: OrdenesServicioService,
    private tokenService: TokenService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController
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
    this.detectarModoVisualizacion();
    this.cargarDatosMaestros();
    this.configurarFormulario();
    this.cargarOrdenSiEdicion();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private detectarModoVisualizacion(): void {
    // Verificar si estamos en modo de solo lectura
    this.route.queryParams.subscribe(params => {
      this.modoSoloLectura = params['modo'] === 'ver';
      if (this.modoSoloLectura) {
        console.log('👁️ Modo de solo lectura activado');
      }
    });
  }

  private configurarFormulario(): void {
    // Generar código automáticamente si es nueva orden
    if (!this.isEditMode) {
      this.ordenForm.patchValue({
        codigo_orden: this.ordenesService.generarCodigoOrden(),
        fecha_ingreso: new Date().toISOString().split('T')[0]
      });
    } else {
      // En modo edición, solo establecer la fecha actual si no hay fecha
      if (!this.ordenForm.get('fecha_ingreso')?.value) {
        this.ordenForm.patchValue({
          fecha_ingreso: new Date().toISOString().split('T')[0]
        });
      }
    }

    // Si estamos en modo de solo lectura, deshabilitar todo el formulario
    if (this.modoSoloLectura) {
      this.ordenForm.disable();
      console.log('🔒 Formulario deshabilitado en modo de solo lectura');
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
    this.loading = true;
    
    this.ordenesService.precargarDatosMaestros()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (datos) => {
          this.marcas = datos.marcas;
          this.repuestos = datos.repuestos;
          this.tecnicos = datos.tecnicos;
          this.loading = false;
          console.log('✅ Datos maestros precargados:', {
            marcas: datos.marcas.length,
            repuestos: datos.repuestos.length,
            tecnicos: datos.tecnicos.length
          });
        },
        error: (error) => {
          console.error('❌ Error al cargar datos maestros:', error);
          this.error = 'Error al cargar datos maestros';
          this.loading = false;
        }
      });
  }

  private cargarOrdenSiEdicion(): void {
    this.ordenId = Number(this.route.snapshot.paramMap.get('id'));
    
    if (this.ordenId) {
      this.isEditMode = true;
      this.loading = true;
      console.log('🔄 Cargando orden para editar, ID:', this.ordenId);
      
      this.ordenesService.obtenerOrdenPorId(this.ordenId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (respuesta) => {
            console.log('✅ Respuesta completa de la API:', respuesta);
            this.cargarOrdenEnFormulario(respuesta);
            
            // Si estamos en modo de solo lectura, deshabilitar el formulario después de cargar
            if (this.modoSoloLectura) {
              this.ordenForm.disable();
              console.log('🔒 Formulario deshabilitado después de cargar la orden');
            }
            
            this.loading = false;
          },
          error: (error) => {
            console.error('❌ Error al cargar la orden:', error);
            this.error = error.message || 'Error al cargar la orden';
            this.loading = false;
          }
        });
    } else {
      console.log('📝 Modo creación - no hay ID de orden');
    }
  }

  private cargarOrdenEnFormulario(respuesta: RespuestaOrdenCompleta): void {
    console.log('🔄 Cargando respuesta completa en formulario:', respuesta);
    
    const orden = respuesta.orden;
    
    // Cargar datos básicos del formulario
    this.ordenForm.patchValue({
      codigo_orden: orden.codigo_orden || '',
      fecha_ingreso: orden.fecha_ingreso ? orden.fecha_ingreso.split('T')[0] : '',
      cliente_nombre: orden.cliente_nombre || orden.cliente || '',
      cliente_telefono: orden.cliente_telefono || '',
      cliente_correo: orden.cliente_correo || '',
      marca: orden.marca || orden.marca_nombre || '',
      modelo: orden.modelo || '',
      tipo_equipo: orden.tipo_equipo || orden.tipo_equipo_nombre || '',
      estado_equipo: orden.estado_equipo || '',
      diagnostico: orden.diagnostico || '',
      costo_reparacion: orden.costo_reparacion || 0,
      anticipo: orden.anticipo || 0,
      tecnico_id: orden.tecnico_id || '',
      observaciones: orden.observaciones || '',
      fecha_entrega_estimada: orden.fecha_entrega_estimada ? orden.fecha_entrega_estimada.split('T')[0] : ''
    });

    // Cargar verificaciones del equipo desde la respuesta
    if (respuesta.verificaciones && respuesta.verificaciones.length > 0) {
      this.verificaciones = this.mapearVerificaciones(respuesta.verificaciones);
      console.log('✅ Verificaciones cargadas:', this.verificaciones.length);
    } else {
      console.log('ℹ️ No hay verificaciones para cargar');
    }
    
    // Cargar fallas reportadas desde la respuesta
    if (respuesta.fallas && respuesta.fallas.length > 0) {
      this.fallas = this.mapearFallas(respuesta.fallas);
      console.log('✅ Fallas cargadas:', this.fallas.length);
    } else {
      console.log('ℹ️ No hay fallas para cargar');
    }
    
    // Cargar repuestos utilizados desde la respuesta
    if (respuesta.repuestos && respuesta.repuestos.length > 0) {
      this.repuestosUtilizados = [...respuesta.repuestos];
      console.log('✅ Repuestos cargados:', this.repuestosUtilizados.length);
    } else {
      console.log('ℹ️ No hay repuestos para cargar');
    }

    // Cargar fotos si existen
    if (respuesta.fotos && respuesta.fotos.length > 0) {
      // Aquí podrías implementar la carga de fotos
      console.log('✅ Fotos disponibles:', respuesta.fotos.length);
    }

    console.log('✅ Formulario cargado completamente');
  }

  /**
   * Mapea las verificaciones de la API al formato del formulario
   */
  private mapearVerificaciones(verificacionesAPI: VerificacionEquipoAPI[]): VerificacionEquipo[] {
    // Crear verificaciones estándar basadas en la primera verificación de la API
    if (verificacionesAPI.length > 0) {
      const primeraVerificacion = verificacionesAPI[0];
      return [
        { tipo: 'Enciende', estado: primeraVerificacion.enciende, observaciones: '' },
        { tipo: 'Bandeja SIM', estado: primeraVerificacion.bandeja_sim, observaciones: '' },
        { tipo: 'Golpes visibles', estado: primeraVerificacion.golpes, observaciones: '' },
        { tipo: 'Humedad', estado: primeraVerificacion.humedad, observaciones: '' },
        { tipo: 'Altavoz', estado: primeraVerificacion.altavoz, observaciones: '' },
        { tipo: 'Micrófono', estado: primeraVerificacion.microfono, observaciones: '' },
        { tipo: 'Auricular', estado: primeraVerificacion.auricular, observaciones: '' },
        { tipo: 'Otros', estado: primeraVerificacion.otros, observaciones: '' }
      ];
    }
    
    // Si no hay verificaciones, usar las por defecto
    return [
      { tipo: 'Enciende', estado: false, observaciones: '' },
      { tipo: 'Bandeja SIM', estado: false, observaciones: '' },
      { tipo: 'Golpes visibles', estado: false, observaciones: '' },
      { tipo: 'Humedad', estado: false, observaciones: '' },
      { tipo: 'Altavoz', estado: false, observaciones: '' },
      { tipo: 'Micrófono', estado: false, observaciones: '' },
      { tipo: 'Auricular', estado: false, observaciones: '' },
      { tipo: 'Otros', estado: false, observaciones: '' }
    ];
  }

  /**
   * Mapea las fallas de la API al formato del formulario
   */
  private mapearFallas(fallasAPI: any[]): Falla[] {
    return fallasAPI.map(falla => ({
      id: falla.id,
      descripcion: falla.descripcion || '',
      prioridad: 'MEDIA' as const, // Valor por defecto si no viene en la API
      estado: 'PENDIENTE' as const // Valor por defecto si no viene en la API
    }));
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
    console.log('🔄 Enviando formulario...');
    console.log('Modo edición:', this.isEditMode);
    console.log('ID de orden:', this.ordenId);
    
    if (!this.validarFormulario()) {
      console.log('❌ Formulario no válido');
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      const ordenData = await this.prepararDatosOrden();
      console.log('📦 Datos de orden preparados:', ordenData);
      
      if (this.isEditMode && this.ordenId) {
        console.log('✏️ Actualizando orden existente...');
        await this.actualizarOrden(ordenData);
      } else {
        console.log('🆕 Creando nueva orden...');
        await this.crearOrden(ordenData);
      }
    } catch (error: any) {
      console.error('❌ Error al procesar la orden:', error);
      this.error = error.message || 'Error al procesar la orden';
      this.loading = false;
    }
  }

  private async prepararDatosOrden(): Promise<any> {
    const formValue = this.ordenForm.value;
    
    // Obtener el nombre del modelo si se proporcionó un ID
    let nombreModelo = formValue.modelo;
    if (typeof formValue.modelo === 'number') {
      try {
        // Buscar el modelo en la lista local primero
        const modeloEncontrado = this.modelosDisponibles.find(m => m.id === formValue.modelo);
        if (modeloEncontrado) {
          nombreModelo = modeloEncontrado.modelo;
          console.log(`Modelo ID ${formValue.modelo} resuelto a: ${nombreModelo}`);
        } else {
          // Si no está en la lista local, hacer consulta a la API
          const modeloData = await this.obtenerModeloPorId(formValue.modelo);
          nombreModelo = modeloData.modelo;
          console.log(`Modelo ID ${formValue.modelo} obtenido de API: ${nombreModelo}`);
        }
      } catch (error) {
        console.error('Error al obtener nombre del modelo:', error);
        throw new Error('No se pudo obtener el nombre del modelo');
      }
    }

    // Preparar datos de la orden con estructura correcta
    const ordenData: any = {
      codigo_orden: formValue.codigo_orden,
      cliente_nombre: formValue.cliente_nombre,
      cliente_telefono: formValue.cliente_telefono,
      cliente_correo: formValue.cliente_correo,
      marca: formValue.marca,
      modelo: nombreModelo, // Nombre del modelo, no ID
      tipo_equipo: formValue.tipo_equipo,
      estado_equipo: formValue.estado_equipo,
      diagnostico: formValue.diagnostico,
      costo_reparacion: formValue.costo_reparacion,
      anticipo: formValue.anticipo,
      tecnico_id: formValue.tecnico_id,
      observaciones: formValue.observaciones,
      // Eliminar campos no esperados: fecha_ingreso, fecha_entrega_estimada, estado
    };

    // Agregar verificaciones con estructura correcta
    if (this.verificaciones.length > 0) {
      ordenData.verificaciones = this.verificaciones.map(verif => ({
        enciende: (verif as any).enciende || false,
        bandeja_sim: (verif as any).bandeja_sim || false,
        golpes: (verif as any).golpes || false,
        humedad: (verif as any).humedad || false,
        altavoz: (verif as any).altavoz || false,
        microfono: (verif as any).microfono || false,
        auricular: (verif as any).auricular || false,
        otros: (verif as any).otros || false
      }));
    }
    
    // Agregar fallas con estructura correcta (solo descripcion)
    if (this.fallas.length > 0) {
      ordenData.fallas = this.fallas.map(falla => ({
        descripcion: falla.descripcion
      }));
    }
    
    // Agregar repuestos si existen
    if (this.repuestosUtilizados.length > 0) {
      ordenData.repuestos = this.repuestosUtilizados;
    }

    console.log('📦 Datos de orden preparados con estructura correcta:', ordenData);
    return ordenData;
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
    if (!this.ordenId) {
      console.error('❌ No hay ID de orden para actualizar');
      return;
    }
    
    console.log('🔄 Actualizando orden ID:', this.ordenId);
    console.log('📦 Datos a actualizar:', ordenData);
    
    this.ordenesService.actualizarOrden(this.ordenId, ordenData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ordenActualizada) => {
          console.log('✅ Orden actualizada exitosamente:', ordenActualizada);
          
          // Actualizar en el estado local
          this.ordenesService.actualizarOrdenLocal(ordenActualizada);
          
          // Mostrar mensaje de éxito
          this.mostrarMensajeExito('Orden actualizada exitosamente');
          
          // Navegar de vuelta a la lista
          this.router.navigate(['/ordenes-servicio']);
        },
        error: (error) => {
          console.error('❌ Error al actualizar la orden:', error);
          this.error = error.message || 'Error al actualizar la orden';
          this.loading = false;
        }
      });
  }

  private async mostrarMensajeExito(mensaje: string): Promise<void> {
    try {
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
      await toast.present();
    } catch (error) {
      console.log('Mensaje de éxito:', mensaje);
    }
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

  // Gestión de nueva marca
  onMarcaChange(event: any): void {
    const marcaSeleccionada = event.detail.value;
    if (marcaSeleccionada === 'NUEVA_MARCA') {
      this.mostrarInputNuevaMarca = true;
      this.ordenForm.patchValue({ marca: '' });
      this.limpiarModelo();
    } else {
      this.mostrarInputNuevaMarca = false;
      this.nuevaMarca = '';
      
      // Buscar el ID de la marca seleccionada
      const marca = this.marcas.find(m => m.marca === marcaSeleccionada);
      if (marca) {
        this.marcaSeleccionadaId = marca.id;
        this.cargarModelosPorMarca(marca.id);
      } else {
        this.limpiarModelo();
      }
    }
  }

  // Gestión de tipo de equipo
  onTipoEquipoChange(event: any): void {
    this.tipoEquipoSeleccionado = event.detail.value;
  }

  agregarNuevaMarca(): void {
    if (!this.nuevaMarca.trim()) {
      return;
    }

    this.loading = true;
    this.error = '';

    this.ordenesService.crearMarca(this.nuevaMarca)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (marcaCreada) => {
          console.log('Marca creada:', marcaCreada);
          
          // Recargar la lista completa de marcas desde el servicio
          this.ordenesService.obtenerMarcas()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (marcasActualizadas) => {
                console.log('Marcas actualizadas:', marcasActualizadas);
                console.log('Marca creada recibida:', marcaCreada);
                console.log('Valor de marca a establecer:', marcaCreada.marca);
                
                this.marcas = marcasActualizadas;
                
                // Seleccionar la nueva marca en el formulario
                this.ordenForm.patchValue({ marca: marcaCreada.marca });
                
                // Establecer el ID de la marca y cargar modelos
                this.marcaSeleccionadaId = marcaCreada.id;
                this.cargarModelosPorMarca(marcaCreada.id);
                
                // Verificar que el valor se estableció correctamente
                console.log('Valor del formulario después de patchValue:', this.ordenForm.get('marca')?.value);
                
                // Forzar la detección de cambios
                setTimeout(() => {
                  this.ordenForm.patchValue({ marca: marcaCreada.marca });
                  console.log('Valor del formulario después del timeout:', this.ordenForm.get('marca')?.value);
                }, 100);
                
                // Ocultar el input de nueva marca
                this.mostrarInputNuevaMarca = false;
                this.nuevaMarca = '';
                
                this.loading = false;
                this.mostrarMensajeExito(`Marca "${marcaCreada.marca}" agregada exitosamente`);
              },
              error: (error) => {
                console.error('Error al recargar marcas:', error);
                // Fallback: agregar solo la marca creada
                this.marcas.push(marcaCreada);
                this.ordenForm.patchValue({ marca: marcaCreada.marca });
                this.mostrarInputNuevaMarca = false;
                this.nuevaMarca = '';
                this.loading = false;
                this.mostrarMensajeExito(`Marca "${marcaCreada.marca}" agregada exitosamente`);
              }
            });
        },
        error: (error) => {
          console.error('Error al crear marca:', error);
          this.error = error.message || 'Error al crear la nueva marca';
          this.loading = false;
        }
      });
  }

  cancelarNuevaMarca(): void {
    this.mostrarInputNuevaMarca = false;
    this.nuevaMarca = '';
    this.ordenForm.patchValue({ marca: '' });
  }

  // Gestión de modelos dinámicos
  private cargarModelosPorMarca(marcaId: number): void {
    this.cargandoModelos = true;
    this.modelosDisponibles = [];
    this.mostrarInputNuevoModelo = false;
    this.ordenForm.patchValue({ modelo: '' }); // Limpiar selección

    console.log(`Cargando modelos para marca ID: ${marcaId}`);
    console.log(`URL: https://backend-login-production-8683.up.railway.app/modelos/marca/${marcaId}`);

    this.ordenesService.obtenerModelosPorMarca(marcaId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (respuesta: any) => {
          console.log('Respuesta completa del endpoint:', respuesta);
          // Extraer los modelos del array 'modelos' de la respuesta
          this.modelosDisponibles = respuesta.modelos || [];
          this.cargandoModelos = false;
          console.log('Modelos cargados en el componente:', this.modelosDisponibles);
          console.log('Total de modelos:', this.modelosDisponibles.length);
        },
        error: (error) => {
          console.error('Error al cargar modelos:', error);
          this.cargandoModelos = false;
          this.error = 'Error al cargar modelos de la marca';
        }
      });
  }

  private limpiarModelo(): void {
    this.modelosDisponibles = [];
    this.mostrarInputNuevoModelo = false;
    this.nuevoModelo = '';
    this.marcaSeleccionadaId = null;
    this.ordenForm.patchValue({ modelo: '' });
  }

  // Gestión de modelo con select
  onModeloChange(event: any): void {
    const modeloSeleccionado = event.detail.value;
    if (modeloSeleccionado === 'CREAR_MODELO') {
      this.mostrarInputNuevoModelo = true;
      this.ordenForm.patchValue({ modelo: '' });
    } else {
      this.mostrarInputNuevoModelo = false;
      this.nuevoModelo = '';
    }
  }

  async crearNuevoModelo(): Promise<void> {
    if (!this.nuevoModelo.trim()) {
      return;
    }

    if (!this.marcaSeleccionadaId) {
      this.error = 'Debe seleccionar una marca primero';
      return;
    }

    this.creandoModelo = true;
    this.error = '';

    try {
      // Crear el modelo con tipo de equipo si está disponible
      const modeloData: any = {
        marca_id: this.marcaSeleccionadaId,
        modelo: this.nuevoModelo.trim()
      };

      // Agregar tipo de equipo si está seleccionado
      if (this.tipoEquipoSeleccionado) {
        modeloData.tipo_equipo_id = this.tipoEquipoSeleccionado;
      }

      const modeloCreado = await this.ordenesService.crearModelo(
        this.marcaSeleccionadaId, 
        this.nuevoModelo
      ).pipe(takeUntil(this.destroy$)).toPromise();

      // Recargar la lista de modelos para obtener el modelo creado con ID
      await this.recargarModelos();
      
      // Buscar el modelo creado en la lista actualizada
      const modeloEncontrado = this.modelosDisponibles.find(m => m.modelo === modeloCreado.modelo);
      if (modeloEncontrado) {
        this.ordenForm.patchValue({ modelo: modeloEncontrado.id });
      }
      
      // Ocultar el input de nuevo modelo
      this.mostrarInputNuevoModelo = false;
      this.nuevoModelo = '';

      this.creandoModelo = false;
      this.mostrarMensajeExito(`Modelo "${modeloCreado.modelo}" agregado exitosamente`);
      
    } catch (error: any) {
      console.error('Error al crear modelo:', error);
      this.error = error.message || 'Error al crear el modelo';
      this.creandoModelo = false;
    }
  }

  private async recargarModelos(): Promise<void> {
    if (!this.marcaSeleccionadaId) return;
    
    try {
      const respuesta = await this.ordenesService.obtenerModelosPorMarca(this.marcaSeleccionadaId)
        .pipe(takeUntil(this.destroy$)).toPromise();
      this.modelosDisponibles = respuesta.modelos || [];
    } catch (error) {
      console.error('Error al recargar modelos:', error);
    }
  }

  private async obtenerModeloPorId(modeloId: number): Promise<any> {
    try {
      // Hacer consulta GET a /modelos-tabla para obtener el modelo por ID
      const response = await fetch(`https://backend-login-production-8683.up.railway.app/modelos-tabla/${modeloId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.tokenService.getToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const modeloData = await response.json();
      return modeloData;
    } catch (error) {
      console.error('Error al obtener modelo por ID:', error);
      throw error;
    }
  }

  cancelarNuevoModelo(): void {
    this.mostrarInputNuevoModelo = false;
    this.nuevoModelo = '';
    this.ordenForm.patchValue({ modelo: '' });
  }
}
