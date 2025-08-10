import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { API_CONFIG } from '../../../app/config/api.config';

export interface ProductoScanner {
  sku: string;
  nombre: string;
  marca_nombre: string;
  tipo_nombre: string;
  precio_cliente: string;
  precio_mayorista: string;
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
  buscarProductoPorSKU(sku: string): Observable<ProductoScanner> {
    return this.apiService.get<ProductoScanner>(`${API_CONFIG.DATA.PRODUCTOS_SKU}/${sku}`);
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