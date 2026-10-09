import React from 'react';
import { ObservationSection } from './ObservationSection';
import { OceanMetrics, GeographicZone } from '../types';

interface MetricsCardsProps {
  metrics: OceanMetrics;
  zone: GeographicZone;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({ metrics, zone }) => {
  return <ObservationSection metrics={metrics} zone={zone} />;
};
