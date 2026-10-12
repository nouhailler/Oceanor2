import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateRealisticTimeSeries } from '../src/services/datasetFallback';

describe('Générateur Synthétique de Secours (Démonstration)', () => {
  it('génère une série temporelle valide pour les différentes zones', () => {
    const zones = ['nino34', 'global', 'northAtlantic', 'mediterranean', 'northSea'];

    for (const z of zones) {
      const data = generateRealisticTimeSeries(z, 365, 7);
      assert.ok(data.length > 40, `Doit générer au moins 40 points pour 1 an (zone ${z})`);

      for (const p of data) {
        assert.ok(typeof p.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date), 'Format date ISO AAAA-MM-JJ');
        assert.ok(typeof p.timestamp === 'number' && !isNaN(p.timestamp), 'Timestamp valide');
        assert.ok(typeof p.sst === 'number' && !isNaN(p.sst), 'SST numérique');
        assert.ok(p.sst > -3 && p.sst < 40, `SST dans les limites terrestres plausibles (-3°C à 40°C) : ${p.sst}`);
        if (p.anom !== null) {
          assert.ok(p.anom > -6 && p.anom < 6, `Anomalie dans les limites plausibles (±6°C) : ${p.anom}`);
        }
      }
    }
  });

  it('débute rigoureusement en 1982 pour la série Historique (daysCount = null)', () => {
    // Série complète depuis le 1er janvier 1982
    const historicalData = generateRealisticTimeSeries('nino34', null, 30);
    assert.ok(historicalData.length > 400, 'Doit contenir plusieurs centaines de points mensuels');

    const firstPoint = historicalData[0];
    assert.equal(firstPoint.date.startsWith('1982-'), true, `Le premier point doit débuter en 1982 : ${firstPoint.date}`);
  });

  it('génère des points chronologiquement ordonnés', () => {
    const data = generateRealisticTimeSeries('global', 365 * 2, 7);
    for (let i = 1; i < data.length; i++) {
      assert.ok(
        data[i].timestamp > data[i - 1].timestamp,
        `Les points doivent être ordonnés : ${data[i - 1].date} < ${data[i].date}`
      );
    }
  });
});
