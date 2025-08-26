# Sistema de Órdenes de Servicio Técnico

Este módulo implementa un sistema completo de gestión de órdenes de servicio técnico para la aplicación Patocell Group.

## Características Principales

### 1. Lista de Órdenes de Servicio
- **Vista de tabla** con paginación mostrando información clave de cada orden
- **Filtros avanzados** por estado, fecha, técnico, marca y búsqueda por texto
- **Acciones rápidas** para ver, editar, cambiar estado y eliminar órdenes
- **Diseño responsive** que se adapta a diferentes tamaños de pantalla

### 2. Formulario de Creación/Edición
- **Información del cliente**: nombre, teléfono, correo electrónico
- **Información del equipo**: marca, modelo, tipo, estado y diagnóstico
- **Verificaciones técnicas**: checklist de verificaciones del equipo
- **Fallas reportadas**: gestión de fallas con prioridad y estado
- **Repuestos utilizados**: selección y gestión de repuestos con costos
- **Costos y totales**: cálculo automático de costos totales
- **Asignación de técnico**: selección del técnico responsable
- **Subida de fotos**: gestión de imágenes del equipo

### 3. Vista de Detalle
- **Información completa** de la orden en secciones organizadas
- **Cambio de estado** con observaciones opcionales
- **Galería de fotos** con vista modal
- **Historial de cambios** y estado actual
- **Acciones de edición** cuando sea permitido

## Estructura de Archivos

```
src/app/ordenes-servicio/
├── models/
│   └── orden-servicio.model.ts          # Interfaces y tipos TypeScript
├── services/
│   └── ordenes-servicio.service.ts      # Servicio principal de la API
├── ordenes-servicio-list/               # Componente de lista
│   ├── ordenes-servicio-list.component.ts
│   ├── ordenes-servicio-list.component.html
│   └── ordenes-servicio-list.component.scss
├── orden-servicio-form/                 # Componente de formulario
│   ├── orden-servicio-form.component.ts
│   ├── orden-servicio-form.component.html
│   └── orden-servicio-form.component.scss
├── orden-servicio-detail/               # Componente de detalle
│   ├── orden-servicio-detail.component.ts
│   ├── orden-servicio-detail.component.html
│   └── orden-servicio-detail.component.scss
└── README.md                            # Este archivo
```

## Modelos de Datos

### OrdenServicio
```typescript
interface OrdenServicio {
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
  estado: EstadoOrden;
  verificaciones?: VerificacionEquipo[];
  fallas?: Falla[];
  repuestos?: RepuestoOrden[];
  fotos?: FotoOrden[];
  observaciones?: string;
  fecha_entrega_estimada?: string;
  fecha_entrega_real?: string;
}
```

### Estados de Orden
- `PENDIENTE` - Orden recién creada
- `EN_DIAGNOSTICO` - En proceso de diagnóstico
- `EN_REPARACION` - En proceso de reparación
- `ESPERANDO_REPUESTOS` - Esperando repuestos
- `LISTO_PARA_ENTREGA` - Reparación completada
- `ENTREGADO` - Equipo entregado al cliente
- `CANCELADO` - Orden cancelada

## Endpoints de API

El sistema utiliza los siguientes endpoints del backend:

- `GET /ordenes-servicio` - Lista todas las órdenes con filtros y paginación
- `POST /ordenes-servicio` - Crea una nueva orden de servicio
- `GET /ordenes-servicio/:id` - Obtiene una orden específica
- `PUT /ordenes-servicio/:id` - Actualiza una orden existente
- `PUT /ordenes-servicio/:id/estado` - Cambia el estado de una orden
- `DELETE /ordenes-servicio/:id` - Elimina una orden (solo si está pendiente)
- `GET /marcas` - Lista todas las marcas disponibles
- `GET /repuestos` - Lista todos los repuestos disponibles
- `GET /usuarios` - Lista todos los usuarios/técnicos

## Funcionalidades Técnicas

