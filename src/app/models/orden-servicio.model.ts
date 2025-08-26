export interface OrdenServicio {
  id_orden?: number;  // Campo real de la API
  id?: number;        // Mantener para compatibilidad
  codigo_orden: string;
  fecha_ingreso: string;
  cliente_nombre?: string;  // Campo opcional
  cliente?: string;         // Campo real de la API
  cliente_telefono: string;
  cliente_correo: string;
  marca: string;
  marca_nombre?: string;    // Campo adicional de la API
  modelo: string;
  tipo_equipo: string;
  tipo_equipo_nombre?: string; // Campo adicional de la API
  estado_equipo: string;
  estado_reparacion: string;
  diagnostico: string;
  total: number | string;   // Puede venir como string desde la API
  anticipo: number | string; // Puede venir como string desde la API
  costo_reparacion: number | string; // Puede venir como string desde la API
  tecnico_id?: number;
  tecnico_nombre?: string;
  tecnico?: string;         // Campo adicional de la API
  estado: EstadoOrden;
  verificaciones?: VerificacionEquipo[];
  fallas?: Falla[];
  repuestos?: RepuestoOrden[];
  fotos?: FotoOrden[];
  observaciones?: string;
  fecha_entrega_estimada?: string;
  fecha_entrega_real?: string;
  imei_serie?: string | null;  // Campo adicional de la API
  patron_contrasena?: string | null; // Campo adicional de la API
  garantia_id?: number | null; // Campo adicional de la API
}

// Interfaz para las verificaciones que vienen de la API
export interface VerificacionEquipoAPI {
  id?: number;
  orden_id?: number;
  enciende: boolean;
  bandeja_sim: boolean;
  golpes: boolean;
  humedad: boolean;
  altavoz: boolean;
  microfono: boolean;
  auricular: boolean;
  otros: boolean;
}

// Interfaz para las verificaciones en el formulario (mantiene compatibilidad)
export interface VerificacionEquipo {
  id?: number;
  tipo: string;
  estado: boolean;
  observaciones?: string;
}

// Interfaz para la respuesta completa de la API
export interface RespuestaOrdenCompleta {
  orden: OrdenServicio;
  verificaciones: VerificacionEquipoAPI[];
  fallas: Falla[];
  repuestos: RepuestoOrden[];
  fotos: FotoOrden[];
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
