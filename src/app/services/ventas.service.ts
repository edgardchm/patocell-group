import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ItemVenta {
  sku: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
}

export interface Venta {
  numero_boleta: string;
  fecha: string;
  vendedor: string;
  forma_pago: string;
  total: number;
  monto_recibido: number;
  vuelto: number;
  items: ItemVenta[];
}

// Interfaz para las ventas del backend (GET)
export interface VentaBackend {
  id: number;
  numero_boleta: string;
  fecha: string;
  vendedor: string;
  forma_pago: string;
  total: string;
  monto_recibido: string;
  vuelto: string;
  items: ItemVentaBackend[];
  total_items: string;
}

// Interfaz para la respuesta del historial de ventas
export interface HistorialVentasResponse {
  ventas: VentaBackend[];
  paginacion: {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
  };
  filtros: {
    ordenar_por: string;
    orden: string;
  };
  estadisticas: {
    total_ventas: number;
    total_ingresos: number;
    promedio_venta: number;
    venta_minima: number;
    venta_maxima: number;
    total_vendedores: number;
  };
  top_vendedores: Array<{
    vendedor: string;
    total_ventas: string;
    total_ventas_monto: string;
  }>;
  formas_pago: Array<{
    forma_pago: string;
    total_ventas: string;
    total_monto: string;
  }>;
}

export interface ItemVentaBackend {
  sku: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

@Injectable({
  providedIn: 'root'
})
export class VentasService {
  private apiUrl = environment.API_ENDPOINTS.VENTAS;

  constructor(private http: HttpClient) { }

  /**
   * Registra una nueva venta en el backend
   * @param venta Objeto con los datos de la venta
   * @returns Observable con la respuesta del backend
   */
  registrarVenta(venta: Venta): Observable<any> {
    return this.http.post(this.apiUrl, venta);
  }

  /**
   * Obtiene todas las ventas del backend
   * @returns Observable con la lista de ventas
   */
  obtenerVentas(): Observable<VentaBackend[]> {
    return this.http.get<VentaBackend[]>(this.apiUrl);
  }

  /**
   * Obtiene el historial completo de ventas con estadísticas
   * @returns Observable con el historial completo de ventas
   */
  obtenerHistorialVentas(): Observable<HistorialVentasResponse> {
    return this.http.get<HistorialVentasResponse>(environment.API_ENDPOINTS.VENTAS_HISTORIAL);
  }

  /**
   * Calcula el total de ventas del día actual
   * @returns Observable con el total de ventas del día
   */
  obtenerTotalVentasHoy(): Observable<number> {
    return new Observable(observer => {
      this.obtenerVentas().subscribe({
        next: (ventas) => {
          const hoy = new Date();
          const totalHoy = ventas
            .filter(venta => {
              const fechaVenta = new Date(venta.fecha);
              return fechaVenta.toDateString() === hoy.toDateString();
            })
            .reduce((total, venta) => {
              const totalVenta = parseFloat(venta.total);
              return total + totalVenta;
            }, 0);
          
          observer.next(totalHoy);
          observer.complete();
        },
        error: (error) => {
          console.error('Error al obtener ventas del día:', error);
          observer.next(0);
          observer.complete();
        }
      });
    });
  }
} 