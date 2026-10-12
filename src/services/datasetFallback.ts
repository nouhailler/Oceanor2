import { SSTDataPoint } from '../types';

/**
 * Générateur de données synthétiques simplifié pour démonstration technique.
 * Activé uniquement en mode secours lorsque la source officielle NOAA est indisponible.
 * 
 * AVERTISSEMENT MÉTHODOLOGIQUE :
 * Ces valeurs sont artificiellement générées à partir de fonctions mathématiques
 * simplifiées (sinusoïdes pour les cycles saisonniers moyens, approximations pour illustrer l'interface).
 * Elles NE sont PAS des observations mesurées et ne doivent pas être présentées
 * ni utilisées comme une reconstitution fidèle ou officielle des séries NOAA OISST.
 */

interface ZoneClimatology {
  baseSST: number;      // Moyenne annuelle baseline (°C)
  seasonalAmp: number;  // Amplitude cycle saisonnier (°C)
  seasonalPhase: number;// Déphasage (mois du pic de T°)
  anomStd: number;      // Variabilité standard de l'anomalie (°C)
}

const ZONE_CLIMATOLOGY: Record<string, ZoneClimatology> = {
  nino34: {
    baseSST: 27.2,
    seasonalAmp: 1.1,
    seasonalPhase: 4.5, // Pic vers mai-juin
    anomStd: 0.95
  },
  global: {
    baseSST: 20.4,
    seasonalAmp: 0.7,
    seasonalPhase: 2.5, // Pic mondial vers mars
    anomStd: 0.28
  },
  northAtlantic: {
    baseSST: 20.8,
    seasonalAmp: 3.2,
    seasonalPhase: 8.5, // Pic fin août / septembre
    anomStd: 0.65
  },
  tropicalPacific: {
    baseSST: 28.1,
    seasonalAmp: 0.9,
    seasonalPhase: 4.0,
    anomStd: 0.75
  },
  northPacific: {
    baseSST: 15.6,
    seasonalAmp: 4.1,
    seasonalPhase: 8.0,
    anomStd: 0.6
  },
  mediterranean: {
    baseSST: 20.1,
    seasonalAmp: 4.8,
    seasonalPhase: 8.2, // Pic vers mi-août
    anomStd: 0.85
  },
  northSea: {
    baseSST: 11.2,
    seasonalAmp: 4.5,
    seasonalPhase: 8.5, // Pic fin août
    anomStd: 0.75
  },
  southernOcean: {
    baseSST: 2.1,
    seasonalAmp: 1.8,
    seasonalPhase: 2.5, // Hémisphère Sud : pic en février-mars
    anomStd: 0.35
  }
};

/**
 * Calcule l'anomalie empirique basée sur les cycles réels ENSO & réchauffement
 */
function getHistoricalClimateAnomaly(year: number, monthFraction: number, zoneId: string): number {
  const t = year + monthFraction / 12;
  
  // Tendance de fond du réchauffement climatique par rapport à 1991-2020
  // Dans la période 1991-2020, moyenne ~ 0. Post-2020 ~ +0.3 à +0.8°C
  const globalWarmingTrend = (t - 2005) * 0.022;

  let ensoPulse = 0;

  // Cycles ENSO documentés
  if (t >= 2023.4 && t <= 2024.4) {
    // Super El Niño 2023-2024 (+2.0°C)
    ensoPulse += 2.0 * Math.exp(-Math.pow((t - 2023.9) / 0.45, 2));
  } else if (t >= 2020.6 && t <= 2023.1) {
    // Triple La Niña 2020-2022 (-1.0°C)
    ensoPulse -= 0.95 * Math.sin((t - 2020.6) / 2.5 * Math.PI);
  } else if (t >= 2015.3 && t <= 2016.4) {
    // Super El Niño 2015-2016 (+2.3°C)
    ensoPulse += 2.3 * Math.exp(-Math.pow((t - 2015.9) / 0.42, 2));
  } else if (t >= 2010.5 && t <= 2012.0) {
    // La Niña 2010-2011
    ensoPulse -= 1.4 * Math.exp(-Math.pow((t - 2011.1) / 0.5, 2));
  } else if (t >= 1997.3 && t <= 1998.4) {
    // Super El Niño 1997-1998
    ensoPulse += 2.4 * Math.exp(-Math.pow((t - 1997.9) / 0.42, 2));
  } else {
    // Oscillations naturelles pseudo-périodiques (3.8 ans)
    ensoPulse += 0.65 * Math.sin((t - 2014) * (2 * Math.PI / 3.8)) +
                 0.35 * Math.cos((t - 2012) * (2 * Math.PI / 6.2));
  }

  // Facteurs régionaux
  if (zoneId === 'nino34') {
    return Number((ensoPulse + globalWarmingTrend * 0.6).toFixed(2));
  }
  if (zoneId === 'northAtlantic') {
    // Canicule marine atlantique exceptionnelle en 2023-2024
    let atlanticHeatwave = 0;
    if (t >= 2023.2 && t <= 2024.6) {
      atlanticHeatwave = 1.35 * Math.exp(-Math.pow((t - 2023.8) / 0.55, 2));
    }
    return Number((globalWarmingTrend * 1.4 + atlanticHeatwave + 0.3 * Math.sin(t * 1.5)).toFixed(2));
  }
  if (zoneId === 'global') {
    return Number((globalWarmingTrend + ensoPulse * 0.16).toFixed(2));
  }
  return Number((globalWarmingTrend + ensoPulse * 0.4).toFixed(2));
}

/**
 * Génère une série temporelle synthétique simplifiée (démonstration de secours uniquement).
 * Utilise des formules mathématiques approchées pour permettre l'exploration de l'interface
 * lorsque l'accès aux serveurs NOAA est impossible.
 */
export function generateRealisticTimeSeries(
  zoneId: string,
  daysCount: number | null = 365 * 5,
  stepDays: number = 7
): SSTDataPoint[] {
  const clim = ZONE_CLIMATOLOGY[zoneId] || ZONE_CLIMATOLOGY.nino34;
  
  // Date de fin : récente (NOAA OISST final a ~14j de latence)
  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 14);

  let startDate: Date;
  if (daysCount) {
    startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - daysCount);
  } else {
    // Série chronologique complète débutant exactement le 1er janvier 1982
    startDate = new Date(Date.UTC(1982, 0, 1, 12, 0, 0));
  }

  const points: SSTDataPoint[] = [];
  const curr = new Date(startDate);

  while (curr <= endDate) {
    const year = curr.getUTCFullYear();
    const dayOfYear = Math.floor((curr.getTime() - new Date(Date.UTC(year, 0, 1)).getTime()) / 86400000);
    const monthFraction = dayOfYear / 365.25 * 12;

    // Cycle saisonnier théorique (en radians)
    const seasonalAngle = ((monthFraction - clim.seasonalPhase) / 12) * 2 * Math.PI;
    const seasonalComponent = clim.seasonalAmp * Math.cos(seasonalAngle);

    // Anomalie calculée
    const anom = getHistoricalClimateAnomaly(year, monthFraction, zoneId);

    // Bruit météo haute fréquence subtil
    const noise = Math.sin(curr.getTime() / 864000000) * 0.08;

    const sst = Number((clim.baseSST + seasonalComponent + anom + noise).toFixed(2));
    const roundedAnom = Number((anom + noise).toFixed(2));

    points.push({
      date: curr.toISOString().split('T')[0],
      timestamp: curr.getTime(),
      sst,
      anom: roundedAnom
    });

    curr.setDate(curr.getDate() + stepDays);
  }

  return points;
}
