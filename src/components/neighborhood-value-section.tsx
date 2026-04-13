"use client";

import Link from "next/link";
import * as React from "react";
import { ArrowRight, BarChart3 } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { NeighborhoodRanking } from "@/components/neighborhood-ranking";
import { SurfaceCard } from "@/components/surface-card";
import { Button } from "@/components/ui/button";
import type { NeighborhoodValueMetric } from "@/lib/metrics";

type MetricsResponse = {
  metrics: {
    neighborhoodValues: NeighborhoodValueMetric[];
  };
};

export function NeighborhoodValueSection() {
  const [data, setData] = React.useState<MetricsResponse | null>(null);

  React.useEffect(() => {
    fetch("/api/metrics")
      .then((response) => response.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);

  return (
    <FadeIn>
      <SurfaceCard tone="light" padding="md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="soft-kicker text-[#8F1016]">Comparativa de barrios</p>
            <h2 className="mt-1 text-2xl font-semibold text-[#1C1C1E]">
              Nivel promedio por barrio
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#6B6B74]">
              Referencia demo calculada con actividad reciente e IRZ del sistema.
            </p>
          </div>
          <span className="rounded-[18px] bg-[#F6E8E9] p-3 text-[#8F1016]">
            <BarChart3 className="h-5 w-5" />
          </span>
        </div>

        {data?.metrics.neighborhoodValues?.length ? (
          <NeighborhoodRanking
            items={data.metrics.neighborhoodValues}
            variant="compact"
            limit={4}
            className="mt-5"
          />
        ) : (
          <div className="mt-5 rounded-[24px] border border-black/6 bg-[#F7F7F8] p-4 text-sm text-[#6B6B74]">
            No pudimos cargar la comparativa de barrios en este momento.
          </div>
        )}

        <p className="mt-4 text-xs leading-5 text-[#6B6B74]">
          Referencia calculada en base a datos del sistema. No representa una
          valuacion oficial ni absoluta.
        </p>

        <div className="mt-4">
          <Button asChild variant="outline">
            <Link href="/indicadores">
              Ver detalle
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </SurfaceCard>
    </FadeIn>
  );
}
