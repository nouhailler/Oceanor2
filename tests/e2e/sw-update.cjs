// Mise à jour PWA avec le vrai service worker (PROD-08). Depuis la v3.3.0, l'application est servie sur /app
// (la page `/` est la présentation) ; un build antérieur, qui ignore le chemin, s'y ouvre aussi.
// Le service worker est désactivé sur « localhost » : ce test sert donc deux builds sur 127.0.0.1,
// avec les en-têtes de cache de Cloudflare Pages, et une API simulée (tests/e2e/mock-api.cjs).
// Usage :
//   git worktree add /tmp/oceanor-old <commit d'une version antérieure>   (puis npm ci ou lien node_modules)
//   (cd /tmp/oceanor-old && npx vite build --outDir /tmp/oceanor-build-old)
//   npx vite build --outDir /tmp/oceanor-build-new
//   node tests/e2e/sw-update.cjs /tmp/oceanor-build-old /tmp/oceanor-build-new
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const route = require('./mock-api.cjs');

const [oldDir, newDir] = process.argv.slice(2).map((d) => path.resolve(d));
if (!oldDir || !newDir) { console.error('Usage : node tests/e2e/sw-update.cjs <build ancien> <build nouveau>'); process.exit(2); }
let root = oldDir;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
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
const version = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8')).version;

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}/`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'oceanor-sw-'));
  const ctx = await chromium.launchPersistentContext(profile, { viewport: { width: 1280, height: 900 } });
  try {
    const p = ctx.pages()[0] || (await ctx.newPage());
    await p.addInitScript(() => { if (!localStorage.getItem('oceanor-profile')) localStorage.setItem('oceanor-profile', JSON.stringify({ profile: 'complet', hidden: [] })); });
    const bundle = () => p.evaluate(() => ([...document.scripts].map((s) => s.src).find((s) => s.includes('/assets/')) || '').split('/').pop());
    const toast = async () => (await p.locator('text=Mettre à jour maintenant').count()) > 0;
    const newBundle = (fs.readFileSync(path.join(newDir, 'index.html'), 'utf8').match(/assets\/([^"]+\.js)/) || [])[1];

    await p.goto(base + 'app'); await p.waitForTimeout(2500);
    await p.reload(); await p.waitForTimeout(2500);
    ok(`Version ${version(oldDir)} installée sous le contrôle du service worker`, await p.evaluate(() => !!navigator.serviceWorker.controller), await bundle());

    root = newDir; // déploiement de la nouvelle version
    await p.waitForTimeout(4500);
    ok(`Mise à jour ${version(newDir)} annoncée`, await toast());
    await p.click('text=Mettre à jour maintenant');
    await p.waitForLoadState('load'); await p.waitForTimeout(4500);
    ok('Un clic sur « Mettre à jour maintenant » charge la nouvelle version et le bandeau ne revient pas',
      (await bundle()) === newBundle && !(await toast()), `${await bundle()} · bandeau ${await toast()}`);

    await ctx.setOffline(true);
    await p.reload();
    ok('Hors ligne : l\'application s\'ouvre depuis le cache', await p.waitForSelector('canvas', { timeout: 10000 }).then(() => true, () => false));
  } catch (e) {
    ok('Exécution', false, e.message);
  } finally {
    await ctx.close(); server.close(); fs.rmSync(profile, { recursive: true, force: true });
    console.log(results.join('\n'));
    process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
  }
});
