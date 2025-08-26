export interface OrdenServicio {
  id?: number;
  codigo_orden: string;
  fecha_ingreso: string;
  cliente_nombre: string;
  cliente_telefono: string;
  cliente_correo: string;
  marca: string;
  modelo: string;
  tipo_equipo: string;
  estado_equipo: string;
  diagnostico: string;
  total: number;
  anticipo: number;
  costo_reparacion: number;
  tecnico_id?: number;
  tecnico_nombre?: string;
  estado: EstadoOrden;
  verificaciones?: VerificacionEquipo[];
  fallas?: Falla[];
  repuestos?: RepuestoOrden[];
  fotos?: FotoOrden[];
  observaciones?: string;
  fecha_entrega_estimada?: string;
  fecha_entrega_real?: string;
}

export interface VerificacionEquipo {
  id?: number;
  tipo: string;
  estado: boolean;
  observaciones?: string;
}

export interface Falla {
  id?: number;
  descripcion: string;
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';
  estado: 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTA';
}

export interface RepuestoOrden {
  id?: number;
  repuesto_id: number;
  repuesto_nombre?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface FotoOrden {
  id?: number;
  url: string;
  descripcion?: string;
  fecha: string;
}

export type EstadoOrden = 
  | 'PENDIENTE'
  | 'EN_DIAGNOSTICO'
  | 'EN_REPARACION'
  | 'ESPERANDO_REPUESTOS'
  | 'LISTO_PARA_ENTREGA'
  | 'ENTREGADO'
  | 'CANCELADO';

export interface Marca {
  id: number;
  marca: string; // Campo real de la API
}

export interface Repuesto {
  id: number;
  nombre: string;
  tipo: string;
  precio: number;
  stock: number;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

export interface FiltroOrdenes {
  estado?: EstadoOrden;
  fecha_desde?: string;
  fecha_hasta?: string;
  tecnico_id?: number;
  marca?: string;
  termino_busqueda?: string;
}

export interface Paginacion {
  pagina: number;
  elementos_por_pagina: number;
  total_elementos: number;
  total_paginas: number;
}

export interface RespuestaOrdenes {
  ordenes: OrdenServicio[];
  paginacion: Paginacion;
}
