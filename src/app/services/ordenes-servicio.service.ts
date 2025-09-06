import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiService } from './api.service';
import { UtilsService } from './utils.service';
import { 
  OrdenServicio, 
  Marca, 
  Repuesto, 
  Usuario, 
  FiltroOrdenes, 
  RespuestaOrdenes,
  EstadoOrden,
  RespuestaOrdenCompleta
} from '../models/orden-servicio.model';

@Injectable({
  providedIn: 'root'
})
export class OrdenesServicioService {
  private ordenesSubject = new BehaviorSubject<OrdenServicio[]>([]);
  private marcasSubject = new BehaviorSubject<Marca[]>([]);
  private repuestosSubject = new BehaviorSubject<Repuesto[]>([]);
  private tecnicosSubject = new BehaviorSubject<Usuario[]>([]);

  constructor(
    private apiService: ApiService,
    private utilsService: UtilsService
  ) {}

  // Getters para los observables
  get ordenes$() { return this.ordenesSubject.asObservable(); }
  get marcas$() { return this.marcasSubject.asObservable(); }
  get repuestos$() { return this.repuestosSubject.asObservable(); }
  get tecnicos$() { return this.tecnicosSubject.asObservable(); }

  /**
   * Obtiene todas las órdenes de servicio con filtros y paginación
   */
  obtenerOrdenes(filtros: FiltroOrdenes = {}, pagina: number = 1): Observable<RespuestaOrdenes> {
    let endpoint = `/ordenes-servicio?pagina=${pagina}`;
    
    if (filtros.estado) endpoint += `&estado=${filtros.estado}`;
    if (filtros.fecha_desde) endpoint += `&fecha_desde=${filtros.fecha_desde}`;
    if (filtros.fecha_hasta) endpoint += `&fecha_hasta=${filtros.fecha_hasta}`;
    if (filtros.tecnico_id) endpoint += `&tecnico_id=${filtros.tecnico_id}`;
    if (filtros.marca) endpoint += `&marca=${filtros.marca}`;
    if (filtros.termino_busqueda) endpoint += `&busqueda=${filtros.termino_busqueda}`;

    return this.apiService.get<RespuestaOrdenes>(endpoint);
  }

  /**
   * Obtiene una orden específica por ID con todos sus datos relacionados
   */
  obtenerOrdenPorId(id: number): Observable<RespuestaOrdenCompleta> {
    return this.apiService.get<RespuestaOrdenCompleta>(`ordenes-servicio/${id}`);
  }

