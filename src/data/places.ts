/** Points de référence côtiers (coordonnées légèrement au large pour tomber sur une maille océanique). */
export interface Place {
  name: string;
  region: string;
  lat: number;
  lon: number;
}

export const PLACES: Place[] = [
  { name: 'Marseille', region: 'Méditerranée', lat: 43.2, lon: 5.25 },
  { name: 'Nice', region: 'Méditerranée', lat: 43.62, lon: 7.3 },
  { name: 'Ajaccio', region: 'Corse', lat: 41.85, lon: 8.6 },
  { name: 'Perpignan', region: 'Méditerranée', lat: 42.7, lon: 3.2 },
  { name: 'Biarritz', region: 'Golfe de Gascogne', lat: 43.5, lon: -1.65 },
  { name: 'La Rochelle', region: 'Atlantique', lat: 46.1, lon: -1.4 },
  { name: 'Brest', region: 'Mer d\'Iroise', lat: 48.3, lon: -4.8 },
  { name: 'Saint-Malo', region: 'Manche', lat: 48.7, lon: -2.1 },
  { name: 'Dunkerque', region: 'Mer du Nord', lat: 51.1, lon: 2.3 },
  { name: 'Barcelone', region: 'Méditerranée', lat: 41.35, lon: 2.3 },
  { name: 'Lisbonne', region: 'Atlantique', lat: 38.65, lon: -9.4 },
  { name: 'Tenerife', region: 'Canaries', lat: 28.0, lon: -16.9 },
  { name: 'Fort-de-France', region: 'Martinique', lat: 14.55, lon: -61.15 },
  { name: 'Pointe-à-Pitre', region: 'Guadeloupe', lat: 16.15, lon: -61.5 },
  { name: 'Saint-Denis', region: 'La Réunion', lat: -20.85, lon: 55.4 },
  { name: 'Nouméa', region: 'Nouvelle-Calédonie', lat: -22.35, lon: 166.35 },
  { name: 'Papeete', region: 'Polynésie', lat: -17.5, lon: -149.65 },
  { name: 'Dakar', region: 'Sénégal', lat: 14.7, lon: -17.6 },
  { name: 'Miami', region: 'Floride', lat: 25.75, lon: -80.05 },
  { name: 'Sydney', region: 'Australie', lat: -33.85, lon: 151.35 },
  { name: 'Grande Barrière', region: 'Australie', lat: -18.3, lon: 147.7 },
  { name: 'Malé', region: 'Maldives', lat: 4.2, lon: 73.6 }
];
