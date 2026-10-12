import { useState, useEffect, useCallback, useMemo } from 'react';
import { SSTDataPoint, OceanMetrics, EnsoObservation } from '../types';
import { ZONES, TIME_RANGES } from '../services/zones';
import { fetchOceanData, FetchResult } from '../services/noaaService';

export function useOceanData(initialZone = 'nino34', initialTimeRange = '5years') {
  const [selectedZone, setSelectedZone] = useState<string>(initialZone);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>(initialTimeRange);
  const [data, setData] = useState<SSTDataPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'live' | 'cache' | 'fallback'>('live');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() => !navigator.onLine);

  // Écouteur réseau natif
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Chargement des données sans double appel
  const loadData = useCallback(async (zoneId: string, rangeId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res: FetchResult = await fetchOceanData(zoneId, rangeId);
      setData(res.data);
      setDataSource(res.source);
      setLastUpdated(res.lastUpdated);
      if (res.errorMessage && res.source === 'fallback') {
        setError(res.errorMessage);
      }
    } catch (err: any) {
      setError(err?.message || 'Erreur lors de la récupération des données.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Déclenché uniquement lorsque la zone ou la plage change
  useEffect(() => {
    loadData(selectedZone, selectedTimeRange);
  }, [selectedZone, selectedTimeRange, loadData]);

  // Calcul dynamique des métriques clés (KPIs)
  const metrics: OceanMetrics = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        currentSST: null,
        currentAnom: null,
        minSST: null,
        maxSST: null,
        avgSST: null,
        ensoStatus: 'neutre',
        ensoObservation: {
          isNino34Zone: selectedZone === 'nino34',
          pointAnomaly: null,
          interpretation: 'non-applicable',
          interpretationLabel: 'Données en cours de chargement',
          threeMonthMeanAnom: null,
          threeMonthDaysCount: 0,
          oniThresholdMet: null,
          officialDiagnosisNote: ''
        },
        thirtyDayTrend: null,
        rawSstChange: null,
        anomChange: null,
        comparisonDaysSpan: null,
        comparisonReferenceDate: null,
        comparisonEndDate: null,
        longTermTrendSlopePerDecade: null,
        isLongTermSignificant: false,
        recordDate: null,
        totalPoints: 0
      };
    }

    const lastPoint = data[data.length - 1];
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (let i = 0; i < data.length; i++) {
      const v = data[i].sst;
      if (v < min) min = v;
      if (v > max) max = v;
      sum += v;
    }

    const avg = Number((sum / data.length).toFixed(2));
    
    // 1. Évolution sur une fenêtre temporelle RÉELLEMENT définie (~30 jours calendaires réels)
    // Contrairement à un pas d'indices fixe (ex: data.length - 4), on recherche le point dont la date
    // est la plus proche de (lastPoint.timestamp - 30 jours), garantissant une comparaison temporelle exacte.
    const TARGET_WINDOW_DAYS = 30;
    const targetMs = lastPoint.timestamp - TARGET_WINDOW_DAYS * 24 * 60 * 60 * 1000;

    let bestRefPoint: SSTDataPoint | null = null;
    let minTimeDiff = Infinity;

    for (let i = 0; i < data.length - 1; i++) {
      const diff = Math.abs(data[i].timestamp - targetMs);
      if (diff < minTimeDiff) {
        minTimeDiff = diff;
        bestRefPoint = data[i];
      }
    }

    let rawSstChange: number | null = null;
    let anomChange: number | null = null;
    let comparisonDaysSpan: number | null = null;
    let comparisonReferenceDate: string | null = null;
    let comparisonEndDate: string | null = lastPoint.date;

    if (bestRefPoint) {
      // Écart réel en jours entiers entre le point de référence et le dernier point
      comparisonDaysSpan = Math.max(
        1,
        Math.round((lastPoint.timestamp - bestRefPoint.timestamp) / (24 * 60 * 60 * 1000))
      );
      // Variation de la température brute de surface (inclut le cycle saisonnier naturel)
      rawSstChange = Number((lastPoint.sst - bestRefPoint.sst).toFixed(2));
      // Variation de l'anomalie de température (cycle saisonnier soustrait = signal de dérive thermique)
      // Ne pas calculer si l'anomalie est manquante pour l'un des deux points
      if (lastPoint.anom !== null && bestRefPoint.anom !== null) {
        anomChange = Number((lastPoint.anom - bestRefPoint.anom).toFixed(2));
      } else {
        anomChange = null;
      }
      comparisonReferenceDate = bestRefPoint.date;
    }

    // 2. Tendance climatique statistique de fond (régression linéaire sur l'anomalie)
    // Réservée aux séries temporelles d'une durée suffisante (>= 3 ans) pour filtrer la variabilité intra-saisonnière
    let longTermTrendSlopePerDecade: number | null = null;
    let isLongTermSignificant = false;

    // Filtrer uniquement les points ayant une anomalie valide (exclure les données manquantes)
    const validAnomPoints = data.filter(
      (p): p is SSTDataPoint & { anom: number } => p.anom !== null && typeof p.anom === 'number' && !isNaN(p.anom)
    );

    if (validAnomPoints.length >= 10) {
      const t0 = validAnomPoints[0].timestamp;
      const tn = validAnomPoints[validAnomPoints.length - 1].timestamp;
      const totalYears = (tn - t0) / (365.25 * 24 * 60 * 60 * 1000);

      if (totalYears >= 3.0) {
        isLongTermSignificant = true;
        let sumT = 0;
        let sumY = 0;
        let sumTY = 0;
        let sumT2 = 0;
        const n = validAnomPoints.length;

        for (let i = 0; i < n; i++) {
          const t = (validAnomPoints[i].timestamp - t0) / (365.25 * 24 * 60 * 60 * 1000); // Temps en années
          const y = validAnomPoints[i].anom;
          sumT += t;
          sumY += y;
          sumTY += t * y;
          sumT2 += t * t;
        }

        const meanT = sumT / n;
        const meanY = sumY / n;
        const denom = sumT2 - n * meanT * meanT;
        if (Math.abs(denom) > 1e-7) {
          const slopePerYear = (sumTY - n * meanT * meanY) / denom;
          // Pente décennale = pente annuelle * 10
          longTermTrendSlopePerDecade = Number((slopePerYear * 10).toFixed(2));
        }
      }
    }

    // 3. Suivi ENSO rigoureux (Réservé exclusivement à la zone de référence mondiale Niño 3.4)
    // Distingue :
    // - Observation : anomalie ponctuelle mesurée au dernier pas
    // - Interprétation : anomalie compatible avec une phase chaude ou froide
    // - Diagnostic ENSO : indice officiel ONI (moyenne 3 mois glissants) et critère de persistance (5 trimestres)
    const isNino34 = selectedZone === 'nino34';
    let ensoStatus: 'el-nino' | 'la-nina' | 'neutre' = 'neutre';
    let interpretation: 'compatible-chaud' | 'compatible-froid' | 'neutre' | 'non-applicable' = 'non-applicable';
    let interpretationLabel = 'Non applicable à cette zone';
    let threeMonthMeanAnom: number | null = null;
    let threeMonthDaysCount = 0;
    let oniThresholdMet: 'chaud' | 'froid' | 'neutre' | null = null;
    let officialDiagnosisNote = '';

    if (isNino34) {
      const pointAnom = lastPoint.anom;

      // 3.1 Interprétation de l'observation ponctuelle (boîte Niño 3.4 uniquement)
      // Ne pas calculer d'interprétation si l'anomalie du point est manquante
      if (pointAnom !== null && typeof pointAnom === 'number' && !isNaN(pointAnom)) {
        if (pointAnom >= 0.5) {
          interpretation = 'compatible-chaud';
          interpretationLabel = 'Anomalie ponctuelle compatible phase chaude';
          ensoStatus = 'el-nino'; // Rétro-compatibilité
        } else if (pointAnom <= -0.5) {
          interpretation = 'compatible-froid';
          interpretationLabel = 'Anomalie ponctuelle compatible phase froide';
          ensoStatus = 'la-nina'; // Rétro-compatibilité
        } else {
          interpretation = 'neutre';
          interpretationLabel = 'Anomalie ponctuelle dans la plage neutre (±0.5 °C)';
          ensoStatus = 'neutre';
        }
      } else {
        interpretation = 'non-applicable';
        interpretationLabel = 'Anomalie absente au dernier relevé (non calculable)';
        ensoStatus = 'neutre';
      }

      // 3.2 Calcul de l'indice trimestriel glissant (~90 jours) pour l'indice ONI
      const ONI_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;
      const oniWindowStartMs = lastPoint.timestamp - ONI_WINDOW_MS;
      // Filtrer strictement les points ayant une anomalie valide
      const recent90DaysPoints = data.filter(
        (p): p is SSTDataPoint & { anom: number } =>
          p.timestamp >= oniWindowStartMs && p.anom !== null && typeof p.anom === 'number' && !isNaN(p.anom)
      );

      if (recent90DaysPoints.length >= 2) {
        const sumAnom90 = recent90DaysPoints.reduce((acc, p) => acc + p.anom, 0);
        threeMonthMeanAnom = Number((sumAnom90 / recent90DaysPoints.length).toFixed(2));
        threeMonthDaysCount = Math.max(
          1,
          Math.round((lastPoint.timestamp - recent90DaysPoints[0].timestamp) / (24 * 60 * 60 * 1000))
        );

        if (threeMonthMeanAnom >= 0.5) {
          oniThresholdMet = 'chaud';
        } else if (threeMonthMeanAnom <= -0.5) {
          oniThresholdMet = 'froid';
        } else {
          oniThresholdMet = 'neutre';
        }
      }

      // 3.3 Note explicite rappelant les règles du diagnostic officiel NOAA / CPC
      officialDiagnosisNote =
        'Le diagnostic opérationnel officiel ENSO (NOAA/CPC) repose sur l\'indice ONI (moyenne sur 3 mois glissants dans Niño 3.4), qui doit atteindre ou dépasser ±0,5 °C pendant au moins 5 saisons glissantes consécutives (critère de persistance). Une mesure ponctuelle isolée ne constitue pas un diagnostic officiel d\'El Niño ou de La Niña.';
    } else if (selectedZone === 'tropicalPacific') {
      ensoStatus = 'neutre';
      interpretation = 'non-applicable';
      interpretationLabel = 'Moyenne générale de grand bassin (hors boîte Niño 3.4)';
      officialDiagnosisNote =
        'Les seuils d\'anomalie de l\'indice ONI (±0,5 °C) sont calibrés spécifiquement sur la boîte restreinte Niño 3.4 (5°S–5°N, 170°W–120°W) et ne doivent pas être appliqués à la moyenne du Pacifique tropical dans son ensemble.';
    } else {
      ensoStatus = 'neutre';
      interpretation = 'non-applicable';
      interpretationLabel = 'Zone non-ENSO';
      officialDiagnosisNote = 'Cette région marine ne constitue pas un indicateur de référence pour l\'Oscillation Australe ENSO.';
    }

    const ensoObservation: EnsoObservation = {
      isNino34Zone: isNino34,
      pointAnomaly: isNino34 ? lastPoint.anom : null,
      interpretation,
      interpretationLabel,
      threeMonthMeanAnom: isNino34 ? threeMonthMeanAnom : null,
      threeMonthDaysCount: isNino34 ? threeMonthDaysCount : 0,
      oniThresholdMet: isNino34 ? oniThresholdMet : null,
      officialDiagnosisNote
    };

    return {
      currentSST: lastPoint.sst,
      currentAnom: lastPoint.anom,
      minSST: Number(min.toFixed(2)),
      maxSST: Number(max.toFixed(2)),
      avgSST: avg,
      ensoStatus,
      ensoObservation,
      thirtyDayTrend: anomChange ?? rawSstChange, // Rétro-compatibilité : anomalie privilégiée
      rawSstChange,
      anomChange,
      comparisonDaysSpan,
      comparisonReferenceDate,
      comparisonEndDate,
      longTermTrendSlopePerDecade,
      isLongTermSignificant,
      recordDate: lastPoint.date,
      totalPoints: data.length
    };
  }, [data, selectedZone]);

  const refresh = useCallback(() => {
    loadData(selectedZone, selectedTimeRange);
  }, [selectedZone, selectedTimeRange, loadData]);

  return {
    data,
    loading,
    error,
    dataSource,
    lastUpdated,
    isOffline,
    selectedZone,
    selectedTimeRange,
    setSelectedZone,
    setSelectedTimeRange,
    metrics,
    refresh,
    zones: ZONES,
    timeRanges: TIME_RANGES
  };
}
