import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateGlobalOceanMapData,
  getAnomalyColor,
  getMhwCategoryColor,
  getAbsoluteSSTColor
} from '../src/services/mapService';

describe('Carte Mondiale des Anomalies Océaniques', () => {
  test('génère une grille océanique complète couvrant les grands bassins', () => {
    const mapData = generateGlobalOceanMapData();
    assert.ok(mapData.cells.length > 500, 'La grille doit comporter au moins 500 points océaniques');
    assert.ok(mapData.summary.totalSampledOceanPoints > 500);

    // Vérification de la présence des grands bassins
    const basins = new Set(mapData.cells.map(c => c.basin));
    assert.ok(basins.has('Mer Méditerranée'), 'Doit inclure la Mer Méditerranée');
    assert.ok(basins.has('Mer du Nord'), 'Doit inclure la Mer du Nord');
    assert.ok(basins.has('Atlantique Nord'), 'Doit inclure l Atlantique Nord');
    assert.ok(basins.has('Pacifique Équatorial (Niño 3.4)'), 'Doit inclure Niño 3.4');
  });

  test('calcule une anomalie moyenne planétaire pondérée et cohérente', () => {
    const mapData = generateGlobalOceanMapData();
    const { globalMeanAnom, positivePercentage, mhwPercentage } = mapData.summary;

    // L'anomalie globale récente des océans est positive (+0.4°C à +1.0°C)
    assert.ok(globalMeanAnom > 0.2 && globalMeanAnom < 1.5, `Anomalie moyenne attendue entre +0.2 et +1.5°C, obtenu ${globalMeanAnom}`);
    assert.ok(positivePercentage > 50 && positivePercentage <= 100, `Pourcentage positif attendu > 50%, obtenu ${positivePercentage}%`);
    assert.ok(mhwPercentage >= 0 && mhwPercentage <= 100);
  });

  test('valide les échelles de couleurs et classifications thermiques', () => {
    // Anomalie très froide : bleu sombre
    const coldColor = getAnomalyColor(-2.5);
    assert.strictEqual(coldColor, '#1e3a8a');

    // Anomalie très chaude : magenta / rouge vif
    const hotColor = getAnomalyColor(3.2);
    assert.strictEqual(hotColor, '#c026d3');

    // Catégorie canicule marine extrême
    const mhwExtreme = getMhwCategoryColor('cat4');
    assert.strictEqual(mhwExtreme, '#c026d3');

    // Température absolue polaire vs tropicale
    const polarSstColor = getAbsoluteSSTColor(-0.5);
    const tropicalSstColor = getAbsoluteSSTColor(29.0);
    assert.strictEqual(polarSstColor, '#312e81');
    assert.strictEqual(tropicalSstColor, '#ef4444');
  });
});
