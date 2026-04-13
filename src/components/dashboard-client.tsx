"use client";

import { useEffect, useState } from "react";
import { Info, Star } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import { NeighborhoodRanking } from "@/components/neighborhood-ranking";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { NeighborhoodValueMetric } from "@/lib/metrics";
import { formatNumber } from "@/lib/utils";

type MetricsResponse = {
  metrics: {
    windowDays: number;
    totalIncidents: number;
    averageIrz: number;
    neighborhoodValues: NeighborhoodValueMetric[];
    zoneMetrics: Array<{
      zoneId: string;
      zoneName: string;
      incidents: number;
      weightedSum: number;
      ratePer1000: number;
      ratePerKm2: number;
      irz: number;
    }>;
    categoryTrends: Array<{ group: string; count: number; weightedSum: number }>;
    statusCounts: Record<string, number>;
  };
  methodology: {
    perCapitaWeight: number;
    spatialWeight: number;
    description: string;
  };
};

export function DashboardClient() {
  const [data, setData] = useState<MetricsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/metrics")
      .then((response) => response.json())
      .then(setData)
      .catch(() => setError("No pudimos cargar indicadores demo."));
  }, []);

  if (error) {
    return (
      <div className="app-page">
        <ErrorState message={error} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="app-page space-y-4">
        <Skeleton className="h-[140px] rounded-[30px]" />
        <Skeleton className="h-[520px] rounded-[30px]" />
      </div>
    );
  }

  const averageRatePer1000 = data.metrics.zoneMetrics.length
    ? data.metrics.zoneMetrics.reduce((sum, zone) => sum + zone.ratePer1000, 0) /
      data.metrics.zoneMetrics.length
    : 0;

  const averageRatePerKm2 = data.metrics.zoneMetrics.length
    ? data.metrics.zoneMetrics.reduce((sum, zone) => sum + zone.ratePerKm2, 0) /
      data.metrics.zoneMetrics.length
    : 0;

  const topZone = data.metrics.zoneMetrics[0];
  const stars = Math.max(1, Math.min(5, Math.round(data.metrics.averageIrz / 20)));

  return (
    <div className="app-page">
      <div className="rounded-[34px] border border-black/6 bg-[#F8F8F8] p-5 text-[#1C1C1E] shadow-[0_26px_60px_rgba(0,0,0,0.22)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-semibold">Puntaje del barrio</h1>
            <p className="mt-1 text-sm text-[#6B6B74]">
              Lectura demo de actividad urbana por zona
            </p>
          </div>
          <MethodologyDialog methodology={data.methodology} />
        </div>

        <div className="mt-6 text-center">
          <p className="text-[58px] font-semibold leading-none">IRZ {data.metrics.averageIrz}</p>
          <div className="mt-3 flex items-center justify-center gap-1 text-[#F59E0B]">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={`irz-star-${index}`}
                className="h-6 w-6"
                fill={index < stars ? "currentColor" : "none"}
              />
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-3 text-[17px]">
          <MetricRow
            label="Incidentes por 1,000"
            value={formatNumber(averageRatePer1000, { maximumFractionDigits: 1 })}
          />
          <MetricRow
            label="Incidentes por km²"
            value={formatNumber(averageRatePerKm2, { maximumFractionDigits: 1 })}
          />
          <MetricRow
            label="Tendencia"
            value={`+12%`}
            helper={`${data.metrics.windowDays} dias demo`}
          />
          <MetricRow
            label="Zona con mayor presion"
            value={topZone?.zoneName ?? "Sin datos"}
          />
        </div>

        <div className="mt-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Nivel promedio por barrio</h2>
              <p className="mt-1 text-sm text-[#6B6B74]">
                Referencia comparativa derivada de actividad reciente e IRZ demo.
              </p>
            </div>
            <p className="rounded-full bg-[#F6E8E9] px-3 py-1 text-xs font-semibold text-[#8F1016]">
              Demo
            </p>
          </div>
          <NeighborhoodRanking
            items={data.metrics.neighborhoodValues}
            variant="detailed"
            className="mt-4"
          />
          <p className="mt-3 text-xs leading-5 text-[#6B6B74]">
            Referencia calculada en base a datos del sistema. No representa una
            valuacion oficial ni absoluta.
          </p>
        </div>

        <div className="mt-7">
          <h2 className="text-xl font-semibold">Reportes sin resolver</h2>
          <div className="mt-4 space-y-3">
            {data.metrics.categoryTrends.slice(0, 5).map((item, index) => {
              const width = Math.max(
                18,
                Math.round((item.count / Math.max(1, data.metrics.categoryTrends[0]?.count ?? 1)) * 100),
              );
              return (
                <div key={item.group}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <span>{item.group}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                  <div className="h-4 overflow-hidden rounded-full bg-[#E9E9EC]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${width}%`,
                        background:
                          index === 0
                            ? "linear-gradient(90deg,#2EB4E8,#6F7FFF)"
                            : index === 1
                              ? "linear-gradient(90deg,#8B5CF6,#B27BFF)"
                              : index === 2
                                ? "linear-gradient(90deg,#2DD4BF,#54E0D0)"
                                : index === 3
                                  ? "linear-gradient(90deg,#F59E0B,#FFBE5C)"
                                  : "linear-gradient(90deg,#EF4444,#F87171)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 rounded-[26px] border border-black/6 bg-[#F1F2F4] p-4">
          <div className="grid grid-cols-[1fr_108px] items-end gap-4">
            <div>
              <p className="text-sm leading-6 text-[#5F5F68]">
                Formula demo configurable. Combina tasa per capita y densidad espacial.
              </p>
              <p className="mt-2 text-sm text-[#5F5F68]">
                Referencia actual: {topZone?.zoneName ?? "Ciudad"} · {topZone?.irz ?? data.metrics.averageIrz}/100
              </p>
            </div>
            <div className="h-24 rounded-[18px] bg-[radial-gradient(circle_at_40%_45%,rgba(255,110,80,0.55),transparent_26%),radial-gradient(circle_at_58%_55%,rgba(255,160,120,0.34),transparent_22%),linear-gradient(135deg,#D6EEF5,#E5E7EB)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-black/6 pb-3">
      <div>
        <p>{label}</p>
        {helper ? <p className="mt-1 text-xs text-[#6B6B74]">{helper}</p> : null}
      </div>
      <p className="text-[30px] font-semibold leading-none">{value}</p>
    </div>
  );
}

function MethodologyDialog({
  methodology,
}: {
  methodology: MetricsResponse["methodology"];
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Info className="h-4 w-4" />
          Metodo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>IRZ demo 0-100</DialogTitle>
          <DialogDescription>{methodology.description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm leading-6 text-muted-foreground">
          <p>weighted_sum = suma de gravedad de incidentes en los ultimos 30 dias.</p>
          <p>rate_per_1000 = weighted_sum / poblacion * 1000.</p>
          <p>rate_per_km2 = weighted_sum / superficie_km².</p>
          <p>
            IRZ = normalizacion 0-100 con {methodology.perCapitaWeight * 100}% per
            capita y {methodology.spatialWeight * 100}% espacial.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
