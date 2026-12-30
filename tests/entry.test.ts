/**
 * Aiguillage page de présentation (`/`) ↔ application (`/app`) — src/lib/entry.ts.
 * Les anciens liens partagés `/#/…` doivent ouvrir l'application à l'identique.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appLink, decideEntry, isAppPath } from '../src/lib/entry';

describe('Aiguillage / ↔ /app', () => {
  it('`/` sans hash ouvre la page de présentation', () => {
    assert.deepEqual(decideEntry({ pathname: '/', hash: '' }), { space: 'landing' });
  });

  it('les ancres de la présentation (#comprendre) restent sur la présentation', () => {
    assert.deepEqual(decideEntry({ pathname: '/', hash: '#comprendre' }), { space: 'landing' });
  });

  it('`/app`, `/app/` et `/app/…` ouvrent l’application sans réécriture', () => {
    for (const pathname of ['/app', '/app/', '/app/index.html']) {
      assert.deepEqual(decideEntry({ pathname, hash: '#/explorer?zone=mediterranean&range=5years' }), { space: 'app' });
    }
  });

  it('un fichier ou un chemin qui commence seulement par « app » n’est pas l’application', () => {
    assert.equal(isAppPath('/apple-touch-icon.png'), false);
    assert.equal(isAppPath('/application'), false);
  });

  it('un ancien lien partagé `/#/…` est réécrit en `/app#/…`, hash conservé à l’identique', () => {
    const links = ['#/', '#/explorer?zone=mediterranean&range=5years', '#/cote?lat=43.2&lon=5.25', '#/climat', '#/enso', '#/chaleur', '#/apprendre', '#/reglages'];
    for (const hash of links) {
      assert.deepEqual(decideEntry({ pathname: '/', hash }), { space: 'app', replaceWith: `/app${hash}` });
    }
  });

  it('la query de la page est conservée avec le hash', () => {
    assert.deepEqual(decideEntry({ pathname: '/', search: '?utm=x', hash: '#/enso' }), { space: 'app', replaceWith: '/app?utm=x#/enso' });
  });

  it('une PWA installée qui se lance sur `/` ouvre l’application', () => {
    assert.deepEqual(decideEntry({ pathname: '/', hash: '', standalone: true }), { space: 'app', replaceWith: '/app' });
  });

  it('liens de la présentation vers l’application', () => {
    assert.equal(appLink(), '/app#/');
    assert.equal(appLink('explorer', 'zone=mediterranean&range=5years'), '/app#/explorer?zone=mediterranean&range=5years');
  });

  it('le manifeste garde l’identité de l’application installée et lance /app', () => {
    const m = JSON.parse(readFileSync(new URL('../public/manifest.json', import.meta.url), 'utf8'));
    assert.equal(m.id, '/');
    assert.equal(m.start_url, '/app');
    assert.equal(m.scope, '/');
  });

  it('la page de présentation n’utilise ni l’API ni les calculs scientifiques', () => {
    const dir = new URL('../src/landing/', import.meta.url);
    const files = ['LandingPage.tsx', 'Header.tsx', 'Hero.tsx', 'OceanDataSection.tsx', 'FeatureSection.tsx', 'ClimateSection.tsx', 'AudienceProfiles.tsx', 'ScientificTransparency.tsx', 'TechnicalFeatures.tsx', 'CallToAction.tsx', 'Footer.tsx', 'Capture.tsx', 'content.ts'];
    for (const f of files) {
      const src = readFileSync(new URL(f, dir), 'utf8');
      assert.doesNotMatch(src, /services\/api|useApi|lib\/analysis|['"`]\/api\//, f);
    }
  });
});
