import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.mobewb.fridge',
  appName: 'Fridge',
  webDir: 'dist',
  android: {
    // L'app est servie depuis https://localhost : l'API doit être une URL absolue en HTTPS
    // (VITE_API_URL au build) et https://localhost doit figurer dans CORS_ORIGINS côté back-end.
    allowMixedContent: false,
  },
}

export default config
