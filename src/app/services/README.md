# Servicio de Ventas

## Descripción
El `VentasService` es un servicio Angular que permite registrar ventas en el backend de Railway.

## Características
- Utiliza HttpClient para comunicación HTTP
- Maneja tipos TypeScript para mejor seguridad de tipos
- Conecta con el endpoint configurado en environment: `environment.URLs.VENTAS`

## Interfaces

### ItemVenta
```typescript
interface ItemVenta {
  sku: string;           // Código SKU del producto
  descripcion: string;   // Descripción del producto
  cantidad: number;      // Cantidad vendida
  precio_unitario: number; // Precio por unidad
}
```

### Venta
```typescript
interface Venta {
  numero_boleta: string;    // Número de boleta
  fecha: string;            // Fecha y hora (formato: "2025-08-11 22:34:00")
  vendedor: string;         // Nombre del vendedor
  forma_pago: string;       // Forma de pago (ej: "Efectivo", "Tarjeta")
  total: number;            // Total de la venta
  monto_recibido: number;   // Monto recibido del cliente
  vuelto: number;           // Vuelto calculado
  items: ItemVenta[];       // Array de productos vendidos
}
```

### VentaBackend
```typescript
interface VentaBackend {
  id: number;               // ID único de la venta
  numero_boleta: string;    // Número de boleta
  fecha: string;            // Fecha en formato ISO
  vendedor: string;         // Nombre del vendedor
  forma_pago: string;       // Forma de pago
  total: string;            // Total como string (formato del backend)
  monto_recibido: string;   // Monto recibido como string
  vuelto: string;           // Vuelto como string
  items: ItemVentaBackend[]; // Array de productos vendidos
}
```

### ItemVentaBackend
```typescript
interface ItemVentaBackend {
  sku: string;              // Código SKU del producto
  descripcion: string;      // Descripción del producto
  cantidad: number;         // Cantidad vendida
  precio_unitario: number;  // Precio por unidad
  subtotal: number;         // Subtotal del item
}
```

## Métodos

### registrarVenta(venta: Venta): Observable<any>
Registra una nueva venta en el backend mediante POST.

**Parámetros:**
- `venta`: Objeto Venta con todos los datos de la venta

**Retorna:**
- Observable que emite la respuesta del backend

### obtenerVentas(): Observable<VentaBackend[]>
Obtiene todas las ventas del backend mediante GET.

**Retorna:**
- Observable que emite un array de ventas del backend

### obtenerTotalVentasHoy(): Observable<number>
Calcula el total de ventas del día actual.

**Retorna:**
- Observable que emite el total de ventas del día (number)

## Uso en Componentes

### Registrar una venta
```typescript
import { VentasService, Venta } from './services/ventas.service';

constructor(private ventasService: VentasService) {}

// Ejemplo de uso
const venta: Venta = {
  numero_boleta: "10028",
  fecha: "2025-08-11 22:34:00",
  vendedor: "Prueba Patocell",
  forma_pago: "Efectivo",
  total: 65000,
  monto_recibido: 80000,
  vuelto: 15000,
  items: [
    {
      sku: "820650859526",
      descripcion: "Elite Trainer Box Scarlet & Violet Surging Sparks",
      cantidad: 1,
      precio_unitario: 65000
    }
  ]
};

this.ventasService.registrarVenta(venta).subscribe({
  next: (response) => {
    console.log('Venta registrada:', response);
  },
  error: (error) => {
    console.error('Error:', error);
  }
});
```

### Obtener total de ventas del día (Dashboard)
```typescript
import { VentasService } from './services/ventas.service';

constructor(private ventasService: VentasService) {}

ngOnInit() {
  this.cargarVentasDelDia();
}

cargarVentasDelDia() {
  this.ventasService.obtenerTotalVentasHoy().subscribe({
    next: (total) => {
      this.stats.ventasHoy = total;
    },
    error: (error) => {
      console.error('Error al cargar ventas:', error);
      this.stats.ventasHoy = 0;
    }
  });
}
```

## Endpoint del Backend
- **URL**: Configurada en `environment.URLs.VENTAS`
- **Valor por defecto**: `https://backend-login-production-8683.up.railway.app/ventas`
- **Método**: POST
- **Content-Type**: application/json
- **Body**: Objeto Venta en formato JSON

## Manejo de Errores
El servicio incluye manejo de errores que permite:
- Logging de errores en consola
- Continuar con el flujo local en caso de fallo del backend
- Mensajes informativos para el usuario 