  /**
   * Precarga todos los datos maestros necesarios para el formulario
   */
  precargarDatosMaestros(): Observable<{
    marcas: Marca[];
    repuestos: Repuesto[];
    tecnicos: Usuario[];
  }> {
    return new Observable(observer => {
      const marcas$ = this.obtenerMarcas();
      const repuestos$ = this.obtenerRepuestos();
      const tecnicos$ = this.obtenerTecnicos();

      // Combinar todas las observaciones
      combineLatest([marcas$, repuestos$, tecnicos$]).subscribe({
        next: ([marcas, repuestos, tecnicos]) => {
          // Actualizar los subjects locales
          this.marcasSubject.next(marcas);
          this.repuestosSubject.next(repuestos);
          this.tecnicosSubject.next(tecnicos);
          
          observer.next({ marcas, repuestos, tecnicos });
          observer.complete();
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  /**
   * Crea una nueva orden de servicio
   */
  crearOrden(orden: OrdenServicio): Observable<OrdenServicio> {
    return this.apiService.post<OrdenServicio>('ordenes-servicio', orden);
  }

  /**
   * Actualiza una orden existente
   */
  actualizarOrden(id: number, orden: Partial<OrdenServicio>): Observable<OrdenServicio> {
    return this.apiService.put<OrdenServicio>(`ordenes-servicio/${id}`, orden);
  }

  /**
   * Cambia el estado de una orden
   */
  cambiarEstadoOrden(id: number, nuevoEstado: EstadoOrden, observaciones?: string): Observable<OrdenServicio> {
    return this.apiService.put<OrdenServicio>(`ordenes-servicio/${id}/estado`, {
      estado: nuevoEstado,
      observaciones
    });
  }

  /**
   * Elimina una orden (solo si está en estado PENDIENTE)
   */
  eliminarOrden(id: number): Observable<void> {
    return this.apiService.delete<void>(`ordenes-servicio/${id}`);
  }

  /**
   * Obtiene todas las marcas disponibles para órdenes de servicio
   */
  obtenerMarcas(): Observable<Marca[]> {
    return this.apiService.get<Marca[]>('/marcas');
  }

  /**
   * Crea una nueva marca
   */
  crearMarca(nombreMarca: string): Observable<Marca> {
    const nuevaMarca = {
      marca: nombreMarca.trim(),
      activa: true
    };
    return this.apiService.post<Marca>('/marcas', nuevaMarca).pipe(
      tap((marcaCreada) => {
        // Actualizar la lista local de marcas
        const marcasActuales = this.marcasSubject.value;
        this.marcasSubject.next([...marcasActuales, marcaCreada]);
      })
    );
  }

  /**
   * Obtiene todos los repuestos disponibles
   */
  obtenerRepuestos(): Observable<Repuesto[]> {
    return this.apiService.get<Repuesto[]>('repuestos');
  }

  /**
   * Obtiene todos los usuarios/técnicos
   */
  obtenerTecnicos(): Observable<Usuario[]> {
    return this.apiService.get<Usuario[]>('usuarios');
  }

  /**
   * Obtiene modelos por marca
   */
  obtenerModelosPorMarca(marcaId: number): Observable<any> {
    return this.apiService.get<any>(`modelos/marca/${marcaId}`);
  }

  /**
   * Crea un nuevo modelo
   */
  crearModelo(marcaId: number, nombreModelo: string): Observable<any> {
    const nuevoModelo = {
      marca_id: marcaId,
      modelo: nombreModelo.trim()
    };
    return this.apiService.post<any>('modelos', nuevoModelo);
  }

  /**
   * Upsert de marca (crear si no existe)
   */
  upsertMarca(nombreMarca: string): Observable<Marca> {
    const marca = {
      marca: nombreMarca.trim(),
      activa: true
    };
    return this.apiService.post<Marca>('marcas/upsert', marca);
  }

  /**
   * Genera un código único para una nueva orden
   */
  generarCodigoOrden(): string {
    const fecha = new Date();
    const año = fecha.getFullYear().toString().slice(-2);
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const dia = fecha.getDate().toString().padStart(2, '0');
    const hora = fecha.getHours().toString().padStart(2, '0');
    const minuto = fecha.getMinutes().toString().padStart(2, '0');
    const segundo = fecha.getSeconds().toString().padStart(2, '0');
    
    return `OS${año}${mes}${dia}-${hora}${minuto}${segundo}`;
  }

  /**
   * Calcula el total de una orden
   */
  calcularTotal(orden: OrdenServicio): number {
    let total = this.utilsService.toNumber(orden.costo_reparacion);
    
    if (orden.repuestos && orden.repuestos.length > 0) {
      total += orden.repuestos.reduce((sum, repuesto) => sum + repuesto.subtotal, 0);
    }
    
    return total;
  }

  /**
   * Actualiza el estado local de las órdenes
   */
  actualizarOrdenesLocales(ordenes: OrdenServicio[]): void {
    this.ordenesSubject.next(ordenes);
  }

  /**
   * Agrega una nueva orden al estado local
   */
  agregarOrdenLocal(orden: OrdenServicio): void {
    const ordenesActuales = this.ordenesSubject.value;
    this.ordenesSubject.next([orden, ...ordenesActuales]);
  }

  /**
   * Actualiza una orden en el estado local
   */
  actualizarOrdenLocal(ordenActualizada: OrdenServicio): void {
    const ordenesActuales = this.ordenesSubject.value;
    const index = ordenesActuales.findIndex(o => o.id === ordenActualizada.id);
    
    if (index !== -1) {
      ordenesActuales[index] = ordenActualizada;
      this.ordenesSubject.next([...ordenesActuales]);
    }
  }

  /**
   * Elimina una orden del estado local
   */
  eliminarOrdenLocal(id: number): void {
    const ordenesActuales = this.ordenesSubject.value;
    const ordenesFiltradas = ordenesActuales.filter(o => o.id !== id);
    this.ordenesSubject.next(ordenesFiltradas);
  }

  /**
   * Carga los datos maestros (marcas, repuestos, técnicos)
   */
  cargarDatosMaestros(): void {
    this.obtenerMarcas().subscribe({
      next: (marcas) => {
        this.marcasSubject.next(marcas);
      },
      error: (error) => {
        // Error silencioso para marcas
      }
    });

    this.obtenerRepuestos().subscribe({
      next: (repuestos) => {
        console.log('Repuestos cargados:', repuestos);
        this.repuestosSubject.next(repuestos);
      },
      error: (error) => {
        console.error('Error al cargar repuestos:', error);
      }
    });

    this.obtenerTecnicos().subscribe({
      next: (tecnicos) => {
        console.log('Técnicos cargados:', tecnicos);
        this.tecnicosSubject.next(tecnicos);
      },
      error: (error) => {
        console.error('Error al cargar técnicos:', error);
      }
    });
  }

  /**
   * Obtiene el nombre del estado en español
   */
  obtenerNombreEstado(estado: EstadoOrden): string {
    const nombres: Record<EstadoOrden, string> = {
      'PENDIENTE': 'Pendiente',
      'EN_DIAGNOSTICO': 'En Diagnóstico',
      'EN_REPARACION': 'En Reparación',
      'ESPERANDO_REPUESTOS': 'Esperando Repuestos',
      'LISTO_PARA_ENTREGA': 'Listo para Entrega',
      'ENTREGADO': 'Entregado',
      'CANCELADO': 'Cancelado'
    };
    
    return nombres[estado] || estado;
  }

  /**
   * Obtiene el color del estado para la UI
   */
  obtenerColorEstado(estado: EstadoOrden): string {
    const colores: Record<EstadoOrden, string> = {
      'PENDIENTE': 'warning',
      'EN_DIAGNOSTICO': 'primary',
      'EN_REPARACION': 'secondary',
      'ESPERANDO_REPUESTOS': 'tertiary',
      'LISTO_PARA_ENTREGA': 'success',
      'ENTREGADO': 'success',
      'CANCELADO': 'danger'
    };
    
    return colores[estado] || 'medium';
  }

  /**
   * Cambia el estado de reparación de una orden
   * Endpoint: PATCH /ordenes-servicio/:id/estado-reparacion
   */
  cambiarEstadoReparacion(id: number, nuevoEstado: string, observaciones?: string): Observable<Partial<OrdenServicio>> {
    const payload = {
      estado_reparacion: nuevoEstado,
      ...(observaciones && { observaciones })
    };
    
    return this.apiService.patch<Partial<OrdenServicio>>(`ordenes-servicio/${id}/estado-reparacion`, payload);
  }
}
