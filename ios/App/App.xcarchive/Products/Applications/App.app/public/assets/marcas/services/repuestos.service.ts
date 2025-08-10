import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HttpService } from './http.service';

export interface RepuestoType {
  id: number;
  nombre: string;
}

export interface Marca {
  id: number;
  marca: string;
  tipo_repuesto: string;
}

export interface RepuestoDetalle {
  id: number;
  nombre: string;
  precio_mayor: string;
  precio_cliente: string;
  stock: number;
}

export interface Repuesto {
  id: number;
  name: string;
  type: string;
  price: number;
  available: boolean;
  brand: string;
  brandLogo: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CreateRepuestoRequest {
  nombre: string;
}

export interface CreateRepuestoMarcaRequest {
  nombre: string;
  descripcion: string;
  precio: number;
  precio_mayor: number;
  precio_cliente: number;
  tipo_repuesto_id: number;
  marca_id: number;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class RepuestosService {

  constructor(private httpService: HttpService) { }

  getRepuestosTypes(): Observable<RepuestoType[]> {
    return this.httpService.get<RepuestoType[]>(environment.URLs.REPUESTOS);
  }

  /**
   * Obtiene los tipos de repuestos usando el endpoint GET /repuestos
   * @returns Observable con la lista de tipos de repuestos
   */
  getTiposRepuestos(): Observable<RepuestoType[]> {
    return this.httpService.get<RepuestoType[]>('https://backend-login-production-8683.up.railway.app/repuestos');
  }

  getMarcasPorTipo(tipoId: number): Observable<Marca[]> {
    return this.httpService.get<Marca[]>(`${environment.URLs.MARCAS_POR_TIPO}/${tipoId}`);
  }

  /**
   * Obtiene las marcas por tipo de repuesto usando el endpoint GET /marcas-por-tipo/:tipoRepuestoId
   * @param tipoRepuestoId - ID del tipo de repuesto
   * @returns Observable con la lista de marcas
   */
  getMarcasPorTipoRepuesto(tipoRepuestoId: number): Observable<Marca[]> {
    return this.httpService.get<Marca[]>(`https://backend-login-production-8683.up.railway.app/marcas-por-tipo/${tipoRepuestoId}`);
  }

  getRepuestosPorMarcaTipo(marcaId: number, tipoId: number): Observable<RepuestoDetalle[]> {
    return this.httpService.get<RepuestoDetalle[]>(`${environment.URLs.REPUESTOS_POR_MARCA_TIPO}/${marcaId}/${tipoId}`);
  }

  /**
   * Consulta repuestos por tipo y marca usando el endpoint GET /repuestos/:tipoRepuestoId/:marcaId
   * @param tipoRepuestoId - ID del tipo de repuesto
   * @param marcaId - ID de la marca
   * @returns Observable con la lista de repuestos
   */
  getRepuestosPorTipoMarca(tipoRepuestoId: number, marcaId: number): Observable<RepuestoDetalle[]> {
    return this.httpService.get<RepuestoDetalle[]>(`https://backend-login-production-8683.up.railway.app/repuestos/${tipoRepuestoId}/${marcaId}`);
  }

  createRepuesto(nombre: string): Observable<any> {
    const body: CreateRepuestoRequest = { nombre: nombre };
    return this.httpService.post(environment.URLs.REPUESTOS, body);
  }

  createRepuestoMarca(repuestoData: CreateRepuestoMarcaRequest): Observable<any> {
    return this.httpService.post('https://backend-login-production-8683.up.railway.app/repuestos-marca', repuestoData);
  }

  deleteRepuesto(id: number): Observable<any> {
    return this.httpService.delete(`${environment.URLs.REPUESTOS}/${id}`);
  }

  // Método para obtener información de la plataforma
  getPlatformInfo(): string {
    return this.httpService.getPlatformInfo();
  }
} 