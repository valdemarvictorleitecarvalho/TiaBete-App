import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tiabete.app',
  appName: 'TiaBete App',
  webDir: 'dist',
  plugins: {
    // The app has no dark theme: keep dark icons on the system bars even when the phone is in dark mode.
    SystemBars: { style: 'LIGHT' },
  },
};

export default config;
