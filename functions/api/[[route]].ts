/**
 * Cloudflare Pages Function — point d'entrée unique de l'API Oceanor (/api/*).
 * La logique est partagée avec le serveur de développement Vite (server/oceanApi.ts).
 */
import { handleApiRequest } from '../../server/oceanApi';

export async function onRequest(context: { request: Request }): Promise<Response> {
  const cache = (globalThis as any).caches?.default as Cache | undefined;
  const req = context.request;
  if (req.method === 'GET' && cache) {
    const hit = await cache.match(req);
    if (hit) return hit;
  }
  const res = await handleApiRequest(req, (url, init) => fetch(url, { ...init, headers: { ...(init?.headers || {}), 'User-Agent': 'Oceanor/3.0 (+https://github.com/nouhailler/Oceanor2)' } }));
  if (req.method === 'GET' && cache && res.ok) {
    await cache.put(req, res.clone());
  }
  return res;
}
