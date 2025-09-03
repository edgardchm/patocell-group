# Módulo de Gestión de Productos

Este módulo proporciona una interfaz completa para gestionar productos en la aplicación Patocell Group.

## Funcionalidades

### 📊 Gestión de Productos
- **Lista paginada** de productos con filtros avanzados
- **Búsqueda en tiempo real** por SKU o nombre
- **Ordenamiento** por múltiples campos (nombre, SKU, precio, stock)
- **Estadísticas** del inventario en tiempo real

### ✏️ Operaciones CRUD
- **Crear** nuevos productos
- **Editar** productos existentes
- **Eliminar** productos con confirmación
- **Validación** de formularios en tiempo real

### 📦 Gestión de Stock
- **Agregar** stock a productos existentes
- **Quitar** stock del inventario
- **Establecer** stock específico
- **Vista previa** del resultado antes de confirmar

### 🔍 Filtros y Búsqueda
- Búsqueda por texto con debounce de 500ms
- Filtros por marca y tipo de producto
- Paginación configurable
- Ordenamiento ascendente/descendente

## Estructura del Módulo

```
gestionar-productos/
├── gestionar-productos.component.ts          # Componente principal
├── gestionar-productos.component.html        # Template principal
├── gestionar-productos.component.scss        # Estilos principales
├── gestionar-productos.component.spec.ts     # Pruebas unitarias
├── producto-form/                            # Formulario de productos
│   ├── producto-form.component.ts
│   ├── producto-form.component.html
│   └── producto-form.component.scss
├── stock-modal/                              # Modal de gestión de stock
│   ├── stock-modal.component.ts
│   ├── stock-modal.component.html
│   └── stock-modal.component.scss
├── gestionar-productos.module.ts             # Módulo Angular
├── gestionar-productos-routing.module.ts     # Configuración de rutas
└── index.ts                                  # Exportaciones
```

## Componentes

### GestionarProductosComponent
Componente principal que maneja la lista de productos, filtros y operaciones principales.

**Características:**
- Gestión de estado con BehaviorSubject
- Búsqueda con debounce
- Paginación
- Ordenamiento
- Estadísticas en tiempo real

### ProductoFormComponent
Modal para crear y editar productos con validación completa.

**Campos del formulario:**
- Nombre del producto (requerido, min 3 caracteres)
- Descripción (requerido, min 10 caracteres)
- SKU (requerido, min 3 caracteres)
- Precio de venta (requerido, min 0)
- Precio por mayor (opcional, min 0)
- Precio para cliente (requerido, min 0)
- Stock inicial (requerido, min 0)
- Marca (requerido)
- Tipo de producto (requerido)

### StockModalComponent
Modal para gestionar el stock de productos existentes.

**Operaciones disponibles:**
- **Agregar**: Suma cantidad al stock actual
- **Quitar**: Resta cantidad del stock actual (con validación)
- **Setear**: Establece un nuevo valor de stock

## Servicios

### ProductosService
Servicio que maneja todas las operaciones con la API de productos.

**Métodos principales:**
- `getProductos(filtros)`: Obtiene productos con filtros y paginación
- `getProducto(id)`: Obtiene un producto específico
- `crearProducto(producto)`: Crea un nuevo producto
- `actualizarProducto(id, producto)`: Actualiza un producto existente
- `eliminarProducto(id)`: Elimina un producto
- `actualizarStock(id, stockUpdate)`: Actualiza el stock de un producto
- `buscarProductos(busqueda)`: Búsqueda por SKU o nombre
- `getTotalProductos()`: Obtiene el total de productos

## Modelos de Datos

### Producto
```typescript
interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  sku: string;
  precio: number;
  precio_mayor: number;
  precio_cliente: number;
  stock: number;
  marca_id: number;
  tipo_id: number;
  fecha_creacion?: Date;
  fecha_actualizacion?: Date;
  marca_nombre?: string;
  tipo_nombre?: string;
}
```

### ProductoFiltros
```typescript
interface ProductoFiltros {
  pagina?: number;
  por_pagina?: number;
  busqueda?: string;
  marca_id?: number;
  tipo_id?: number;
  ordenar_por?: string;
  orden?: 'asc' | 'desc';
}
```

### StockUpdate
```typescript
interface StockUpdate {
  stock: number;
  operacion: 'agregar' | 'quitar' | 'setear';
}
```

## Endpoints de la API

**Base URL:** `https://backend-login-production-8683.up.railway.app`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/productos` | Listar productos con filtros y paginación |
| GET | `/productos/:id` | Obtener producto específico |
| POST | `/productos` | Crear nuevo producto |
| PUT | `/productos/:id` | Actualizar producto |
| DELETE | `/productos/:id` | Eliminar producto |
| PATCH | `/productos/:id/stock` | Actualizar stock |
| GET | `/productos/buscar/:busqueda` | Búsqueda por SKU/nombre |
| GET | `/productos/total` | Obtener total de productos |

## Uso

### 1. Importar el módulo
```typescript
import { GestionarProductosModule } from './gestionar-productos/gestionar-productos.module';

@NgModule({
  imports: [
    GestionarProductosModule,
    // ... otros módulos
  ]
})
export class AppModule { }
```

### 2. Navegar a la ruta
```typescript
this.router.navigate(['/gestionar-productos']);
```

### 3. Usar el servicio
```typescript
constructor(private productosService: ProductosService) {}

// Obtener productos
this.productosService.getProductos().subscribe(response => {
  console.log(response.productos);
});

// Crear producto
this.productosService.crearProducto(nuevoProducto).subscribe(producto => {
  console.log('Producto creado:', producto);
});
```

## Características Técnicas

### 🚀 Performance
- **Lazy loading** del módulo
- **Debounce** en búsquedas (500ms)
- **Paginación** para listas grandes
- **Caché** de estado con BehaviorSubject

### 📱 Responsive Design
- Diseño adaptativo para móviles y tablets
- Tabla con scroll horizontal en dispositivos pequeños
- Botones de acción optimizados para touch

### 🎨 UI/UX
- **Material Design** con Ionic
- **Animaciones** suaves y transiciones
- **Estados de carga** y feedback visual
- **Validación** en tiempo real
- **Mensajes de error** claros y contextuales

### 🔒 Seguridad
- **Validación** de formularios en frontend y backend
- **Sanitización** de datos de entrada
- **Manejo de errores** robusto
- **Confirmaciones** para operaciones destructivas

## Pruebas

El módulo incluye pruebas unitarias básicas para el componente principal:

```bash
ng test gestionar-productos
```

## Dependencias

- **Angular**: ^15.0.0
- **Ionic**: ^7.0.0
- **RxJS**: ^7.0.0
- **Angular Forms**: ReactiveFormsModule

## Contribución

Para contribuir al módulo:

1. Sigue las convenciones de código establecidas
2. Agrega pruebas para nuevas funcionalidades
3. Actualiza la documentación según sea necesario
4. Verifica que el código funcione en dispositivos móviles

## Licencia

Este módulo es parte de la aplicación Patocell Group y está sujeto a los términos de licencia del proyecto principal.
