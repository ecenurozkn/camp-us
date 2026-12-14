import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildAbuSyncPayload } from './api/abu-sync.js';
import { verifyServerAdminCredentials } from './api/admin-auth.js';

function abuDevApiPlugin() {
  return {
    name: 'abu-dev-api-middleware',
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

      server.middlewares.use('/api/admin-auth', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false }));
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 4096) req.destroy();
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body || '{}');
            const ok = verifyServerAdminCredentials(parsed.username, parsed.password);
            res.statusCode = ok ? 200 : 401;
            res.end(JSON.stringify({ ok }));
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), abuDevApiPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
});
