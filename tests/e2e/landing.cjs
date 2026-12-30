// Page de présentation (`/`) et passage vers l'application (`/app`).
// Usage : npm run dev (port 3000) puis node tests/e2e/landing.cjs — Playwright et Chromium requis.
// L'API /api/* est SIMULÉE (tests/e2e/mock-api.cjs) pour les parcours dans l'application ; la page de présentation,
// elle, ne doit faire AUCUN appel /api (vérifié ici). Ce parcours ne valide pas les sources NOAA.
const { chromium } = require('playwright');
const route = require('./mock-api.cjs');
const BASE = process.env.BASE || 'http://localhost:3000';
const TITLE = "Oceanor — Explorer et comprendre l'évolution des océans";
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
const seed = () => { if (!localStorage.getItem('oceanor-profile')) localStorage.setItem('oceanor-profile', JSON.stringify({ profile: 'complet', hidden: [] })); };

(async () => {
  const b = await chromium.launch();
  const errors = [];
  const watch = (p) => { p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); };
  const newPage = async (opts = {}, { seeded = true, calls } = {}) => {
    // Service worker bloqué : ses requêtes /api échapperaient à la simulation (il est testé par sw-landing.cjs).
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block', ...opts });
    if (seeded) await ctx.addInitScript(seed);
    const p = await ctx.newPage(); watch(p);
    await p.route('**/api/**', (r) => { calls && calls.push(r.request().url()); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(route(r.request().url())) }); });
    return { ctx, p };
  };

  // 1. La page de présentation, sans profil enregistré : pas de questionnaire, aucun appel /api
  {
    const calls = [];
    const { ctx, p } = await newPage({}, { seeded: false, calls });
    await p.goto(BASE + '/');
    await p.waitForSelector('h1:has-text("L\'océan change")', { timeout: 15000 });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await p.waitForTimeout(800);
    ok('Présentation : `/` affiche la page de présentation', (await p.locator('h1').count()) === 1 && p.url() === BASE + '/');
    ok('Présentation : aucun appel /api', calls.length === 0, `${calls.length} appel(s)`);
    ok('Présentation : pas de questionnaire d\'accueil', (await p.locator('[role=dialog]').count()) === 0);
    ok('Présentation : titre SEO', (await p.title()) === TITLE, await p.title());
    const sections = await p.$$eval('main h2', (h) => h.map((x) => x.textContent.trim()));
    const expected = ["Observer l'océan, au-delà des apparences.", 'Un océan, plusieurs perspectives.', "La température de surface ne raconte pas toute l'histoire.", 'La science accessible à chacun.', 'Des données réelles. Une méthodologie documentée.', "L'océan est notre plus grand système climatique."];
    ok('Présentation : un seul h1 et les sections attendues (h2)', expected.every((t) => sections.some((s) => s.startsWith(t))), sections.length + ' h2');
    const imgs = await p.$$eval('img', (l) => l.map((i) => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), w: i.naturalWidth, inHeaderOrFooter: !!i.closest('header, footer') })));
    const bad = imgs.filter((i) => i.alt === null || (!i.inHeaderOrFooter && i.alt.trim().length < 20));
    ok('Présentation : texte alternatif sur chaque image (logos décoratifs alt="")', bad.length === 0, `${imgs.length} images, ${bad.map((x) => x.src).join(' ')}`);
    const broken = imgs.filter((i) => !i.w);
    ok('Présentation : toutes les images se chargent', broken.length === 0, broken.map((x) => x.src).join(' '));
    const captures = await p.$$eval('.lp-capture', (l) => l.filter((f) => f.querySelector('.lp-capture__badge')).map((f) => f.querySelector('figcaption').textContent));
    ok('Présentation : chaque capture réelle est légendée (« Capture réelle » + provenance)', captures.length >= 10 && captures.every((t) => t.length > 25), `${captures.length} captures`);
    const links = await p.$$eval('a[href]', (l) => l.map((a) => a.getAttribute('href')));
    ok('Liens : méthodologie scientifique', links.includes('https://github.com/nouhailler/Oceanor2/blob/main/docs/METHODOLOGIE_SCIENTIFIQUE.md'));
    ok('Liens : dépôt GitHub', links.includes('https://github.com/nouhailler/Oceanor2'));
    const anchors = links.filter((h) => /^#[a-z]/.test(h));
    const missing = [];
    for (const a of new Set(anchors)) if (!(await p.$(a))) missing.push(a);
    ok('Liens : chaque ancre de la page existe', missing.length === 0, `${new Set(anchors).size} ancres ${missing.join(' ')}`);
    await ctx.close();
  }

  // 2. Boutons du hero
  {
    const { ctx, p } = await newPage();
    await p.goto(BASE + '/');
    await p.waitForSelector('.lp-hero');
    await p.click('.lp-hero >> text=Comprendre Oceanor');
    await p.waitForTimeout(1200);
    const inView = await p.evaluate(() => { const r = document.getElementById('observer').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
    ok('Hero : « Comprendre Oceanor » fait défiler vers la présentation', inView && p.url().endsWith('/#observer') && (await p.locator('.lp-hero').count()) === 1, p.url());
    await p.evaluate(() => scrollTo(0, 0));
    await p.click('.lp-hero >> text=Explorer Oceanor');
    await p.waitForSelector('canvas', { timeout: 15000 });
    ok('Hero : « Explorer Oceanor » ouvre l\'application (/app)', new URL(p.url()).pathname === '/app' && (await p.textContent('header')).includes('Explorer'), p.url());
    // Navigation dans l'application : le chemin /app est conservé
    await p.click('header nav >> text=Explorer');
    await p.waitForSelector('text=Écart à la normale');
    ok('Application : la navigation par onglets reste sous /app', p.url() === BASE + '/app#/explorer', p.url());
    await p.click('footer >> text=Présentation');
    await p.waitForSelector('.lp-hero');
    ok('Application : le lien « Présentation » du pied de page ramène à `/`', new URL(p.url()).pathname === '/');
    await ctx.close();
  }

  // 3. Liens profonds : anciens liens `/#/…` et liens `/app#/…`
  {
    const { ctx, p } = await newPage();
    const cases = [
      ['/#/explorer?zone=mediterranean&range=5years', '/app#/explorer?zone=mediterranean&range=5years', 'text=Mer Méditerranée'],
      ['/#/cote?lat=43.2&lon=5.25', '/app#/cote?lat=43.2&lon=5.25', "text=Eau aujourd'hui"],
      ['/#/', '/app#/', 'canvas'],
      ['/#/enso', '/app#/enso', 'text=Indice ONI'],
      ['/app#/chaleur', '/app#/chaleur', 'text=Puissance moyenne'],
      ['/app#/climat', '/app#/climat', 'text=Top 10'],
      ['/app/#/reglages', '/app/#/reglages', 'text=Profil actuel']
    ];
    for (const [from, to, sel] of cases) {
      await p.goto(BASE + from);
      const shown = await p.waitForSelector(sel, { timeout: 15000 }).then(() => true, () => false);
      const now = p.url().replace(BASE, '');
      ok(`Lien profond ${from} → ${to}`, shown && now === to && (await p.locator('.lp-hero').count()) === 0, now);
    }
    // Le bouton « retour » ne renvoie pas sur l'ancienne adresse réécrite (replaceState, pas d'entrée d'historique en plus)
    await p.goto(BASE + '/#/explorer?zone=northSea&range=1year');
    await p.waitForSelector('text=Mer du Nord');
    const len = await p.evaluate(() => history.length);
    await p.click('header nav >> text=Années');
    await p.waitForSelector('text=Top 10');
    await p.goBack();
    await p.waitForSelector('text=Mer du Nord');
    ok('Lien profond réécrit : « Précédent » revient à la vue partagée', p.url() === BASE + '/app#/explorer?zone=northSea&range=1year' && (await p.evaluate(() => history.length)) === len + 1, p.url());
    await ctx.close();
  }

  // 4. Liens « Ouvrir … » des six fonctionnalités
  {
    const { ctx, p } = await newPage();
    await p.goto(BASE + '/');
    await p.waitForSelector('.lp-features');
    const hrefs = await p.$$eval('.lp-feature__link', (l) => l.map((a) => a.getAttribute('href')));
    const want = { "/app#/": 'canvas', '/app#/explorer?zone=mediterranean&range=5years': 'text=Mer Méditerranée', '/app#/climat': 'text=Top 10', '/app#/cote?lat=43.2&lon=5.25': "text=Eau aujourd'hui", '/app#/enso': 'text=Indice ONI', '/app#/chaleur': 'text=Puissance moyenne' };
    let good = 0;
    for (const h of hrefs) if (want[h] && (await p.goto(BASE + h).then(() => p.waitForSelector(want[h], { timeout: 15000 })).then(() => true, () => false))) good++;
    ok('Fonctionnalités : 6 liens, chacun ouvre la bonne vue de l\'application', hrefs.length === 6 && good === 6, `${good}/${hrefs.length}`);
    await ctx.close();
  }

  // 5. PWA installée (display-mode: standalone) : `/` ouvre l'application
  {
    const { ctx, p } = await newPage();
    await ctx.addInitScript(() => {
      const mm = window.matchMedia.bind(window);
      window.matchMedia = (q) => (q.includes('display-mode: standalone') ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false } : mm(q));
    });
    await p.goto(BASE + '/');
    const app = await p.waitForSelector('canvas', { timeout: 15000 }).then(() => true, () => false);
    ok('PWA installée : `/` ouvre directement l\'application', app && new URL(p.url()).pathname === '/app', p.url());
    await ctx.close();
  }

  // 6. Thèmes clair et sombre, partagés avec l'application
  {
    const { ctx, p } = await newPage({ colorScheme: 'light' });
    await p.goto(BASE + '/');
    await p.waitForSelector('#observer');
    const bg = () => p.$eval('#observer', (e) => getComputedStyle(e).backgroundColor);
    const light = await bg();
    await p.click('.lp-header button[aria-label^="Passer au thème"]');
    await p.waitForTimeout(200);
    const dark = await bg();
    const state = await p.evaluate(() => ({ cls: document.documentElement.className, saved: localStorage.getItem('oceanor-theme') }));
    ok('Thème : bascule clair → sombre sur la présentation', light === 'rgb(241, 247, 250)' && dark !== light && /dark/.test(state.cls) && state.saved === 'dark', `${light} → ${dark}`);
    await p.goto(BASE + '/app');
    await p.waitForSelector('canvas');
    ok('Thème : le choix est repris par l\'application', /dark/.test(await p.evaluate(() => document.documentElement.className)));
    await ctx.close();
  }

  // 7. Animations : prefers-reduced-motion respecté
  {
    const { ctx, p } = await newPage({ reducedMotion: 'reduce' });
    await p.goto(BASE + '/');
    await p.waitForSelector('.lp-reveal');
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({
      hidden: [...document.querySelectorAll('.lp-reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length,
      anim: getComputedStyle(document.querySelector('.lp-globe img')).animationName,
      smooth: getComputedStyle(document.documentElement).scrollBehavior
    }));
    ok('Réduction des animations : tout est visible, sans animation ni défilement animé', r.hidden === 0 && r.anim === 'none' && r.smooth === 'auto', JSON.stringify(r));
    await ctx.close();
  }

  // 8. Clavier : lien d'évitement, menu mobile (Échap), focus visible
  {
    const { ctx, p } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await p.goto(BASE + '/');
    await p.waitForSelector('.lp-hero');
    await p.keyboard.press('Tab');
    const first = await p.evaluate(() => document.activeElement.textContent.trim());
    await p.keyboard.press('Enter');
    const main = await p.evaluate(() => document.activeElement.id);
    ok('Clavier : le premier Tab atteint « Aller au contenu », qui place le focus sur le contenu', first === 'Aller au contenu' && main === 'lp-main', `${first} → ${main}`);
    const btn = p.locator('.lp-menu-btn');
    await btn.focus(); await p.keyboard.press('Enter');
    const opened = await p.evaluate(() => ({ exp: document.querySelector('.lp-menu-btn').getAttribute('aria-expanded'), vis: !document.getElementById('lp-mobile-menu').hidden, focus: document.activeElement.closest('#lp-mobile-menu') !== null }));
    await p.keyboard.press('Escape');
    const closed = await p.evaluate(() => ({ exp: document.querySelector('.lp-menu-btn').getAttribute('aria-expanded'), vis: !document.getElementById('lp-mobile-menu').hidden, back: document.activeElement.classList.contains('lp-menu-btn') }));
    ok('Clavier : menu mobile ouvert au clavier, Échap le ferme et rend le focus', opened.exp === 'true' && opened.vis && opened.focus && closed.exp === 'false' && !closed.vis && closed.back, JSON.stringify({ opened, closed }));
    await btn.click();
    await p.click('#lp-mobile-menu >> text=Transparence');
    await p.waitForTimeout(800);
    ok('Menu mobile : un lien ferme le menu et mène à sa section', p.url().endsWith('#transparence') && (await p.evaluate(() => document.getElementById('lp-mobile-menu').hidden)));
    await p.goto(BASE + '/'); await p.waitForSelector('.lp-hero');
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
    const outline = await p.evaluate(() => `${document.activeElement.className} ${getComputedStyle(document.activeElement).outlineStyle} ${getComputedStyle(document.activeElement).outlineWidth}`);
    ok('Clavier : contour de focus visible', /lp-brand solid 3px/.test(outline), outline);
    await ctx.close();
  }

  // 9. Tailles d'écran : aucun débordement horizontal
  for (const [w, h] of [[1920, 1080], [1366, 768], [768, 1024], [390, 844], [360, 780]]) {
    const { ctx, p } = await newPage({ viewport: { width: w, height: h } });
    await p.goto(BASE + '/');
    await p.waitForSelector('.lp-footer');
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    const m = await p.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth, wide: [...document.querySelectorAll('.lp *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.lp-cta, .lp-hero__grid-bg, .lp-sr-only')).length }));
    ok(`Écran ${w} px : pas de débordement horizontal`, m.sw <= m.iw && m.wide === 0, `${m.iw}/${m.sw} px, ${m.wide} élément(s) hors écran`);
    await ctx.close();
  }

  // 10. Contrastes (texte sur fond uni, WCAG AA 4,5:1), thèmes clair et sombre
  for (const scheme of ['light', 'dark']) {
    const { ctx, p } = await newPage({ colorScheme: scheme, reducedMotion: 'reduce' });
    await p.goto(BASE + '/');
    await p.waitForSelector('.lp-footer');
    const res = await p.evaluate(() => {
      const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const bgOf = (el) => {
        const layers = [];
        for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if ((c[3] ?? 1) > 0) { layers.push(c); if ((c[3] ?? 1) >= 1) break; } }
        let out = [6, 24, 39];
        for (const c of layers.reverse()) { const a = c[3] ?? 1; out = out.map((v, i) => c[i] * a + v * (1 - a)); }
        return out;
      };
      const worst = [];
      for (const el of document.querySelectorAll('.lp p, .lp li, .lp a, .lp h1, .lp h2, .lp h3, .lp dt, .lp dd, .lp figcaption, .lp button, .lp small, .lp strong')) {
        if (!el.textContent.trim() || el.closest('.lp-sr-only, .lp-skip, .lp-gradient-text, [hidden]') || el.classList.contains('lp-gradient-text')) continue;
        const r = el.getBoundingClientRect(); if (!r.width) continue;
        const fg = parse(getComputedStyle(el).color); const bg = bgOf(el);
        const a = fg[3] ?? 1; const mix = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
        const L1 = lum(mix), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        if (ratio < 4.5) worst.push(`${el.tagName}.${el.className} « ${el.textContent.trim().slice(0, 30)} » ${ratio.toFixed(2)}`);
      }
      return worst;
    });
    ok(`Contrastes ≥ 4,5:1 (thème ${scheme === 'light' ? 'clair' : 'sombre'})`, res.length === 0, res.slice(0, 4).join(' | ') || 'aucun texte sous le seuil');
    await ctx.close();
  }

  // 11. Référencement et partage
  {
    const { ctx, p } = await newPage();
    await p.goto(BASE + '/');
    const meta = await p.evaluate(() => {
      const g = (s) => document.querySelector(s)?.getAttribute('content') || '';
      let ld = null; try { ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); } catch (e) {}
      return { title: document.title, desc: g('meta[name="description"]'), canonical: document.querySelector('link[rel=canonical]')?.href, og: g('meta[property="og:title"]'), ogd: g('meta[property="og:description"]'), tw: g('meta[name="twitter:title"]'), card: g('meta[name="twitter:card"]'), img: g('meta[property="og:image"]'), ld };
    });
    ok('SEO : titre, description, canonique', meta.title === TITLE && meta.desc.length >= 70 && meta.desc.length <= 170 && meta.canonical === 'https://oceanor2.pages.dev/', `${meta.desc.length} caractères`);
    ok('Partage : Open Graph et Twitter Card cohérents', meta.og === TITLE && meta.tw === TITLE && meta.ogd === meta.desc && meta.card === 'summary_large_image' && meta.img === 'https://oceanor2.pages.dev/og-image.jpg');
    ok('Données structurées : WebApplication JSON-LD valide', !!meta.ld && meta.ld['@type'] === 'WebApplication' && meta.ld.isAccessibleForFree === true && meta.ld.url === 'https://oceanor2.pages.dev/');
    const man = await (await p.request.get(BASE + '/manifest.json')).json();
    ok('Manifeste PWA : identité conservée (id « / »), lancement sur /app', man.id === '/' && man.start_url === '/app');
    await ctx.close();
  }

  const unexpected = errors.filter((e) => !/Failed to load resource|net::/.test(e));
  ok('Aucune erreur console inattendue', unexpected.length === 0, unexpected.slice(0, 3).join(' | '));
  console.log(results.join('\n'));
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  console.log(`\n${results.length - failed}/${results.length} contrôles réussis`);
  await b.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.log(results.join('\n')); console.error('CRASH', e.message); process.exit(1); });
