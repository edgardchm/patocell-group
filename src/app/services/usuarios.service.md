# Servicio de Usuarios

Este servicio maneja todas las operaciones CRUD para la administración de usuarios del sistema.

## Características

- ✅ Obtener todos los usuarios
- ✅ Crear nuevos usuarios
- ✅ Actualizar información de usuarios
- ✅ Cambiar roles de usuarios
- ✅ Eliminar usuarios
- ✅ Filtrado y búsqueda
- ✅ Validaciones de formularios
- ✅ Manejo de errores
- ✅ Interceptor de autenticación

## Endpoints Utilizados

### GET /usuarios
Obtiene la lista completa de usuarios del sistema.

**Headers requeridos:**
- `Authorization: Bearer {token}`
- `Content-Type: application/json`

### POST /usuarios
Crea un nuevo usuario en el sistema.

**Body:**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "password": "123456",
  "rol": "vendedor"
}
```

**Roles disponibles:**
- `admin` - Administrador del sistema
- `vendedor` - Vendedor
- `tecnico` - Técnico

### PUT /usuarios/{id}
Actualiza la información de un usuario existente.

**Body (parcial):**
```json
{
  "rol": "admin"
}
```

### DELETE /usuarios/{id}
Elimina un usuario del sistema.

## Interfaces

### Usuario
```typescript
interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  password?: string;
  rol: 'admin' | 'vendedor' | 'tecnico';
  createdAt?: string;
  updatedAt?: string;
}
```

### UsuarioCreate
```typescript
interface UsuarioCreate {
  nombre: string;
  email: string;
  password: string;
  rol: 'admin' | 'vendedor' | 'tecnico';
}
```

### UsuarioUpdate
```typescript
interface UsuarioUpdate {
  rol?: 'admin' | 'vendedor' | 'tecnico';
  nombre?: string;
  email?: string;
}
```

## Métodos del Servicio

### getUsuarios(): Observable<Usuario[]>
Retorna la lista completa de usuarios.

### createUsuario(usuario: UsuarioCreate): Observable<Usuario>
Crea un nuevo usuario y retorna el usuario creado.

### updateUsuarioRol(id: number, rol: string): Observable<Usuario>
Actualiza solo el rol de un usuario específico.

### updateUsuario(id: number, usuario: UsuarioUpdate): Observable<Usuario>
Actualiza la información completa de un usuario.

### deleteUsuario(id: number): Observable<any>
Elimina un usuario por ID.

### getRoles(): string[]
Retorna la lista de roles disponibles.

### getRolColor(rol: string): string
Retorna el color CSS para el rol especificado.

### getRolIcon(rol: string): string
Retorna el nombre del icono para el rol especificado.

## Uso en Componentes

```typescript
import { UsuariosService } from './usuarios.service';

constructor(private usuariosService: UsuariosService) {}

// Cargar usuarios
this.usuariosService.getUsuarios().subscribe({
  next: (usuarios) => {
    this.usuarios = usuarios;
  },
  error: (error) => {
    console.error('Error:', error);
  }
});

// Crear usuario
this.usuariosService.createUsuario({
  nombre: 'Nuevo Usuario',
  email: 'nuevo@email.com',
  password: '123456',
  rol: 'vendedor'
}).subscribe({
  next: (usuario) => {
    console.log('Usuario creado:', usuario);
  }
});
```

## Seguridad

- Todas las peticiones requieren autenticación mediante Bearer Token
- El token se obtiene automáticamente del TokenService
- Se valida la conectividad antes de realizar peticiones
- Se implementan timeouts y reintentos automáticos
- Manejo robusto de errores HTTP

## Dependencias

- `@angular/core` - Angular core
- `@angular/common/http` - HTTP client
- `rxjs` - Reactive extensions
- `ApiService` - Servicio base para peticiones HTTP
- `TokenService` - Servicio de manejo de tokens

## Configuración

El servicio utiliza la configuración del `ApiService` que incluye:
- Timeouts configurables
- Reintentos automáticos
- Headers por defecto
- Manejo de errores centralizado
- Verificación de conectividad
