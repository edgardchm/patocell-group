# Manual de Instrucciones - Patocell Group

## Índice
1. [Introducción](#introducción)
2. [Acceso a la Aplicación](#acceso-a-la-aplicación)
3. [Roles de Usuario](#roles-de-usuario)
4. [Dashboard Principal](#dashboard-principal)
5. [Módulos de la Aplicación](#módulos-de-la-aplicación)
6. [Gestión de Órdenes de Servicio](#gestión-de-órdenes-de-servicio)
7. [Gestión de Inventario](#gestión-de-inventario)
8. [Gestión de Ventas](#gestión-de-ventas)
9. [Gestión de Clientes](#gestión-de-clientes)
10. [Gestión de Equipos](#gestión-de-equipos)
11. [Reportes y Estadísticas](#reportes-y-estadísticas)
12. [Configuración y Administración](#configuración-y-administración)
13. [Solución de Problemas](#solución-de-problemas)

---

## Introducción

**Patocell Group** es una aplicación móvil desarrollada con Ionic y Angular 18, diseñada para la gestión integral de un taller de reparación de equipos electrónicos. La aplicación permite gestionar órdenes de servicio, inventario, ventas, clientes y equipos de manera eficiente y organizada.

### Características Principales
- ✅ **Gestión completa de órdenes de servicio técnico**
- ✅ **Control de inventario y stock de productos**
- ✅ **Sistema de ventas con boletas**
- ✅ **Gestión de clientes y equipos**
- ✅ **Reportes y estadísticas en tiempo real**
- ✅ **Sistema de roles y permisos**
- ✅ **Interfaz responsive para móviles y tablets**

---

## Acceso a la Aplicación

### Inicio de Sesión
1. En la pantalla de login, ingresa tu:
   - **Correo electrónico**
   - **Contraseña**
2. Presiona **"Iniciar Sesión"**
3. Si las credenciales son correctas, serás dirigido al Dashboard

### Recuperar Contraseña
1. En la pantalla de login, presiona **"¿Olvidaste tu contraseña?"**
2. Ingresa tu correo electrónico
3. Ingresa tu nueva contraseña
4. Confirma la nueva contraseña
5. Presiona **"Cambiar Contraseña"**

---

## Roles de Usuario

La aplicación maneja 4 tipos de roles con diferentes permisos:

### 🔧 **Administrador (admin)**
- **Acceso completo** a todas las funcionalidades
- Gestión de usuarios
- Administración de inventario
- Acceso a reportes
- Gestión de clientes y equipos

### 👤 **Usuario (user)**
- Gestión de órdenes de servicio
- Gestión de clientes y equipos
- Acceso a ventas
- Visualización de reportes
- **NO** puede gestionar inventario ni usuarios

### 💰 **Ventas (ventas)**
- Gestión de órdenes de servicio
- Acceso a ventas y boletas
- Visualización de reportes
- **NO** puede gestionar inventario, clientes ni equipos

### 🔨 **Técnico (tecnico)**
- Gestión de órdenes de servicio
- Gestión de equipos
- **NO** puede acceder a ventas, inventario ni clientes

---

## Dashboard Principal

El Dashboard es la pantalla principal que muestra un resumen de la actividad del negocio.

### Información Mostrada
- **Ventas del día**: Total de ventas realizadas hoy
- **Equipos en reparación**: Órdenes de servicio activas
- **Productos en stock**: Total de productos disponibles
- **Gráfico de ventas**: Tendencia de ventas de los últimos 7 días

### Estados de Órdenes
- **Pendientes**: Órdenes recién creadas
- **En Proceso**: Órdenes en reparación
- **Resueltas**: Órdenes completadas
- **Canceladas**: Órdenes canceladas

### Navegación
- Usa el **menú hamburguesa** (☰) para acceder a todas las secciones
- El **menú inferior** proporciona acceso rápido a las funciones principales

---

## Módulos de la Aplicación

### 📋 **Órdenes de Servicio**
Sistema completo para gestionar reparaciones de equipos.

#### Crear Nueva Orden
1. Ve a **"Órdenes de Servicio"** → **"Crear Nueva Orden"**
2. Completa la información del cliente:
   - Nombre completo
   - Teléfono
   - Correo electrónico
3. Ingresa datos del equipo:
   - Marca (selecciona o crea nueva)
   - Modelo (selecciona o crea nuevo)
   - Tipo de equipo
   - Estado del equipo
   - Diagnóstico inicial
4. Agrega verificaciones técnicas:
   - Marca las verificaciones realizadas
   - Agrega observaciones
5. Registra fallas reportadas:
   - Descripción de la falla
   - Prioridad (Alta, Media, Baja)
   - Estado de la falla
6. Selecciona repuestos utilizados (opcional):
   - Busca el repuesto por SKU o nombre
   - Especifica cantidad
   - El sistema calcula automáticamente el subtotal
7. Define costos:
   - Costo de reparación
   - El sistema calcula el total automáticamente
8. Asigna técnico responsable
9. Sube fotos del equipo (opcional)
10. Presiona **"Guardar Orden"**

#### Gestionar Órdenes Existentes
1. En la lista de órdenes, usa los **filtros** para encontrar órdenes específicas:
   - Por estado
   - Por fecha
   - Por técnico
   - Por marca
   - Por término de búsqueda
2. **Ver detalles**: Toca una orden para ver información completa
3. **Editar**: Presiona el ícono de edición para modificar la orden
4. **Cambiar estado**: Usa el botón de estado para actualizar el progreso
5. **Eliminar**: Solo disponible para órdenes en estado "Pendiente"

#### Estados de Órdenes
- **Pendiente**: Orden creada, esperando diagnóstico
- **En Diagnóstico**: Equipo siendo evaluado
- **En Reparación**: Equipo siendo reparado
- **Esperando Repuestos**: Esperando piezas de repuesto
- **Listo para Entrega**: Reparación completada
- **Entregado**: Equipo entregado al cliente
- **Cancelado**: Orden cancelada

### 📦 **Gestión de Inventario**

#### Gestión de Productos
1. Ve a **"Gestión de Inventario"** → **"Gestión de Productos"**
2. **Ver productos**:
   - Lista paginada con filtros
   - Búsqueda por SKU o nombre
   - Ordenamiento por diferentes campos
3. **Crear producto**:
   - Presiona **"Nuevo Producto"**
   - Completa: SKU, nombre, marca, tipo, precio, stock inicial
   - Presiona **"Guardar"**
4. **Editar producto**:
   - Toca el producto en la lista
   - Modifica los campos necesarios
   - Presiona **"Actualizar"**
5. **Gestionar stock**:
   - Toca **"Gestionar Stock"** en un producto
   - Selecciona operación: Agregar, Quitar o Establecer
   - Ingresa cantidad y observaciones
   - Presiona **"Confirmar"**

#### Gestión de Repuestos
1. Ve a **"Gestión de Inventario"** → **"Gestión de Repuestos"**
2. Similar funcionalidad a productos
3. Específico para piezas de repuesto

#### Ingreso de Repuestos
1. Ve a **"Gestión de Inventario"** → **"Ingreso de Repuestos"**
2. Registra nuevos repuestos al inventario
3. Actualiza stock existente

### 💰 **Gestión de Ventas**

#### Nueva Venta
1. Ve a **"Ventas"** → **"Nueva Venta"**
2. **Selecciona productos**:
   - Busca por SKU o nombre
   - Especifica cantidad
   - El sistema calcula precios automáticamente
3. **Define forma de pago**:
   - Efectivo
   - Transferencia
   - Tarjeta
4. **Calcula totales**:
   - El sistema calcula subtotal, impuestos y total
5. **Registra pago**:
   - Ingresa monto recibido
   - El sistema calcula el vuelto
6. **Genera boleta**:
   - Presiona **"Generar Boleta"**
   - Revisa la información
   - Presiona **"Confirmar Venta"**

#### Historial de Ventas
1. Ve a **"Ventas"** → **"Historial de Ventas"**
2. **Filtra ventas**:
   - Por fecha
   - Por vendedor
   - Por forma de pago
3. **Ver detalles**:
   - Toca una venta para ver información completa
   - Incluye productos vendidos y totales

#### Boletas
1. Ve a **"Boletas"** → **"Vista Previa"**
2. Visualiza boletas generadas
3. Imprime o comparte boletas

### 👥 **Gestión de Clientes**

#### Ver Clientes
1. Ve a **"Clientes"**
2. **Filtra clientes**:
   - Por nombre
   - Por teléfono
   - Por correo
3. **Ver información**:
   - Datos de contacto
   - Historial de órdenes
   - Equipos registrados

#### Crear Cliente
1. Presiona **"Nuevo Cliente"**
2. Completa:
   - Nombre completo
   - Teléfono
   - Correo electrónico
   - Dirección (opcional)
3. Presiona **"Guardar"**

#### Editar Cliente
1. Toca el cliente en la lista
2. Modifica los datos necesarios
3. Presiona **"Actualizar"**

### 🔧 **Gestión de Equipos**

#### Ver Equipos
1. Ve a **"Equipos"**
2. **Filtra equipos**:
   - Por marca
   - Por modelo
   - Por tipo
   - Por estado
3. **Ver información**:
   - Datos del equipo
   - Historial de reparaciones
   - Cliente propietario

#### Registrar Equipo
1. Presiona **"Nuevo Equipo"**
2. Completa:
   - Marca
   - Modelo
   - Tipo de equipo
   - Número de serie (opcional)
   - Cliente propietario
3. Presiona **"Guardar"**

---

## Reportes y Estadísticas

### Reporte de Ventas
1. Ve a **"Reportes"** → **"Reporte de Ventas"**
2. **Filtra por período**:
   - Fecha desde/hasta
   - Vendedor específico
   - Forma de pago
3. **Visualiza estadísticas**:
   - Total de ventas
   - Promedio por venta
   - Venta mínima/máxima
   - Top vendedores
   - Distribución por forma de pago

### Estadísticas del Dashboard
- **Ventas del día**: Actualización en tiempo real
- **Gráfico de tendencias**: Últimos 7 días
- **Estados de órdenes**: Distribución actual
- **Productos en stock**: Total disponible

---

## Configuración y Administración

### Gestión de Usuarios (Solo Administradores)
1. Ve a **"Usuarios"**
2. **Ver usuarios**:
   - Lista de todos los usuarios
   - Roles asignados
   - Estado de cuenta
3. **Crear usuario**:
   - Presiona **"Nuevo Usuario"**
   - Completa datos personales
   - Asigna rol
   - Establece contraseña temporal
4. **Editar usuario**:
   - Toca el usuario en la lista
   - Modifica datos o rol
   - Presiona **"Actualizar"**

### Cambiar Contraseña
1. Ve a **"Configuración"** → **"Cambiar Contraseña"**
2. Ingresa:
   - Contraseña actual
   - Nueva contraseña
   - Confirmar nueva contraseña
3. Presiona **"Cambiar Contraseña"**

---

## Solución de Problemas

### Problemas de Conexión
- **Verifica tu conexión a internet**
- **Reinicia la aplicación**
- **Verifica que el servidor esté funcionando**

### Problemas de Login
- **Verifica las credenciales**
- **Usa "¿Olvidaste tu contraseña?" si es necesario**
- **Contacta al administrador si persiste el problema**

### Problemas de Rendimiento
- **Cierra y abre la aplicación**
- **Verifica el espacio disponible en el dispositivo**
- **Reinicia el dispositivo si es necesario**

### Datos No Se Actualizan
- **Desliza hacia abajo para actualizar**
- **Cierra y abre la aplicación**
- **Verifica la conexión a internet**

### Problemas con Fotos
- **Verifica permisos de cámara**
- **Asegúrate de tener espacio suficiente**
- **Usa fotos de menor tamaño si es necesario**

---

## Consejos de Uso

### ✅ **Mejores Prácticas**
- **Mantén la información actualizada** regularmente
- **Usa filtros** para encontrar información rápidamente
- **Toma fotos claras** de los equipos
- **Completa todos los campos requeridos** al crear órdenes
- **Actualiza el estado** de las órdenes regularmente

### ⚠️ **Precauciones**
- **No elimines órdenes** a menos que sea absolutamente necesario
- **Verifica los datos** antes de guardar
- **Mantén respaldos** de información importante
- **No compartas** tus credenciales de acceso

### 🔧 **Funciones Avanzadas**
- **Búsqueda inteligente**: Usa términos parciales para encontrar información
- **Filtros combinados**: Combina múltiples filtros para búsquedas específicas
- **Cálculos automáticos**: El sistema calcula totales automáticamente
- **Validación en tiempo real**: Los formularios validan datos mientras escribes

---

## Soporte Técnico

Para soporte técnico o reportar problemas:
- **Contacta al administrador del sistema**
- **Proporciona detalles específicos** del problema
- **Incluye capturas de pantalla** si es posible
- **Especifica el dispositivo** y versión de la aplicación

---

**Versión del Manual**: 1.0  
**Aplicación**: Patocell Group v0.0.1

---

*Este manual está diseñado para ayudar a los usuarios a aprovechar al máximo las funcionalidades de Patocell Group. Para actualizaciones o preguntas específicas, contacta al equipo de desarrollo.*

