import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@features': '/src/features',
      '@routes': '/src/routes',
      '@assets': '/src/assets',
      '@shared': '/src/shared',
    }
  }
})
