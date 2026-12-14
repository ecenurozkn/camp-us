import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildAbuSyncPayload } from './api/abu-sync.js';

function abuSyncDevPlugin() {
  return {
    name: 'abu-sync-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/abu-sync', async (_req, res) => {
        try {
          const payload = await buildAbuSyncPayload();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(payload));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ mode: 'fallback', error: err?.message || 'sync error' }));
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), abuSyncDevPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
});
