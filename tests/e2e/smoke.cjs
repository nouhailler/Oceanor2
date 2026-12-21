// Usage : npm run dev (port 3000) puis node tests/e2e/smoke.cjs — nécessite Playwright + Chromium installés.
// Hors CI : ce parcours remplace /api/* par des réponses SIMULÉES ; il valide l'interface, pas les sources NOAA.
// Parcours navigateur (Chromium) avec API /api/* SIMULÉE (NOAA injoignable depuis l'environnement d'audit).
const { chromium } = require('playwright');
const route = require('./mock-api.cjs');
const results = [];
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  let apiDown = false; let apiCalls = 0;
  await p.route('**/api/**', (r) => { apiCalls++; return apiDown ? r.abort('internetdisconnected') : r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }); });

  await p.goto('http://localhost:3000/');
  await p.waitForSelector('canvas', { timeout: 15000 });
  ok('Chargement initial + carte', await p.locator('canvas').count() === 1);
  ok('Indicateurs globaux affichés', (await p.textContent('h1')).includes('°C'));
  ok('Statut provisoire affiché (flux NRT)', (await p.textContent('body')).includes('provisoire'));

  await p.click('nav >> text=Explorer');
  await p.waitForSelector('text=Écart à la normale');
  await p.click('button.chip:has-text("Méditerranée")');
  await p.waitForTimeout(500);
  ok('Changement de région -> URL', p.url().includes('zone=mediterranean'), p.url());
  await p.click('button:has-text("5 ans")');
  await p.waitForTimeout(800);
  ok('Changement de période -> URL', p.url().includes('range=5years'));
  ok('Tendance affichée sur 5 ans', (await p.textContent('body')).includes('°C/déc.'));
  ok('Épisodes : mention méthode simplifiée', (await p.textContent('body')).includes('Indicateur simplifié'));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("CSV")')]);
  const csv = require('fs').readFileSync(await dl.path(), 'utf8').split('\n');
  ok('Export CSV', csv[0] === 'date,sst_c,anomalie_c,normale_c' && csv.length > 100, `${csv.length - 1} lignes, ${dl.suggestedFilename()}`);
  const shared = p.url();
  const p2 = await ctx.newPage();
  await p2.route('**/api/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }));
  await p2.goto(shared); await p2.waitForSelector('text=Mer Méditerranée');
  ok('Lien partagé restaure la vue', (await p2.textContent('h1')).includes('Méditerranée'));
  await p2.close();

  await p.click('nav >> text=El Niño');
  await p.waitForSelector('text=Indice ONI');
  ok('Vue ENSO : état conditions/épisode', /Conditions|Épisode|Neutre/.test(await p.textContent('body')));
  await p.click('nav >> text=Chaleur');
  await p.waitForSelector('text=Puissance moyenne');
  const heat = await p.textContent('body');
  ok('Vue OHC + formule équivalence', heat.includes('10¹³ J'), heat.match(/Équivalence[^—]*/)?.[0]);
  await p.click('nav >> text=Années');
  await p.waitForSelector('text=Top 10', { timeout: 15000 });
  ok('Vue Années', true);

  await ctx.grantPermissions([]);
  await p.click('nav >> text=Ma côte');
  await p.click('button:has-text("Utiliser ma position")');
  await p.waitForTimeout(1500);
  ok('Géolocalisation refusée -> message', /refusée|introuvable|non disponible/.test(await p.textContent('body')));
  await p.click('button:has-text("Marseille")');
  await p.waitForSelector('text=Eau aujourd\'hui');
  ok('Ma côte : point chargé', (await p.textContent('body')).includes('Maximum à cette date'));

  // Hors ligne : l'API tombe, la copie locale doit être affichée avec sa date
  apiDown = true; await ctx.setOffline(true);
  await p.evaluate(() => { location.hash = '#/explorer?zone=mediterranean&range=5years'; });
  await p.waitForTimeout(2000);
  const body = await p.textContent('body').catch(() => '');
  ok('Hors ligne : copie locale signalée', body.includes('Copie locale du'), body.includes('Hors ligne') ? 'badge hors ligne visible' : '');
  const before = apiCalls; apiDown = false; await ctx.setOffline(false);
  await p.waitForTimeout(2500);
  const after = await p.textContent('body');
  ok('Retour réseau : nouvelle requête et données live', apiCalls > before && !after.includes('Copie locale du'), `${apiCalls - before} requête(s)`);

  // Non-régression PROD-03 (validation de production v3.1) : sur mobile, un graphique dans une grille sans
  // colonne explicite élargissait la page à 834 px (Années, Ma côte) et la faisait dézoomer.
  {
    const { devices } = require('playwright');
    const mctx = await b.newContext({ ...devices['iPhone 13'] });
    const mp = await mctx.newPage();
    await mp.route('**/api/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }));
    for (const [hash, label] of [['#/climat', 'Années'], ['#/cote?lat=43.2&lon=5.25', 'Ma côte']]) {
      await mp.goto('http://localhost:3000/' + hash);
      await mp.waitForSelector('main svg', { timeout: 15000 }).catch(() => {});
      await mp.waitForTimeout(1500);
      const w = await mp.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth }));
      ok(`Mobile ${label} : largeur de page = écran (390 px)`, w.iw === 390 && w.sw <= 391, `${w.iw}/${w.sw} px`);
    }
    await mctx.close();
  }

  const unexpected = errors.filter((e) => !/Failed to load resource|ERR_INTERNET_DISCONNECTED|net::/.test(e));
  ok('Aucune erreur console inattendue', unexpected.length === 0, unexpected.slice(0, 3).join(' | '));
  console.log(results.join('\n'));
  await b.close();
})().catch((e) => { console.log(results.join('\n')); console.error('CRASH', e.message); process.exit(1); });
