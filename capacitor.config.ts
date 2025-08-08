import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.patocellgroup.app',
  appName: 'Patocell Group',
  webDir: 'dist/patocell-group',
  server: {
    androidScheme: 'https'
  },
  ios: {
    contentInset: 'automatic'
  },
  plugins: {
    Camera: {
      // Configuración para iOS
      ios: {
        // Permisos de cámara
        NSCameraUsageDescription: 'Esta aplicación necesita acceso a la cámara para escanear códigos de barras y códigos QR.',
      }
    }
  }
};

export default config;
