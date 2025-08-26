import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  /**
   * Convierte un valor string o number a number
   */
  toNumber(value: string | number | null | undefined): number {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  /**
   * Convierte un valor string o number a string para moneda
   */
  toCurrencyString(value: string | number | null | undefined): string {
    const numValue = this.toNumber(value);
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(numValue);
  }

  /**
   * Obtiene el nombre del cliente (cliente o cliente_nombre)
   */
  getClienteNombre(orden: any): string {
    return orden?.cliente || orden?.cliente_nombre || 'Sin nombre';
  }

  /**
   * Obtiene el ID de la orden (id_orden o id)
   */
  getOrdenId(orden: any): number | undefined {
    return orden?.id_orden || orden?.id;
  }
}
