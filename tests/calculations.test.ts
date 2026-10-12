import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Calculs Climatologiques et Pondération Spatiale', () => {
  it('calcule correctement la pondération par cosinus de la latitude', () => {
    // À l'équateur (0°), cos(0) = 1.0
    const wEquator = Math.cos((0 * Math.PI) / 180);
    assert.ok(Math.abs(wEquator - 1.0) < 1e-6);

    // À 60° de latitude, cos(60°) = 0.5 (surface de maille divisée par 2)
    const w60 = Math.cos((60 * Math.PI) / 180);
    assert.ok(Math.abs(w60 - 0.5) < 1e-6);

    // À -60° de latitude (hémisphère sud), cos(-60°) = 0.5
    const wMinus60 = Math.cos((-60 * Math.PI) / 180);
    assert.ok(Math.abs(wMinus60 - 0.5) < 1e-6);
  });

  it('préserve strictement les valeurs manquantes sans les convertir en 0', () => {
    const rawAnomValues: (number | null | undefined)[] = [0.8, null, undefined, -0.4];
    
    const parsed = rawAnomValues.map((v) =>
      typeof v === 'number' && !isNaN(v) ? v : null
    );

    assert.equal(parsed[0], 0.8);
    assert.equal(parsed[1], null);
    assert.equal(parsed[2], null);
    assert.equal(parsed[3], -0.4);
    assert.notEqual(parsed[1], 0);
  });

  it('distingue la variation brute de SST du changement d anomalie sur 30 jours', () => {
    // Simulation : réchauffement saisonnier naturel de printemps (+1.5°C)
    // mais anomalie stable par rapport à la normale (+0.1°C)
    const tRef = { sst: 24.0, anom: 0.5 };
    const tEnd = { sst: 25.5, anom: 0.6 };

    const rawSstChange = Number((tEnd.sst - tRef.sst).toFixed(2));
    const anomChange = Number((tEnd.anom - tRef.anom).toFixed(2));

    assert.equal(rawSstChange, 1.5);
    assert.equal(anomChange, 0.1);
    // La variation brute inclut le cycle saisonnier, l'anomalie l'élimine
    assert.notEqual(rawSstChange, anomChange);
  });

  it('calcule la pente de tendance décennale par régression linéaire', () => {
    // Série d'anomalies sur 10 ans avec réchauffement moyen de +0.25°C par décennie
    const n = 11;
    const timesYears = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const slopeExpected = 0.025; // °C par an = +0.25°C par décennie
    const anomalies = timesYears.map((t) => Number((slopeExpected * t).toFixed(3)));

    let sumT = 0;
    let sumY = 0;
    let sumTY = 0;
    let sumT2 = 0;

    for (let i = 0; i < n; i++) {
      const t = timesYears[i];
      const y = anomalies[i];
      sumT += t;
      sumY += y;
      sumTY += t * y;
      sumT2 += t * t;
    }

    const meanT = sumT / n;
    const meanY = sumY / n;
    const denom = sumT2 - n * meanT * meanT;
    const slopePerYear = (sumTY - n * meanT * meanY) / denom;
    const slopePerDecade = Number((slopePerYear * 10).toFixed(2));

    assert.equal(slopePerDecade, 0.25);
  });
});
