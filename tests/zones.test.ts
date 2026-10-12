import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ZONES, TIME_RANGES, getOptimalSpatialStride } from '../src/services/zones';

describe('Zones Océaniques et Échelles Temporelles', () => {
  it('contient toutes les zones requises et promises par la documentation', () => {
    const requiredZones = [
      'nino34',
      'global',
      'northAtlantic',
      'tropicalPacific',
      'northPacific',
      'mediterranean',
      'northSea',
      'southernOcean'
    ];

    for (const z of requiredZones) {
      assert.ok(ZONES[z], `La zone ${z} doit être définie dans ZONES`);
      assert.ok(ZONES[z].name, `La zone ${z} doit avoir un nom`);
      assert.ok(Array.isArray(ZONES[z].lat), `La zone ${z} doit avoir des coordonnées lat`);
      assert.ok(Array.isArray(ZONES[z].lon), `La zone ${z} doit avoir des coordonnées lon`);
      assert.ok(ZONES[z].typicalRange, `La zone ${z} doit avoir une plage typique`);
    }
  });

  it('valide la cohérence des bornes de latitude et longitude', () => {
    for (const [id, zone] of Object.entries(ZONES)) {
      assert.ok(zone.lat[0] < zone.lat[1], `Latitude min doit être inférieure à max pour ${id}`);
      assert.ok(zone.lat[0] >= -90 && zone.lat[1] <= 90, `Latitudes valides [-90, 90] pour ${id}`);
      assert.ok(zone.lon[0] < zone.lon[1], `Longitude min doit être inférieure à max pour ${id}`);
    }
  });

  it('calcule un pas spatial adapté à la taille de la zone', () => {
    // Niño 3.4 est une zone resserrée (10° lat) -> pas serré 2 (0.5°)
    const strideNino = getOptimalSpatialStride('nino34', '5years');
    assert.equal(strideNino, 2);

    // Océan Global est très large (120° lat) -> pas 6 ou 8 (1.5° ou 2.0°)
    const strideGlobal5 = getOptimalSpatialStride('global', '5years');
    assert.equal(strideGlobal5, 6);

    const strideGlobalAll = getOptimalSpatialStride('global', 'all');
    assert.equal(strideGlobalAll, 8);
  });

  it('configure correctement la période historique depuis 1982', () => {
    assert.ok(TIME_RANGES.all, 'La période all doit être définie');
    assert.equal(TIME_RANGES.all.days, null, 'all.days doit être null pour signifier le début historique');
    assert.ok(TIME_RANGES.all.description.includes('1982'), 'La description doit mentionner 1982');
  });
});
