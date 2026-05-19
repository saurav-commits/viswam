import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.viswamphysics.app',
  appName: 'Viswam Physics',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  }
};

export default config;