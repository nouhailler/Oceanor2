// Captures RÉELLES de l'application pour la page de présentation (public/landing/*.webp).
// Ce script n'utilise JAMAIS l'API simulée des tests. Il demande au serveur de développement local, qui
// interroge la NOAA en direct, chaque réponse /api une seule fois, l'enregistre dans <dossier-réponses>,
// puis la rejoue à l'identique pour toutes les captures (un minimum de requêtes NOAA).
// Les requêtes vers la NOAA demandent l'accord de l'utilisateur (CONTEXT.md § 11).
// Usage :
//   NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npx vite --port=3000 --host=127.0.0.1   (environnement cloud)
//   node docs/assets/landing/captures.cjs <dossier-réponses> <dossier-captures>
// puis convertir en WebP (voir docs/assets/landing/README.md).
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [REC, OUT] = process.argv.slice(2).map((d) => path.resolve(d));
if (!REC || !OUT) { console.error('Usage : node docs/assets/landing/captures.cjs <dossier-réponses> <dossier-captures>'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(REC, { recursive: true });
const DEV = process.env.DEV || 'http://127.0.0.1:3000';
const replay = async (route) => {
  const u = new URL(route.request().url());
  const f = path.join(REC, crypto.createHash('md5').update(u.pathname + u.search).digest('hex').slice(0, 10) + '.json');
  if (!fs.existsSync(f)) {
    const t = Date.now(); const r = await fetch(DEV + u.pathname + u.search); const body = await r.text();
    fs.appendFileSync(path.join(REC, 'requests.log'), `${new Date().toISOString()} ${r.status} ${Date.now() - t}ms ${u.pathname}${u.search}\n`);
    if (r.status !== 200) return route.fulfill({ status: r.status, contentType: 'application/json', body });
    fs.writeFileSync(f, JSON.stringify({ url: u.pathname + u.search, body: JSON.parse(body) }));
  }
  return route.fulfill({ contentType: 'application/json', body: JSON.stringify(JSON.parse(fs.readFileSync(f)).body) });
};
const BASE = (process.env.BASE || DEV) + '/app';
const card = (t) => `.card:has(h3:text-matches("${t}"))`;
(async () => {
  const b = await chromium.launch();
  const jobs = [
    ['map-anom', '#/', card('^Carte mondiale du jour'), 'dark'],
    ['map-anom-light', '#/', card('^Carte mondiale du jour'), 'light'],
    ['map-sst', '#/', card('^Carte mondiale du jour'), 'dark', async (p) => { await p.click('button:has-text("Température")'); }],
    ['ranking', '#/', card('^Classement des bassins'), 'dark'],
    ['explorer', '#/explorer?zone=mediterranean&range=5years', card('^(Température de surface et normale|Anomalie par rapport)'), 'dark'],
    ['climate-years', '#/climat', card('^Toutes les années superposées'), 'dark'],
    ['climate-stripes', '#/climat', card('^Bandes du réchauffement$'), 'dark'],
    ['climate-annual', '#/climat', card('^Anomalie moyenne annuelle'), 'dark'],
    ['point-year', '#/cote?lat=43.2&lon=5.25', card('chaque année'), 'dark'],
    ['point-recent', '#/cote?lat=43.2&lon=5.25', card('^Les 13 derniers mois'), 'dark'],
    ['enso', '#/enso', card("^Historique de l'indice ONI"), 'dark'],
    ['heat', '#/chaleur', card("^Contenu thermique de l'océan mondial"), 'dark'],
    ['settings-profiles', '#/reglages', card('^Changer de profil'), 'dark'],
    ['settings-parts', '#/reglages', card('^Afficher ou masquer'), 'dark'],
  ];
  for (const [name, hash, sel, theme, pre] of jobs) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(`localStorage.setItem('oceanor-profile', JSON.stringify({profile:'complet',hidden:[]})); localStorage.setItem('oceanor-theme','${theme}');`);
    const p = await ctx.newPage(); await p.route('**/api/**', replay);
    await p.goto(BASE + hash);
    const el = p.locator(sel).first();
    await el.waitFor({ timeout: 30000 });
    if (pre) await pre(p);
    await p.waitForTimeout(2000);
    await el.screenshot({ path: path.join(OUT, name + '.png') });
    await ctx.close(); console.log('ok', name);
  }
  // Questionnaire : résultat, profil Découverte
  for (const theme of ['dark']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(`localStorage.setItem('oceanor-theme','${theme}')`);
    const p = await ctx.newPage(); await p.route('**/api/**', replay);
    await p.goto(BASE + '#/');
    const dlg = p.locator('[role=dialog] > div').first();
    await p.waitForSelector('[role=dialog]');
    await p.click('button:has-text("Commencer")');
    await p.click('[role=radio]:has-text("Simple curiosité")'); await p.waitForTimeout(300);
    await dlg.screenshot({ path: path.join(OUT, 'onboarding-q1.png') });
    await p.click('button:has-text("Continuer")');
    await p.click('[role=radio]:has-text("Je débute")'); await p.click('button:has-text("Continuer")');
    await p.click('button:has-text("Continuer")');
    await p.click('[role=checkbox]:has-text("près de chez moi")'); await p.click('button:has-text("Continuer")');
    await p.click('[role=radio]:has-text("Mes connaissances")'); await p.click('button:has-text("Continuer")');
    await p.click('button:has-text("Voir mon profil")'); await p.waitForTimeout(600);
    await dlg.screenshot({ path: path.join(OUT, 'onboarding-result.png') });
    await ctx.close(); console.log('ok onboarding');
  }
  // Écran Aujourd'hui (public/landing/aujourdhui.webp : recadrage 160,180 → 2720,1100 de cette capture)
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await ctx.addInitScript(`localStorage.setItem('oceanor-profile', JSON.stringify({profile:'complet',hidden:[]})); localStorage.setItem('oceanor-theme','dark');`);
    const p = await ctx.newPage(); await p.route('**/api/**', replay);
    await p.goto(BASE + '#/'); await p.waitForSelector('canvas'); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(OUT, 'overview-dark.png') });
    await ctx.close(); console.log('ok overview');
  }
  {
    const ctx = await b.newContext({ ...devices['iPhone 13'] });
    await ctx.addInitScript(`localStorage.setItem('oceanor-profile', JSON.stringify({profile:'complet',hidden:[]})); localStorage.setItem('oceanor-theme','dark');`);
    const p = await ctx.newPage(); await p.route('**/api/**', replay);
    await p.goto(BASE + '#/'); await p.waitForSelector('canvas'); await p.waitForTimeout(2000);
    await p.screenshot({ path: path.join(OUT, 'mobile-overview.png') });
    await ctx.close(); console.log('ok mobile');
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
