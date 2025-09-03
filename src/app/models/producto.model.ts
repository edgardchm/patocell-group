export interface Producto {
  id?: number;
  nombre: string;
  sku: string;
  precio_cliente: number;
  precio_mayorista: number;
  stock?: number;
  marca_id: number | null;
  tipo_id: number;
  marca_nombre?: string;
  tipo_nombre?: string;
  marca?: {
    id: number;
    nombre: string;
  } | null;
  tipo?: string;
}

export interface ProductoResponse {
  productos: Producto[];
  paginacion: {
    pagina: number;
    por_pagina: number;
    total: number;
    total_paginas: number;
  };
  filtros: {
    busqueda: string;
    ordenar_por: string;
    orden: string;
  };
}

export interface ProductoFiltros {
  pagina?: number;
  por_pagina?: number;
  busqueda?: string;
  marca_id?: number;
  tipo_id?: number;
  ordenar_por?: string;
  orden?: 'asc' | 'desc';
}

export interface StockUpdate {
  stock: number;
  operacion: 'agregar' | 'quitar' | 'setear';
}
