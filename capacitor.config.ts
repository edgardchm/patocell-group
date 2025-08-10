import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.patocellgroup.app',
  appName: 'Patocell Group',
  webDir: 'dist/patocell-group',
  server: {
    androidScheme: 'https'
  },
  ios: {
    contentInset: 'never'
  },
  plugins: {
    
  }
};

export default config;
