/**
 * Client réseau / copie locale (src/services/api.ts) — environnement navigateur simulé dans Node
 * (fetch, localStorage et navigator remplacés par des doublures de test).
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k)
};
Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });

const { fetchApi, ApiError } = await import('../src/services/api.ts');

let impl: () => Promise<Response>;
(globalThis as any).fetch = () => impl();

beforeEach(() => store.clear());

describe('Copie locale hors connexion', () => {
  it('réponse réseau valide : origine « live » et copie enregistrée', async () => {
    impl = async () => new Response(JSON.stringify({ success: true, v: 1 }));
    const r = await fetchApi<any>('/api/enso');
    assert.equal(r.origin, 'live');
    assert.equal(r.data.v, 1);
    assert.equal(store.size, 1);
  });

  it('réseau coupé : la copie est servie avec sa date de récupération d\'origine', async () => {
    impl = async () => new Response(JSON.stringify({ success: true, v: 1 }));
    const first = await fetchApi<any>('/api/enso');
    await new Promise((r) => setTimeout(r, 5));
    impl = async () => {
      throw new TypeError('Failed to fetch');
    };
    const r = await fetchApi<any>('/api/enso');
    assert.equal(r.origin, 'cache');
    assert.equal(r.fetchedAt, first.fetchedAt); // pas de fausse actualisation
  });

  it('erreur NOAA relayée par l\'API (502) : copie locale si disponible, sinon erreur', async () => {
    impl = async () => new Response(JSON.stringify({ success: false, error: 'HTTP 500' }), { status: 502 });
    await assert.rejects(fetchApi('/api/map'), (e: any) => e instanceof ApiError && /HTTP 500/.test(e.message));
    store.set('oceanor:v3:/api/map', JSON.stringify({ fetchedAt: '2026-12-01T00:00:00.000Z', data: { success: true } }));
    const r = await fetchApi('/api/map');
    assert.equal(r.origin, 'cache');
    assert.equal(r.fetchedAt, '2026-12-01T00:00:00.000Z');
  });

  it("une réponse d'échec n'écrase jamais la copie valide", async () => {
    store.set('oceanor:v3:/api/ohc', JSON.stringify({ fetchedAt: 'x', data: { success: true, keep: true } }));
    impl = async () => new Response(JSON.stringify({ success: false }), { status: 503 });
    const r = await fetchApi<any>('/api/ohc');
    assert.equal(r.data.keep, true);
  });
});
