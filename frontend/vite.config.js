import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le frontend appelle l'API en chemins relatifs (/api, /socket.io, /uploads)
// et Vite les relaie vers le backend local. Avantage : que la page soit
// ouverte via localhost OU via un tunnel ngrok pointé sur le frontend, tout
// passe par la même origine — pas besoin d'un second tunnel pour le backend,
// pas de CORS cross-origin à gérer, et les URLs de fichiers générées par le
// backend restent valides des deux côtés.
const BACKEND_TARGET = 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Autorise l'accès via un tunnel ngrok (hôte public différent de
    // localhost) pour les tests avec des collègues. À retirer/restreindre
    // pour un vrai déploiement.
    allowedHosts: true,
    proxy: {
      '/api': { target: BACKEND_TARGET, changeOrigin: false },
      '/uploads': { target: BACKEND_TARGET, changeOrigin: false },
      '/health': { target: BACKEND_TARGET, changeOrigin: false },
      '/socket.io': { target: BACKEND_TARGET, changeOrigin: false, ws: true },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/tests/setup.js',
  },
});
