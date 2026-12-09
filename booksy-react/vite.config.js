import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import subirPortadas from './vite-plugins/subirPortadas';

export default defineConfig({
  // subirPortadas guarda en public/assets las portadas de los libros nuevos (solo en `npm run dev`).
  plugins: [react(), subirPortadas()],
  server: {
    // Redirige /api al microservicio Booksy para evitar problemas de CORS en desarrollo
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
});
