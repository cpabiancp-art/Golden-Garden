import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.goldenorchard.game',
  appName: 'Golden Orchard',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#5b3a22',
    allowMixedContent: false,
  },
  plugins: {
    AdMob: {
      // Configure your real AdMob App ID inside android/app/src/main/AndroidManifest.xml
      // See GOOGLE_PLAY_SETUP.md for step-by-step instructions.
    },
  },
};

export default config;
