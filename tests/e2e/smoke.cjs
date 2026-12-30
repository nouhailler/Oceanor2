// Usage : npm run dev (port 3000) puis node tests/e2e/smoke.cjs — nécessite Playwright + Chromium installés.
// L'application est servie sur /app depuis la page de présentation (v3.3.0) ; la page `/` est testée par tests/e2e/landing.cjs.
// Hors CI : ce parcours remplace /api/* par des réponses SIMULÉES ; il valide l'interface, pas les sources NOAA.
// Parcours navigateur (Chromium) avec API /api/* SIMULÉE (NOAA injoignable depuis l'environnement d'audit).
const { chromium } = require('playwright');
const route = require('./mock-api.cjs');
const results = [];
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); };
(async () => {
  const b = await chromium.launch();
  // Parcours existants : profil « Complet » déjà choisi (le questionnaire d'accueil est testé plus bas).
  const seed = () => { if (!localStorage.getItem('oceanor-profile')) localStorage.setItem('oceanor-profile', JSON.stringify({ profile: 'complet', hidden: [] })); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(seed);
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  let apiDown = false; let apiCalls = 0;
  await p.route('**/api/**', (r) => { apiCalls++; return apiDown ? r.abort('internetdisconnected') : r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }); });

  await p.goto('http://localhost:3000/app');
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
    await mctx.addInitScript(seed);
    const mp = await mctx.newPage();
    await mp.route('**/api/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }));
    for (const [hash, label] of [['#/climat', 'Années'], ['#/cote?lat=43.2&lon=5.25', 'Ma côte']]) {
      await mp.goto('http://localhost:3000/app' + hash);
      await mp.waitForSelector('main svg', { timeout: 15000 }).catch(() => {});
      await mp.waitForTimeout(1500);
      const w = await mp.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth }));
      ok(`Mobile ${label} : largeur de page = écran (390 px)`, w.iw === 390 && w.sw <= 391, `${w.iw}/${w.sw} px`);
    }
    await mctx.close();
  }

  // Questionnaire d'accueil et profils : premier lancement sur un navigateur vierge.
  {
    const octx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const op = await octx.newPage();
    op.on('pageerror', (e) => errors.push(e.message));
    const calls = [];
    await op.route('**/api/**', (r) => { calls.push(r.request().url()); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }); });
    await op.goto('http://localhost:3000/app');
    await op.waitForSelector('[role=dialog] >> text=Une application à votre mesure', { timeout: 15000 });
    ok('Accueil : questionnaire au premier lancement', true);
    // Fenêtre modale : 25 tabulations, avant puis arrière, ne doivent jamais sortir du questionnaire.
    let escaped = 0;
    for (const key of [...Array(25).fill('Tab'), ...Array(25).fill('Shift+Tab')]) {
      await op.keyboard.press(key);
      if (!(await op.evaluate(() => !!document.activeElement && !!document.activeElement.closest('[role=dialog]')))) escaped++;
    }
    ok('Accueil : le focus clavier reste dans le questionnaire (Tab, Maj+Tab)', escaped === 0, `${escaped} sortie(s) sur 50`);
    await op.click('button:has-text("Commencer")');
    await op.click('[role=radio]:has-text("Simple curiosité")'); await op.click('button:has-text("Continuer")');
    await op.click('[role=radio]:has-text("Je débute")'); await op.click('button:has-text("Continuer")');
    await op.click('button:has-text("Continuer")'); // aucun terme connu
    await op.click('[role=checkbox]:has-text("près de chez moi")'); await op.click('button:has-text("Continuer")');
    await op.click('[role=radio]:has-text("Mes connaissances")'); await op.click('button:has-text("Continuer")');
    await op.click('[role=radiogroup][aria-label="Les épisodes de chaleur prolongée"] >> text=Utile');
    await op.click('button:has-text("Voir mon profil")');
    const res = await op.textContent('[role=dialog]');
    ok('Accueil : débutant curieux → profil Découverte', res.includes('Découverte') && res.includes('Réaffiché car jugé utile'), res.match(/Masqué avec ce profil[^·]*/)?.[0]);
    await op.click('button:has-text("Adopter ce profil")');
    await op.waitForSelector('[role=dialog]', { state: 'detached' });
    const navText = await op.textContent('header nav');
    ok('Profil Découverte : onglets El Niño et Chaleur masqués', !navText.includes('El Niño') && !navText.includes('Chaleur') && navText.includes('Ma côte'), navText.replace(/\s+/g, ' '));
    ok('Profil Découverte : Explorer réaffiché (épisodes jugés utiles)', navText.includes('Explorer'));
    await op.reload(); await op.waitForSelector('canvas');
    ok('Profil conservé après rechargement, sans questionnaire', (await op.locator('[role=dialog]').count()) === 0 && !(await op.textContent('header nav')).includes('Chaleur'));
    await op.evaluate(() => { location.hash = '#/chaleur'; });
    await op.waitForSelector('text=est masqué');
    ok('Lien vers un onglet masqué : message et choix', (await op.textContent('main')).includes('Ouvrir cette fois'));
    await op.click('button:has-text("Ouvrir cette fois")');
    await op.waitForSelector('text=Puissance moyenne');
    ok('Onglet masqué ouvert pour cette fois', true);
    await op.click('button[aria-label="Réglages et profil"]');
    await op.waitForSelector('text=Profil actuel');
    await op.click('[role=radio]:has-text("En mer")');
    await op.waitForTimeout(300);
    ok('Réglages : profil En mer appliqué', !(await op.textContent('header nav')).includes('Années'));
    await op.click('[role=switch][aria-label="Masquer : Historique depuis 1982"]');
    calls.length = 0;
    await op.evaluate(() => { location.hash = '#/cote?lat=43.2&lon=5.25'; });
    await op.waitForSelector("text=Eau aujourd'hui");
    await op.waitForTimeout(800);
    ok('Historique masqué : non affiché et non demandé', !(await op.textContent('main')).includes('Maximum à cette date') && !calls.some((u) => u.includes('part=history')), `${calls.length} appel(s)`);
    await op.click('button[aria-label="Réglages et profil"]');
    await op.click('button:has-text("Tout afficher")');
    await op.waitForTimeout(300);
    const all = await op.textContent('header nav');
    ok('Réglages : « Tout afficher » rétablit tous les onglets', ['Explorer', 'Années', 'Ma côte', 'El Niño', 'Chaleur', 'Comprendre'].every((t) => all.includes(t)));
    await op.click('button:has-text("Refaire le questionnaire")');
    await op.waitForSelector('[role=dialog]');
    await op.click('[role=dialog] >> button:has-text("Annuler")');
    ok('Réglages : questionnaire relançable et annulable', (await op.locator('[role=dialog]').count()) === 0);
    await op.focus('button:has-text("Refaire le questionnaire")');
    await op.keyboard.press('Enter');
    await op.waitForSelector('[role=dialog]');
    await op.keyboard.press('Escape');
    await op.waitForSelector('[role=dialog]', { state: 'detached' });
    const back = await op.evaluate(() => document.activeElement ? `${document.activeElement.tagName} ${document.activeElement.textContent.trim()}` : '');
    ok('Réglages : Échap annule le questionnaire et rend le focus au bouton', back === 'BUTTON Refaire le questionnaire' && (await op.textContent('header nav')).includes('Chaleur'), back);
    await octx.close();
  }

  // Premier lancement : Échap fait comme « Passer » (tout afficher) et le questionnaire ne revient pas.
  {
    const ectx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const ep = await ectx.newPage();
    ep.on('pageerror', (e) => errors.push(e.message));
    await ep.route('**/api/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }));
    await ep.goto('http://localhost:3000/app');
    await ep.waitForSelector('[role=dialog]', { timeout: 15000 });
    await ep.keyboard.press('Escape');
    await ep.waitForSelector('[role=dialog]', { state: 'detached' });
    const saved = await ep.evaluate(() => localStorage.getItem('oceanor-profile'));
    await ep.reload(); await ep.waitForSelector('canvas');
    ok('Accueil : Échap passe le questionnaire (profil Complet) sans le rouvrir', saved === JSON.stringify({ profile: 'complet', hidden: [] }) && (await ep.locator('[role=dialog]').count()) === 0, saved);
    await ectx.close();
  }

  // PROD-04 (diagnostic du 2026-12-30) : l'historique reprend la maille de la série récente et, si la NOAA ne
  // répond pas au premier essai, l'application retente une fois d'elle-même en le disant.
  {
    const hctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await hctx.addInitScript(seed);
    const hp = await hctx.newPage();
    hp.on('pageerror', (e) => errors.push(e.message));
    const hist = [];
    await hp.route('**/api/**', async (r) => {
      const url = r.request().url();
      if (url.includes('part=history')) {
        hist.push(url);
        if (hist.length === 1) {
          await new Promise((res) => setTimeout(res, 300));
          return r.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ success: false, error: 'Délai dépassé en interrogeant la NOAA' }) });
        }
        await new Promise((res) => setTimeout(res, 1500));
      }
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(url)) });
    });
    await hp.goto('http://localhost:3000/app#/cote?lat=43.2&lon=5.25');
    await hp.waitForSelector('text=Eau aujourd\'hui', { timeout: 15000 });
    const retryMsg = await hp.waitForSelector('text=nouvel essai en cours', { timeout: 5000 }).then(() => true, () => false);
    await hp.waitForSelector('text=/[0-9]+ années/', { timeout: 10000 }).catch(() => {});
    await hp.waitForTimeout(800);
    const histBody = await hp.textContent('main');
    ok('Ma côte : l\'historique reprend la maille de la série récente', hist.length > 0 && hist.every((u) => u.includes('cellLat=43.125') && u.includes('cellLon=5.375')), hist[0]);
    ok('Ma côte : historique en échec → un seul nouvel essai automatique, annoncé, puis affiché', retryMsg && hist.length === 2 && !histBody.includes('Historique indisponible'), `${hist.length} appel(s), message ${retryMsg}`);
    await hctx.close();
  }

  // Deux échecs : pas de boucle d'essais, l'erreur réelle est affichée avec un bouton pour réessayer.
  {
    const fctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await fctx.addInitScript(seed);
    const fp = await fctx.newPage();
    fp.on('pageerror', (e) => errors.push(e.message));
    let failures = 0;
    await fp.route('**/api/**', (r) => {
      const url = r.request().url();
      if (url.includes('part=history')) { failures++; return r.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ success: false, error: 'Délai dépassé en interrogeant la NOAA' }) }); }
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(url)) });
    });
    await fp.goto('http://localhost:3000/app#/cote?lat=43.2&lon=5.25');
    await fp.waitForSelector('text=Eau aujourd\'hui', { timeout: 15000 });
    await fp.waitForTimeout(3000);
    const txt = await fp.textContent('main');
    ok('Ma côte : deux échecs de l\'historique → erreur affichée, pas de troisième essai automatique', failures === 2 && txt.includes('Délai dépassé en interrogeant la NOAA') && (await fp.locator('main >> button:has-text("Réessayer")').count()) > 0, `${failures} appel(s)`);
    await fctx.close();
  }

  // Partage sur les réseaux sociaux : titre aligné et image 1200 × 630 réellement servie (pas seulement déclarée).
  {
    const sctx = await b.newContext();
    const sp = await sctx.newPage();
    await sp.goto('http://localhost:3000/');
    const meta = await sp.evaluate(() => {
      const g = (sel) => document.querySelector(sel)?.getAttribute('content') || '';
      return { title: document.title, og: g('meta[property="og:title"]'), tw: g('meta[name="twitter:title"]'), img: g('meta[property="og:image"]'), twImg: g('meta[name="twitter:image"]'), w: g('meta[property="og:image:width"]'), h: g('meta[property="og:image:height"]') };
    });
    ok('Partage : titres Open Graph et Twitter alignés sur le titre de la page', meta.og === meta.title && meta.tw === meta.title, meta.og);
    const imgPath = /^https:\/\//.test(meta.img) ? new URL(meta.img).pathname : '';
    const res = imgPath ? await sp.request.get('http://localhost:3000' + imgPath) : null;
    const size = res && res.ok() ? await sp.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, imgPath) : [0, 0];
    ok('Partage : og:image absolue, servie en JPEG 1200 × 630', !!res && res.ok() && /image\/jpeg/.test(res.headers()['content-type'] || '') && size[0] === 1200 && size[1] === 630 && meta.w === '1200' && meta.h === '630' && meta.twImg === meta.img, `${meta.img} ${res ? res.status() : '-'} ${size.join('×')}`);
    await sctx.close();
  }

  const unexpected = errors.filter((e) => !/Failed to load resource|ERR_INTERNET_DISCONNECTED|net::/.test(e));
  ok('Aucune erreur console inattendue', unexpected.length === 0, unexpected.slice(0, 3).join(' | '));
  console.log(results.join('\n'));
  await b.close();
})().catch((e) => { console.log(results.join('\n')); console.error('CRASH', e.message); process.exit(1); });
