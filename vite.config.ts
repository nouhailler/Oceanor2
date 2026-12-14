import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import { handleApiRequest } from './server/oceanApi';

/** Émule localement les Cloudflare Pages Functions (/api/*) avec la même logique que la production. */
function oceanorDevApiPlugin(): Plugin {
  return {
    name: 'oceanor-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        try {
          const response = await handleApiRequest(
            new Request(new URL(req.url, 'http://localhost'), { method: req.method })
          );
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await response.text());
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: err?.message || 'Erreur interne' }));
        }
      });
    }
  };
}

export default defineConfig(() => ({
  base: '/',
  plugins: [react(), tailwindcss(), oceanorDevApiPlugin()],
  resolve: { alias: { '@': path.resolve('.') } },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true as const,
    hmr: process.env.DISABLE_HMR !== 'true'
  }
}));
