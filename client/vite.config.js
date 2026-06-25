import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The express server serves the client from `client/build`, so we keep Vite's
// output there instead of the default `dist`.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'build',
    emptyOutDir: true,
  },
  server: {
    port: 8301,
    // During local `vite` dev, forward API calls to the express server on 8080.
    proxy: {
      '/api': 'http://localhost:8080',
      '/live-url': 'http://localhost:8080',
      '/get-all-boards': 'http://localhost:8080',
      '/get-all-webhooks-on-board': 'http://localhost:8080',
      '/create-webhook': 'http://localhost:8080',
      '/delete-webhook': 'http://localhost:8080',
      '/oauth': 'http://localhost:8080',
    },
  },
});
