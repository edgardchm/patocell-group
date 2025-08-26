import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { ApiService } from './api.service';
import { 
  OrdenServicio, 
  Marca, 
  Repuesto, 
  Usuario, 
  FiltroOrdenes, 
  RespuestaOrdenes,
  EstadoOrden 
} from '../models/orden-servicio.model';

@Injectable({
  providedIn: 'root'
})
export class OrdenesServicioService {
  private ordenesSubject = new BehaviorSubject<OrdenServicio[]>([]);
  private marcasSubject = new BehaviorSubject<Marca[]>([]);
  private repuestosSubject = new BehaviorSubject<Repuesto[]>([]);
  private tecnicosSubject = new BehaviorSubject<Usuario[]>([]);

  constructor(private apiService: ApiService) {}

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
   * Obtiene una orden específica por ID
   */
  obtenerOrdenPorId(id: number): Observable<OrdenServicio> {
    return this.apiService.get<OrdenServicio>(`ordenes-servicio/${id}`);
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
    let total = orden.costo_reparacion || 0;
    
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
    console.log('Cargando datos maestros...');
    
    this.obtenerMarcas().subscribe({
      next: (marcas) => {
        console.log('Marcas cargadas:', marcas);
        this.marcasSubject.next(marcas);
      },
      error: (error) => {
        console.error('Error al cargar marcas:', error);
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
}
