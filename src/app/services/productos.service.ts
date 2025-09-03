import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Producto, ProductoResponse, ProductoFiltros, StockUpdate } from '../models/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private apiUrl = environment.BASE_URL;
  private productosSubject = new BehaviorSubject<Producto[]>([]);
  private totalSubject = new BehaviorSubject<number>(0);
  
  public productos$ = this.productosSubject.asObservable();
  public total$ = this.totalSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Obtener productos con filtros y paginación
  getProductos(filtros: ProductoFiltros = {}): Observable<ProductoResponse> {
    let params = new HttpParams();
    
    if (filtros.pagina) params = params.set('pagina', filtros.pagina.toString());
    if (filtros.por_pagina) params = params.set('por_pagina', filtros.por_pagina.toString());
    if (filtros.busqueda) params = params.set('busqueda', filtros.busqueda);
    if (filtros.marca_id) params = params.set('marca_id', filtros.marca_id.toString());
    if (filtros.tipo_id) params = params.set('tipo_id', filtros.tipo_id.toString());
    if (filtros.ordenar_por) params = params.set('ordenar_por', filtros.ordenar_por);
    if (filtros.orden) params = params.set('orden', filtros.orden);

    return this.http.get<ProductoResponse>(`${this.apiUrl}/productos`, { params })
      .pipe(
        tap(response => {
          this.productosSubject.next(response.productos);
          this.totalSubject.next(response.paginacion?.total || 0);
        })
      );
  }

  // Obtener producto por ID
  getProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/productos/${id}`);
  }

  // Crear nuevo producto
  crearProducto(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(`${this.apiUrl}/productos`, producto)
      .pipe(
        tap(() => this.refreshProductos())
      );
  }

  // Actualizar producto
  actualizarProducto(id: number, producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.apiUrl}/productos/${id}`, producto)
      .pipe(
        tap(() => this.refreshProductos())
      );
  }

  // Eliminar producto
  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/productos/${id}`)
      .pipe(
        tap(() => this.refreshProductos())
      );
  }

  // Actualizar stock
  actualizarStock(id: number, stockUpdate: StockUpdate): Observable<Producto> {
    return this.http.patch<Producto>(`${this.apiUrl}/productos/${id}/stock`, stockUpdate)
      .pipe(
        tap(() => this.refreshProductos())
      );
  }

  // Búsqueda por SKU o nombre
  buscarProductos(busqueda: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos/buscar/${busqueda}`);
  }

  // Obtener total de productos
  getTotalProductos(): Observable<{ total: number }> {
    return this.http.get<{ total: number }>(`${this.apiUrl}/productos/total`);
  }

  // Refrescar lista de productos
  private refreshProductos(): void {
    this.getProductos().subscribe();
  }

  // Obtener productos del estado actual
  getProductosActuales(): Producto[] {
    return this.productosSubject.value;
  }

  // Obtener total del estado actual
  getTotalActual(): number {
    return this.totalSubject.value;
  }
}
