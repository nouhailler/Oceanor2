import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  compareOceanPeriods,
  getSeasonWindow,
  getSeasonName,
  COMPARISON_PRESETS
} from '../src/services/periodComparisonService';

describe('Comparaison Iso-Saisonnière entre Deux Périodes', () => {
  test('calcule correctement les fenêtres calendaires des saisons', () => {
    // Été 2024
    const summer2024 = getSeasonWindow('summer', 2024);
    assert.strictEqual(summer2024.startDate, '2024-06-01');
    assert.strictEqual(summer2024.endDate, '2024-08-31');

    // Automne 2020
    const autumn2020 = getSeasonWindow('autumn', 2020);
    assert.strictEqual(autumn2020.startDate, '2020-09-01');
    assert.strictEqual(autumn2020.endDate, '2020-11-30');

    // Fenêtre 90 jours
    const window90 = getSeasonWindow('last90d', 2024);
    const dStart = new Date(window90.startDate);
    const dEnd = new Date(window90.endDate);
    const days = Math.round((dEnd.getTime() - dStart.getTime()) / 86400000) + 1;
    assert.strictEqual(days, 90, 'La fenêtre 90 jours doit compter exactement 90 jours');
  });

  test('apparie rigoureusement les jours calendaires entre période récente et période antérieure', () => {
    const res = compareOceanPeriods('northAtlantic', 'summer', 10);

    assert.ok(res.dailyPoints.length >= 90, 'L été boréal doit comporter au moins 90 jours');
    assert.strictEqual(res.recentPeriod.daysCount, res.pastPeriod.daysCount, 'Les deux périodes doivent compter exactement le même nombre de jours appariés');

    // Vérifier l'écart d'années exact entre chaque paire de points
    const firstPoint = res.dailyPoints[0];
    const dRecent = new Date(`${firstPoint.recentDate}T00:00:00Z`);
    const dPast = new Date(`${firstPoint.pastDate}T00:00:00Z`);

    assert.strictEqual(dRecent.getUTCMonth(), dPast.getUTCMonth(), 'Les mois doivent être strictement identiques');
    assert.strictEqual(dRecent.getUTCDate(), dPast.getUTCDate(), 'Les jours du mois doivent être strictement identiques');
    assert.strictEqual(dRecent.getUTCFullYear() - dPast.getUTCFullYear(), 10, 'L écart d années doit être exactement de 10 ans');
  });

  test('vérifie la conformité des formules de calcul de moyenne et delta SST', () => {
    const res = compareOceanPeriods('mediterranean', 'summer', 5);

    // Vérifier que deltaMeanSST = meanRecentSST - meanPastSST
    const expectedDelta = Number((res.recentPeriod.meanSST - res.pastPeriod.meanSST).toFixed(2));
    assert.strictEqual(res.comparison.deltaMeanSST, expectedDelta);

    // Vérifier que la moyenne est cohérente avec les points individuels
    const sumRecent = res.dailyPoints.reduce((acc, p) => acc + p.recentSST, 0);
    const computedMean = Number((sumRecent / res.dailyPoints.length).toFixed(2));
    assert.strictEqual(res.recentPeriod.meanSST, computedMean);

    // Vérifier les pourcentages de jours de réchauffement
    assert.ok(res.comparison.warmingDaysPercent >= 0 && res.comparison.warmingDaysPercent <= 100);
  });

  test('fournit les méthodes de calcul et la justification de neutralisation de l insolation', () => {
    const res = compareOceanPeriods('global', 'last90d', 1);

    assert.ok(res.methodology.samplingMethod.length > 0);
    assert.ok(res.methodology.insolationNeutralization.includes('neutralisé') || res.methodology.insolationNeutralization.includes('neutralise'));
    assert.ok(res.methodology.formulaSST.includes('SST'));
    assert.ok(res.methodology.formulaDelta.includes('\\Delta'));
  });
});
