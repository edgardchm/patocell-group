import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ProductosResponse {
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private apiUrl = environment.API_ENDPOINTS.PRODUCTOS;

  constructor(private http: HttpClient) { }

  /**
   * Obtiene el total de productos en stock
   * @returns Observable con el total de productos
   */
  obtenerTotalProductos(): Observable<number> {
    return new Observable(observer => {
      this.http.get<ProductosResponse>(`${this.apiUrl}/total`).subscribe({
        next: (response) => {
          observer.next(response.total);
          observer.complete();
        },
        error: (error) => {
          console.error('Error al obtener total de productos:', error);
          observer.next(0);
          observer.complete();
        }
      });
    });
  }
}
