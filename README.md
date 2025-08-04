# Patocell Group

Una aplicación móvil desarrollada con Ionic y Angular 18.

## Tecnologías utilizadas

- **Ionic Framework**: Framework para desarrollo de aplicaciones móviles híbridas
- **Angular 18**: Framework de desarrollo web
- **Capacitor**: Runtime nativo para aplicaciones web
- **TypeScript**: Lenguaje de programación tipado

## Requisitos previos

- Node.js (versión 20.19.0 o superior)
- npm (versión 8.0.0 o superior)
- Ionic CLI

## Instalación

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd patocell-group
```

2. Instala las dependencias:
```bash
npm install
```

## Desarrollo

Para ejecutar la aplicación en modo desarrollo:

```bash
ionic serve
```

La aplicación estará disponible en `http://localhost:8100`

## Construcción

Para construir la aplicación para producción:

```bash
ionic build
```

## Plataformas móviles

### Android
```bash
ionic capacitor add android
ionic capacitor build android
```

### iOS
```bash
ionic capacitor add ios
ionic capacitor build ios
```

## Estructura del proyecto

```
patocell-group/
├── src/
│   ├── app/           # Componentes de la aplicación
│   ├── assets/        # Recursos estáticos
│   ├── theme/         # Estilos y temas
│   └── environments/  # Configuraciones de entorno
├── www/               # Archivos generados para web
└── capacitor.config.ts # Configuración de Capacitor
```

## Scripts disponibles

- `npm start`: Inicia el servidor de desarrollo
- `npm run build`: Construye la aplicación para producción
- `npm run test`: Ejecuta las pruebas unitarias
- `npm run lint`: Ejecuta el linter

## Licencia

Este proyecto está bajo la licencia MIT. 