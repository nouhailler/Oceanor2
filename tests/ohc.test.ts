import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  getOceanHeatContentData,
  OHC_HISTORICAL_SERIES,
  OCEAN_VERTICAL_PROFILE,
  REGIONAL_HEAT_STORAGE,
  SST_VS_OHC_COMPARISON
} from '../src/services/oceanHeatContentService';

describe('Contenu Thermique Océanique (Ocean Heat Content - OHC)', () => {
  test('fournit une série chronologique continue et cohérente de 1960 à nos jours', () => {
    const data = getOceanHeatContentData();
    assert.ok(data.timeSeries.length >= 15, 'La série OHC doit comporter au moins 15 jalons temporels');

    const first = data.timeSeries[0];
    const last = data.timeSeries[data.timeSeries.length - 1];

    assert.strictEqual(first.year, 1960);
    assert.ok(last.year >= 2024);

    // L'OHC profond (0-2000m) montre une hausse continue et dépasse 400 ZJ récemment
    assert.ok(last.ohc0_2000m > 400, `L OHC 0-2000m récent doit dépasser 400 ZJ, obtenu ${last.ohc0_2000m}`);
    assert.ok(last.ohc0_700m > 250, `L OHC 0-700m récent doit dépasser 250 ZJ, obtenu ${last.ohc0_700m}`);

    // La chaleur 0-2000m englobe la tranche 0-700m donc ohc0_2000m > ohc0_700m
    assert.ok(last.ohc0_2000m > last.ohc0_700m);
  });

  test('valide le profil vertical bathymétrique de 0 à 2 000 mètres', () => {
    const profile = OCEAN_VERTICAL_PROFILE;
    assert.ok(profile.length >= 8);

    // Vérifier la décroissance thermique avec la profondeur
    const surface = profile[0];
    const deep = profile[profile.length - 1];

    assert.strictEqual(surface.depth, 0);
    assert.strictEqual(deep.depth, 2000);

    assert.ok(surface.tempCurrent > deep.tempCurrent);
    assert.ok(surface.deltaTemp > deep.deltaTemp);
  });

  test('vérifie la cohérence des pourcentages de stockage thermique régional', () => {
    const regions = REGIONAL_HEAT_STORAGE;
    const totalShare = regions.reduce((sum, r) => sum + r.sharePercent, 0);
    assert.strictEqual(totalShare, 100, 'La somme des parts régionales doit être égale à 100%');

    // L'Océan Austral est le plus grand puits (> 50%)
    const southernOcean = regions.find(r => r.region.includes('Austral'));
    assert.ok(southernOcean && southernOcean.sharePercent >= 50);
  });

  test('vérifie le tableau comparatif rigoureux entre SST et OHC', () => {
    const table = SST_VS_OHC_COMPARISON;
    assert.ok(table.length >= 5);

    const physicalQuantity = table.find(t => t.criterion.includes('physique'));
    assert.ok(physicalQuantity);
    assert.ok(physicalQuantity.sst.includes('Température'));
    assert.ok(physicalQuantity.ohc.includes('Zettajoule') || physicalQuantity.ohc.includes('calorifique') || physicalQuantity.ohc.includes('Énergie'));

    const depth = table.find(t => t.criterion.includes('Profondeur'));
    assert.ok(depth);
    assert.ok(depth.ohc.includes('700') && depth.ohc.includes('2 000'));
  });
});
