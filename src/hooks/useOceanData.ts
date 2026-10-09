import { useState, useEffect, useCallback, useMemo } from 'react';
import { SSTDataPoint, OceanMetrics } from '../types';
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
        thirtyDayTrend: null,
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
    
    // Tendance sur les 4 derniers points (~30 jours)
    let trend: number | null = null;
    if (data.length >= 4) {
      const recent = data[data.length - 1].sst;
      const prev = data[data.length - 4].sst;
      trend = Number((recent - prev).toFixed(2));
    }

    // Statut ENSO (basé sur l'anomalie Niño 3.4)
    let ensoStatus: 'el-nino' | 'la-nina' | 'neutre' = 'neutre';
    const anomRef = lastPoint.anom;
    if (selectedZone === 'nino34' || selectedZone === 'tropicalPacific') {
      if (anomRef >= 0.5) ensoStatus = 'el-nino';
      else if (anomRef <= -0.5) ensoStatus = 'la-nina';
    }

    return {
      currentSST: lastPoint.sst,
      currentAnom: lastPoint.anom,
      minSST: Number(min.toFixed(2)),
      maxSST: Number(max.toFixed(2)),
      avgSST: avg,
      ensoStatus,
      thirtyDayTrend: trend,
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
