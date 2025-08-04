import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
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

@Injectable({
  providedIn: 'root'
})
export class RepuestosService {

  constructor(private httpService: HttpService) { }

  getRepuestosTypes(): Observable<RepuestoType[]> {
    return this.httpService.get<RepuestoType[]>(environment.URLs.REPUESTOS);
  }

  getMarcasPorTipo(tipoId: number): Observable<Marca[]> {
    return this.httpService.get<Marca[]>(`${environment.URLs.MARCAS_POR_TIPO}/${tipoId}`);
  }

  getRepuestosPorMarcaTipo(marcaId: number, tipoId: number): Observable<RepuestoDetalle[]> {
    return this.httpService.get<RepuestoDetalle[]>(`${environment.URLs.REPUESTOS_POR_MARCA_TIPO}/${marcaId}/${tipoId}`);
  }

  createRepuesto(nombre: string): Observable<any> {
    const body: CreateRepuestoRequest = { nombre: nombre };
    return this.httpService.post(environment.URLs.REPUESTOS, body);
  }

  deleteRepuesto(id: number): Observable<any> {
    return this.httpService.delete(`${environment.URLs.REPUESTOS}/${id}`);
  }

  // Método para obtener información de la plataforma
  getPlatformInfo(): string {
    return this.httpService.getPlatformInfo();
  }
} 