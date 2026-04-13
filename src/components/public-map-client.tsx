"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { CategoryTabs } from "@/components/category-tabs";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { FloatingIncidentCard } from "@/components/floating-incident-card";
import { SearchBar } from "@/components/search-bar";
import { StatsBottomCard } from "@/components/stats-bottom-card";
import { CityMap } from "@/components/map/city-map";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORY_GROUPS } from "@/lib/catalog";
import { formatNumber } from "@/lib/utils";
import type { ApiIncident } from "@/types/domain";

type MetricsResponse = {
  metrics: {
    totalIncidents: number;
    averageIrz: number;
    zoneMetrics: Array<{
      zoneId: string;
      zoneName: string;
      ratePer1000: number;
      ratePerKm2: number;
      irz: number;
    }>;
  };
};

const MAP_GROUPS = CATEGORY_GROUPS.filter((group) =>
  ["Seguridad", "Tránsito", "Infraestructura", "Higiene"].includes(group.group),
).map((group) => ({
  value: group.group,
  label: group.group,
}));

export function PublicMapClient() {
  const shouldReduceMotion = useReducedMotion();
  const [incidents, setIncidents] = useState<ApiIncident[]>([]);
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [selected, setSelected] = useState<ApiIncident | null>(null);
  const [groupFilter, setGroupFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    Promise.all([
      fetch("/api/incidents?days=30").then((response) => response.json()),
      fetch("/api/metrics").then((response) => response.json()),
    ])
      .then(([incidentData, metricData]) => {
        if (ignore) return;
        setIncidents(incidentData.incidents ?? []);
        setMetrics(metricData);
      })
      .catch(() => {
        if (!ignore) setError("No pudimos cargar el mapa demo.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesGroup = groupFilter ? incident.category.group === groupFilter : true;
      const searchValue = searchTerm.trim().toLowerCase();
      const matchesSearch = searchValue
        ? [
            incident.category.name,
            incident.category.group,
            incident.zone.name,
            incident.comment,
          ]
            .join(" ")
            .toLowerCase()
            .includes(searchValue)
        : true;

      return matchesGroup && matchesSearch;
    });
  }, [groupFilter, incidents, searchTerm]);

  useEffect(() => {
    setSelected((current) => {
      if (current && filteredIncidents.some((incident) => incident.id === current.id)) {
        return current;
      }
      return filteredIncidents[0] ?? null;
    });
  }, [filteredIncidents]);

  const averageRatePer1000 = metrics?.metrics.zoneMetrics.length
    ? metrics.metrics.zoneMetrics.reduce((sum, zone) => sum + zone.ratePer1000, 0) /
      metrics.metrics.zoneMetrics.length
    : 0;

  const averageRatePerKm2 = metrics?.metrics.zoneMetrics.length
    ? metrics.metrics.zoneMetrics.reduce((sum, zone) => sum + zone.ratePerKm2, 0) /
      metrics.metrics.zoneMetrics.length
    : 0;

  const stars = Math.max(1, Math.min(5, Math.round((metrics?.metrics.averageIrz ?? 60) / 20)));

  if (error) {
    return (
      <div className="app-page">
        <ErrorState message={error} />
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100svh-9.75rem)] overflow-hidden md:min-h-[calc(100svh-6.75rem)]">
      <div className="absolute inset-0 bg-[#EAEAEA]">
        {loading ? (
          <Skeleton className="h-full w-full rounded-none" />
        ) : filteredIncidents.length > 0 ? (
          <CityMap
            incidents={filteredIncidents}
            onIncidentSelect={setSelected}
            className="h-full overflow-hidden rounded-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#F4F4F5] p-6">
            <EmptyState
              title="No hay puntos para esos filtros"
              description="Proba otra categoria o limpiá la búsqueda."
            />
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,15,0.18)_0%,rgba(11,11,15,0)_18%,rgba(11,11,15,0)_68%,rgba(11,11,15,0.26)_100%)]" />

      <motion.div
        className="absolute inset-x-3 top-3 z-[500] space-y-3 md:inset-x-6 md:top-5"
        initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.24, delay: 0.05 }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-[#9D0B0F] shadow-[0_8px_20px_rgba(0,0,0,0.10)]">
            Privacidad activa
          </span>
          <span className="rounded-full bg-[#111111]/68 px-3 py-1 text-xs font-semibold text-white/82 shadow-[0_8px_20px_rgba(0,0,0,0.16)] backdrop-blur-md">
            {filteredIncidents.length} puntos visibles
          </span>
        </div>

        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar zona o incidente"
        />
        <CategoryTabs
          items={MAP_GROUPS}
          value={groupFilter}
          onChange={setGroupFilter}
        />
      </motion.div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            key={selected.id}
            className="pointer-events-none absolute inset-x-4 bottom-[146px] z-[500] md:inset-x-6 md:max-w-[380px]"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
          >
            <div className="pointer-events-auto">
              <FloatingIncidentCard incident={selected} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div
        className="absolute bottom-[150px] right-5 z-[510] md:bottom-8 md:right-6"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.24, delay: 0.08 }}
        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      >
        <Link
          href="/reportar"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7F0006,#9D0B0F_60%,#C0171D)] text-white shadow-[0_20px_34px_rgba(127,0,6,0.34)]"
        >
          <Plus className="h-7 w-7" />
          <span className="sr-only">Crear reporte</span>
        </Link>
      </motion.div>

      <motion.div
        className="absolute inset-x-4 bottom-4 z-[500] md:inset-x-6 md:max-w-[640px]"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.26, delay: 0.1 }}
      >
        <StatsBottomCard
          items={[
            {
              label: "Incidentes ultimos 30 dias",
              value: String(metrics?.metrics.totalIncidents ?? filteredIncidents.length),
            },
            {
              label: "Incidentes / 1000",
              value: formatNumber(averageRatePer1000, {
                maximumFractionDigits: 1,
              }),
            },
            {
              label: "Incidentes / km²",
              value: formatNumber(averageRatePerKm2, {
                maximumFractionDigits: 1,
              }),
            },
            {
              label: "Urbanizacion",
              value: `${stars}/5`,
              stars,
            },
          ]}
        />
      </motion.div>
    </div>
  );
}
