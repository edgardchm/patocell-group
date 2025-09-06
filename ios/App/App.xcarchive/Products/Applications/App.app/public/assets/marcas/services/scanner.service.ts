import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { API_CONFIG } from '../../../app/config/api.config';
import { map } from 'rxjs/operators';

export interface ProductoScanner {
  id: number;
  sku: string;
  nombre: string;
  marca_id?: number | null;
  tipo_id?: number | null;
  precio_cliente: string;
  precio_mayorista: string;
  marca?: string | null;
  tipo?: string | null;
}

export interface ProductosResponse {
  total: number;
  productos: ProductoScanner[];
}

export interface ScannerResponse {
  success: boolean;
  data?: ProductoScanner;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ScannerService {

  constructor(private apiService: ApiService) { }

  /**
   * Busca un producto por SKU
   * @param sku - El código SKU del producto
   * @returns Observable con la información del producto
   */
  buscarProductoPorSKU(sku: string): Observable<ProductosResponse> {
    return this.apiService.get<ProductoScanner>(`${API_CONFIG.DATA.PRODUCTOS_SKU}/${sku}`).pipe(
      map(producto => ({
        total: 1,
        productos: [producto]
      }))
    );
  }

  /**
   * Busca productos por SKU o nombre del producto
   * @param termino - El término de búsqueda (SKU o nombre)
   * @returns Observable con la lista de productos encontrados
   */
  buscarProductoPorSKUoNombre(termino: string): Observable<ProductosResponse> {
    // Si el término parece ser un SKU (solo números y letras), buscar por SKU
    if (this.esSKU(termino)) {
      return this.buscarProductoPorSKU(termino);
    } else {
      // Si no parece ser un SKU, buscar por nombre
      return this.buscarProductoPorNombre(termino);
    }
  }

  /**
   * Busca un producto por nombre
   * @param nombre - El nombre del producto
   * @returns Observable con la lista de productos encontrados
   */
  buscarProductoPorNombre(nombre: string): Observable<ProductosResponse> {
    return this.apiService.get<ProductosResponse>(`${API_CONFIG.DATA.PRODUCTOS_SKU}/nombre?q=${encodeURIComponent(nombre)}`);
  }

  /**
   * Determina si un término parece ser un SKU
   * @param termino - El término a evaluar
   * @returns true si parece ser un SKU
   */
  private esSKU(termino: string): boolean {
    // Un SKU típicamente contiene solo letras, números y guiones
    // y tiene una longitud específica
    const skuPattern = /^[A-Za-z0-9\-_]+$/;
    return skuPattern.test(termino) && termino.length >= 3;
  }

  /**
   * Valida si un SKU tiene el formato correcto
   * @param sku - El código SKU a validar
   * @returns true si el formato es válido
   */
  validarFormatoSKU(sku: string): boolean {
    // Validación básica: debe ser un string no vacío
    return sku ? sku.trim().length > 0 : false;
  }

  /**
   * Limpia el SKU de caracteres no deseados
   * @param sku - El código SKU a limpiar
   * @returns El SKU limpio
   */
  limpiarSKU(sku: string): string {
    return sku.trim().replace(/[^\w\d]/g, '');
  }
} 