### Gestión de Estado
- **Reactive Forms** para formularios complejos
- **Validación en tiempo real** con mensajes de error
- **Cálculos automáticos** de costos y totales
- **Gestión de archivos** para subida de fotos

### UX/UI
- **Diseño moderno** con Ionic y CSS personalizado
- **Responsive design** para móviles y tablets
- **Animaciones suaves** y transiciones
- **Iconografía consistente** con Ionic Icons
- **Colores semánticos** para estados y prioridades

### Performance
- **Lazy loading** de componentes
- **Debounce** en búsquedas
- **Paginación** para listas grandes
- **Caché local** de datos maestros

## Uso del Sistema

### 1. Crear Nueva Orden
1. Navegar a "Órdenes de Servicio" en el menú principal
2. Hacer clic en "Crear Nueva Orden de Servicio"
3. Completar todos los campos requeridos
4. Agregar verificaciones técnicas y fallas reportadas
5. Seleccionar repuestos si es necesario
6. Subir fotos del equipo
7. Guardar la orden

### 2. Gestionar Órdenes Existentes
1. Usar filtros para encontrar órdenes específicas
2. Ver detalles completos de cada orden
3. Cambiar estados según el progreso
4. Editar información cuando sea necesario
5. Agregar observaciones y actualizaciones

### 3. Seguimiento de Estados
- **Pendiente** → **En Diagnóstico** → **En Reparación** → **Listo para Entrega** → **Entregado**
- Estados intermedios como "Esperando Repuestos" según sea necesario
- Cancelación de órdenes en estado pendiente

## Configuración

### Rutas
Las rutas están configuradas en `app.routes.ts`:
- `/ordenes-servicio` - Lista principal
- `/ordenes-servicio/nueva` - Crear nueva orden
- `/ordenes-servicio/:id` - Ver detalle de orden
- `/ordenes-servicio/editar/:id` - Editar orden existente

### Permisos
- Todas las rutas requieren autenticación (`AuthGuard`)
- No hay restricciones adicionales de rol implementadas

## Personalización

### Colores y Temas
Los colores se pueden personalizar modificando las variables CSS en cada componente:
```scss
:host {
  --primary-color: #3880ff;
  --success-color: #2dd36f;
  --warning-color: #ffc409;
  --danger-color: #eb445a;
  // ... más variables
}
```

### Validaciones
Las validaciones de formulario se pueden modificar en el componente `OrdenServicioFormComponent`:
```typescript
this.ordenForm = this.fb.group({
  cliente_nombre: ['', Validators.required],
  cliente_correo: ['', [Validators.required, Validators.email]],
  // ... más campos
});
```

## Mantenimiento

### Agregar Nuevos Campos
1. Actualizar la interfaz `OrdenServicio` en el modelo
2. Agregar el campo al formulario en `OrdenServicioFormComponent`
3. Actualizar las vistas HTML correspondientes
4. Modificar el servicio si es necesario

### Agregar Nuevos Estados
1. Actualizar el tipo `EstadoOrden`
2. Agregar el estado a `estadosDisponibles` en los componentes
3. Actualizar los métodos de color y nombre
4. Modificar la lógica de transiciones si es necesario

## Dependencias

- **Angular 17+** - Framework principal
- **Ionic 7+** - Componentes de UI
- **RxJS** - Manejo de observables y streams
- **Angular Forms** - Formularios reactivos y template-driven

## Notas de Desarrollo

- El sistema está diseñado para ser extensible y mantenible
- Se siguen las mejores prácticas de Angular e Ionic
- El código está documentado y es fácil de entender
- Se implementan patrones de diseño consistentes
- La interfaz es intuitiva para técnicos de servicio

## Próximas Mejoras

- [ ] Implementar notificaciones push para cambios de estado
- [ ] Agregar sistema de comentarios y seguimiento temporal
- [ ] Implementar reportes y estadísticas
- [ ] Agregar funcionalidad de impresión de órdenes
- [ ] Integrar con sistema de inventario en tiempo real
- [ ] Agregar funcionalidad de búsqueda avanzada
- [ ] Implementar sistema de plantillas para órdenes comunes
