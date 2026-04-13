"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, TrendingUp } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { StaggerItem, StaggerList } from "@/components/motion/stagger-list";
import { PrimaryButton } from "@/components/primary-button";
import { SurfaceCard } from "@/components/surface-card";

type MetricsResponse = {
  metrics: {
    totalIncidents: number;
    averageIrz: number;
    totalWeightedSum: number;
    zoneMetrics: Array<{ zoneName: string; irz: number }>;
  };
};

export function HomeStats() {
  const [data, setData] = useState<MetricsResponse | null>(null);

  useEffect(() => {
    fetch("/api/metrics")
      .then((response) => response.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);

  return (
    <FadeIn>
      <SurfaceCard tone="dark" padding="md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="soft-kicker">Estado rapido de tu zona</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">
              Resumen de actividad reciente
            </h2>
          </div>
          <span className="rounded-[18px] bg-white/10 p-3 text-white">
            <TrendingUp className="h-5 w-5" />
          </span>
        </div>

        {data ? (
          <StaggerList className="mt-5 grid gap-3 sm:grid-cols-3" stagger={0.06}>
            <StaggerItem>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/48">
                  IRZ resumido
                </p>
                <p className="mt-2 text-4xl font-semibold text-white">
                  {data.metrics.averageIrz}
                </p>
                <p className="mt-2 text-xs text-white/58">Indice promedio demo</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/48">
                  Ultimos 30 dias
                </p>
                <p className="mt-2 text-4xl font-semibold text-white">
                  {data.metrics.totalIncidents}
                </p>
                <p className="mt-2 text-xs text-white/58">Incidentes registrados</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/48">
                  Tendencia
                </p>
                <p className="mt-2 text-xl font-semibold text-white">
                  {data.metrics.zoneMetrics[0]?.zoneName ?? "Sin datos"}
                </p>
                <p className="mt-2 text-xs text-white/58">
                  Zona con IRZ {data.metrics.zoneMetrics[0]?.irz ?? "-"} / 100
                </p>
              </div>
            </StaggerItem>
          </StaggerList>
        ) : (
          <div className="mt-5 rounded-[24px] border border-white/10 bg-white/[0.04] p-4 text-sm text-white/62">
            No pudimos cargar el resumen ahora mismo.
          </div>
        )}

        <div className="mt-5">
          <PrimaryButton asChild>
            <Link href="/indicadores">
              Ver indicadores
              <ArrowRight className="h-4 w-4" />
            </Link>
          </PrimaryButton>
        </div>
      </SurfaceCard>
    </FadeIn>
  );
}
