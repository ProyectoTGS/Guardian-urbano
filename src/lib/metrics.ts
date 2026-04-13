export const METRIC_WINDOW_DAYS = 30;

export type MetricZone = {
  id: string;
  name: string;
  population: number;
  areaKm2: number;
};

export type MetricIncident = {
  id: string;
  zoneId: string;
  severity: number;
  status: string;
  createdAt: Date | string;
  category?: {
    group: string;
    name: string;
  } | null;
};

export type ZoneMetric = {
  zoneId: string;
  zoneName: string;
  incidents: number;
  weightedSum: number;
  ratePer1000: number;
  ratePerKm2: number;
  irz: number;
};

export type NeighborhoodValueMetric = {
  zoneId: string;
  zoneName: string;
  averageLevel: number;
  levelLabel: "Alto" | "Medio" | "Bajo";
};

export type CivicMetrics = {
  windowDays: number;
  totalIncidents: number;
  totalWeightedSum: number;
  averageIrz: number;
  zoneMetrics: ZoneMetric[];
  neighborhoodValues: NeighborhoodValueMetric[];
  statusCounts: Record<string, number>;
  categoryTrends: Array<{ group: string; count: number; weightedSum: number }>;
};

export const IRZ_METHODOLOGY = {
  perCapitaWeight: 0.6,
  spatialWeight: 0.4,
  description:
    "IRZ demo: normaliza riesgo ponderado por gravedad con 60% tasa per cápita y 40% densidad espacial. Es configurable y no debe usarse para decisiones críticas sin validación estadística.",
};

export function computeCivicMetrics(
  incidents: MetricIncident[],
  zones: MetricZone[],
  now = new Date(),
): CivicMetrics {
  const recent = incidents.filter((incident) =>
    isWithinLastDays(new Date(incident.createdAt), now, METRIC_WINDOW_DAYS),
  );

  const rawZoneMetrics = zones.map((zone) => {
    const zoneIncidents = recent.filter((incident) => incident.zoneId === zone.id);
    const weightedSum = zoneIncidents.reduce(
      (sum, incident) => sum + incident.severity,
      0,
    );
    const ratePer1000 = safeDivide(weightedSum, zone.population) * 1000;
    const ratePerKm2 = safeDivide(weightedSum, zone.areaKm2);

    return {
      zoneId: zone.id,
      zoneName: zone.name,
      incidents: zoneIncidents.length,
      weightedSum,
      ratePer1000,
      ratePerKm2,
      irz: 0,
    };
  });

  const maxPer1000 = Math.max(...rawZoneMetrics.map((metric) => metric.ratePer1000), 0);
  const maxPerKm2 = Math.max(...rawZoneMetrics.map((metric) => metric.ratePerKm2), 0);

  const zoneMetrics = rawZoneMetrics
    .map((metric) => ({
      ...metric,
      irz: Math.round(
        100 *
          (IRZ_METHODOLOGY.perCapitaWeight *
            normalize(metric.ratePer1000, maxPer1000) +
            IRZ_METHODOLOGY.spatialWeight *
              normalize(metric.ratePerKm2, maxPerKm2)),
      ),
    }))
    .sort((a, b) => b.irz - a.irz);

  const neighborhoodValues = computeNeighborhoodValues(zoneMetrics);

  const statusCounts = recent.reduce<Record<string, number>>((counts, incident) => {
    counts[incident.status] = (counts[incident.status] ?? 0) + 1;
    return counts;
  }, {});

  const categoryMap = recent.reduce<
    Record<string, { group: string; count: number; weightedSum: number }>
  >((groups, incident) => {
    const group = incident.category?.group ?? "Sin categoría";
    groups[group] ??= { group, count: 0, weightedSum: 0 };
    groups[group].count += 1;
    groups[group].weightedSum += incident.severity;
    return groups;
  }, {});

  const totalWeightedSum = recent.reduce(
    (sum, incident) => sum + incident.severity,
    0,
  );

  return {
    windowDays: METRIC_WINDOW_DAYS,
    totalIncidents: recent.length,
    totalWeightedSum,
    averageIrz:
      zoneMetrics.length === 0
        ? 0
        : Math.round(
            zoneMetrics.reduce((sum, metric) => sum + metric.irz, 0) /
              zoneMetrics.length,
          ),
    zoneMetrics,
    neighborhoodValues,
    statusCounts,
    categoryTrends: Object.values(categoryMap).sort(
      (a, b) => b.weightedSum - a.weightedSum,
    ),
  };
}

export function isWithinLastDays(date: Date, now: Date, days: number) {
  const diffMs = now.getTime() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

function normalize(value: number, max: number) {
  if (max <= 0) return 0;
  return value / max;
}

function safeDivide(value: number, divisor: number) {
  if (!Number.isFinite(divisor) || divisor <= 0) return 0;
  return value / divisor;
}

function computeNeighborhoodValues(zoneMetrics: ZoneMetric[]): NeighborhoodValueMetric[] {
  return zoneMetrics
    .map((metric) => {
      const averageLevel = Math.max(
        35,
        Math.min(90, Math.round(35 + (100 - metric.irz) * 0.55)),
      );

      return {
        zoneId: metric.zoneId,
        zoneName: metric.zoneName,
        averageLevel,
        levelLabel:
          averageLevel >= 70 ? "Alto" : averageLevel >= 55 ? "Medio" : "Bajo",
      } satisfies NeighborhoodValueMetric;
    })
    .sort((a, b) => b.averageLevel - a.averageLevel);
}
