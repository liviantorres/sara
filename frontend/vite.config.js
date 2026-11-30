import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  base: '/sara/',
  cacheDir: '/tmp/.vite',
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/sara/api': {
        target: 'http://backend:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/sara/, ''),
      },
    },
    allowedHosts: [
      'enginelab.ufc.br',
    ],
    watch: {
      usePolling: true, 
    },
  }
})
