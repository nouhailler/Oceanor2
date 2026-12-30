// Page de présentation et application sous le contrôle du VRAI service worker (public/sw.js, inchangé en v3.3.0).
// Le service worker est désactivé sur « localhost » : le build est servi sur 127.0.0.1 avec les en-têtes de
// Cloudflare Pages et le repli SPA (tout chemin inconnu reçoit index.html), API simulée (tests/e2e/mock-api.cjs).
// Usage :
//   npx vite build --outDir /tmp/oceanor-build-new
//   node tests/e2e/sw-landing.cjs /tmp/oceanor-build-new
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const route = require('./mock-api.cjs');

const root = path.resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('Usage : node tests/e2e/sw-landing.cjs <build>'); process.exit(2); }
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.pathname.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(route(u.href))); }
  let f = path.join(root, decodeURIComponent(u.pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  const cc = u.pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable'
    : (u.pathname === '/sw.js' || u.pathname === '/version.json') ? 'no-cache, no-store, must-revalidate' : 'public, max-age=0, must-revalidate';
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': cc });
  fs.createReadStream(f).pipe(res);
});

const results = [];
const ok = (name, pass, detail = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'oceanor-swl-')), { viewport: { width: 1280, height: 900 } });
  try {
    const p = ctx.pages()[0] || (await ctx.newPage());
    await p.addInitScript(() => { if (!localStorage.getItem('oceanor-profile')) localStorage.setItem('oceanor-profile', JSON.stringify({ profile: 'complet', hidden: [] })); });
    // Visite en ligne : la présentation (qui n'enregistre pas le service worker), puis l'application (qui l'enregistre).
    await p.goto(base + '/'); await p.waitForSelector('.lp-hero');
    const regLanding = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
    ok('En ligne : la présentation s\'affiche sans enregistrer de service worker', regLanding === 0);
    await p.goto(base + '/app'); await p.waitForSelector('canvas'); await p.waitForTimeout(2000);
    await p.reload(); await p.waitForSelector('canvas'); await p.waitForTimeout(1000);
    ok('En ligne : /app est contrôlée par le service worker', await p.evaluate(() => !!navigator.serviceWorker.controller));
    await p.goto(base + '/'); await p.waitForSelector('.lp-hero'); await p.waitForTimeout(1000);

    await ctx.setOffline(true);
    await p.goto(base + '/app#/explorer?zone=mediterranean&range=5years').catch(() => {});
    const appOffline = await p.waitForSelector('header nav >> text=Explorer', { timeout: 10000 }).then(() => true, () => false);
    ok('Hors ligne : /app#/explorer ouvre l\'application depuis le cache', appOffline && (await p.locator('.lp-hero').count()) === 0, p.url().replace(base, ''));
    await p.goto(base + '/#/enso').catch(() => {});
    const legacy = await p.waitForSelector('header nav >> text=El Niño', { timeout: 10000 }).then(() => true, () => false);
    ok('Hors ligne : un ancien lien /#/enso ouvre l\'application (/app#/enso)', legacy && p.url() === base + '/app#/enso', p.url().replace(base, ''));
    await p.goto(base + '/').catch(() => {});
    const landing = await p.waitForSelector('.lp-hero h1', { timeout: 10000 }).then(() => true, () => false);
    ok('Hors ligne : la présentation déjà visitée se rouvre', landing);
  } catch (e) {
    ok('Exécution', false, e.message);
  } finally {
    await ctx.close(); server.close();
    console.log(results.join('\n'));
    process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
  }
});
