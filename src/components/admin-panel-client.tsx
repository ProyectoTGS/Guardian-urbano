"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  Files,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { AdminDetailPanel } from "@/components/admin-detail-panel";
import { AdminMetricCard } from "@/components/admin-metric-card";
import { FadeIn } from "@/components/motion/fade-in";
import {
  AdminEmptyState,
  AdminNotice,
} from "@/components/admin-panel-primitives";
import { AdminSeverityBadge } from "@/components/admin-severity-badge";
import { AdminStatusBadge } from "@/components/admin-status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { INCIDENT_STATUSES } from "@/lib/status";
import { cn, formatDate } from "@/lib/utils";
import type { ApiIncident, ApiZone } from "@/types/domain";

export function AdminPanelClient() {
  const router = useRouter();
  const [incidents, setIncidents] = useState<ApiIncident[]>([]);
  const [zones, setZones] = useState<ApiZone[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return statusFilter
      ? incidents.filter((incident) => incident.status === statusFilter)
      : incidents;
  }, [incidents, statusFilter]);

  const visibleSelected = useMemo(() => {
    if (!filtered.length) return null;
    return filtered.find((incident) => incident.id === selectedId) ?? filtered[0];
  }, [filtered, selectedId]);

  const metrics = useMemo(
    () => ({
      open: incidents.filter((incident) =>
        ["RECIBIDO", "VALIDANDO", "EN_CURSO"].includes(incident.status),
      ).length,
      critical: incidents.filter((incident) => incident.severity >= 8).length,
      duplicates: incidents.filter((incident) => incident.isDuplicate).length,
      rejected: incidents.filter((incident) => incident.status === "RECHAZADO").length,
    }),
    [incidents],
  );

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [incidentsResponse, zonesResponse] = await Promise.all([
        fetch("/api/incidents?days=90", { cache: "no-store" }),
        fetch("/api/zones", { cache: "no-store" }),
      ]);

      if (incidentsResponse.status === 401) {
        router.refresh();
        return;
      }

      if (!incidentsResponse.ok) {
        throw new Error("No pudimos cargar los incidentes del panel.");
      }

      if (!zonesResponse.ok) {
        throw new Error("No pudimos cargar las zonas operativas.");
      }

      const incidentsData = (await incidentsResponse.json()) as {
        incidents: ApiIncident[];
      };
      const zonesData = (await zonesResponse.json()) as {
        zones: ApiZone[];
      };

      setIncidents(incidentsData.incidents);
      setZones(zonesData.zones);
      setSelectedId((current) => {
        if (!incidentsData.incidents.length) return null;
        return incidentsData.incidents.some((incident) => incident.id === current)
          ? current
          : incidentsData.incidents[0].id;
      });
    } catch (nextError) {
      setError(
        nextError instanceof Error
          ? nextError.message
          : "No pudimos cargar el panel admin.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  function replaceIncident(next: ApiIncident) {
    setIncidents((current) =>
      current.map((incident) => (incident.id === next.id ? next : incident)),
    );
    setSelectedId(next.id);
  }

  function removeIncident(incidentId: string) {
    setIncidents((current) => {
      const next = current.filter((incident) => incident.id !== incidentId);
      setSelectedId((currentSelected) => {
        if (!currentSelected || currentSelected !== incidentId) return currentSelected;
        return next[0]?.id ?? null;
      });
      return next;
    });
  }

  return (
    <div className="admin-page">
      <FadeIn>
        <section className="admin-panel-elevated p-6 md:p-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="admin-kicker">Panel de operaciones</p>
            <h2 className="mt-2 text-[32px] font-semibold leading-tight text-[#F5F7FA]">
              Seguimiento y resolucion de incidentes
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-[#9CA3AF]">
              Consola interna para validar, corregir, priorizar y cerrar reportes
              ciudadanos. La experiencia publica queda separada; aca importa la
              trazabilidad y el control operativo.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              className="admin-btn-secondary"
              onClick={() => void loadAdminData()}
            >
              <RefreshCw className="h-4 w-4" />
              Actualizar
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <AdminMetricCard
            label="Casos abiertos"
            value={metrics.open}
            helper="Recibido, validando o en curso"
            icon={Activity}
            tone="info"
          />
          <AdminMetricCard
            label="Alta prioridad"
            value={metrics.critical}
            helper="Incidentes con severidad 8+"
            icon={ShieldAlert}
            tone="warning"
          />
          <AdminMetricCard
            label="Duplicados"
            value={metrics.duplicates}
            helper="Coincidencias detectadas"
            icon={Files}
            tone="neutral"
          />
          <AdminMetricCard
            label="Rechazados"
            value={metrics.rejected}
            helper="Casos descartados por operador"
            icon={CheckCircle2}
            tone="error"
          />
        </div>
        </section>
      </FadeIn>

      <FadeIn delay={0.04}>
        <section className="admin-panel mt-4 p-4 md:p-5">
        <div className="grid gap-3 xl:grid-cols-[280px_minmax(0,1fr)_auto] xl:items-end">
          <div className="space-y-2">
            <Label htmlFor="admin-filter" className="text-sm font-medium text-[#D1D5DB]">
              Filtrar por estado
            </Label>
            <Select
              id="admin-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="admin-field"
            >
              <option value="">Todos los estados</option>
              {INCIDENT_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="admin-panel-muted px-4 py-3">
            <p className="text-sm leading-6 text-[#9CA3AF]">
              {filtered.length} incidentes visibles. La vista operativa mantiene
              datos privados mientras la sesion del admin siga activa.
            </p>
          </div>

          <div className="inline-flex h-11 items-center rounded-full border border-white/[0.08] bg-[#111214] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
            Sesion protegida
          </div>
        </div>
        </section>
      </FadeIn>

      {error ? <AdminNotice className="mt-4" message={error} tone="error" /> : null}

      <FadeIn delay={0.07}>
        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.12fr)_430px]">
        <section className="admin-panel overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="admin-kicker">Bandeja operativa</p>
              <h3 className="mt-2 text-xl font-semibold text-[#F5F7FA]">
                Incidentes recientes
              </h3>
            </div>
            <p className="text-sm text-[#9CA3AF]">
              Seleccioná un caso para editarlo, revisar adjuntos o aplicar cambios.
            </p>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-24 rounded-[24px] bg-white/[0.06]" />
              <Skeleton className="h-24 rounded-[24px] bg-white/[0.06]" />
              <Skeleton className="h-24 rounded-[24px] bg-white/[0.06]" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-5">
              <AdminEmptyState
                title="Sin incidentes para este filtro"
                description="Ajustá el estado seleccionado para volver a poblar la bandeja."
              />
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,1.4fr)_0.8fr_0.95fr_0.55fr] gap-4 border-b border-white/[0.06] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280] md:grid">
                <span>Caso</span>
                <span>Zona</span>
                <span>Estado</span>
                <span className="text-right">Conf.</span>
              </div>
              <div>
                {filtered.map((incident) => {
                  const active = visibleSelected?.id === incident.id;

                  return (
                    <button
                      key={incident.id}
                      type="button"
                      onClick={() => setSelectedId(incident.id)}
                      className={cn(
                        "admin-list-row grid w-full gap-4 px-5 py-4 text-left md:grid-cols-[minmax(0,1.4fr)_0.8fr_0.95fr_0.55fr] md:items-center",
                        active && "admin-list-row-active",
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#F5F7FA]">
                            {incident.publicId}
                          </p>
                          {incident.isSensitive ? (
                            <span className="rounded-full border border-white/[0.08] bg-[#111214] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                              Sensible
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-[#D1D5DB]">
                          {incident.category.name}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-[#9CA3AF]">
                          {incident.comment}
                        </p>
                      </div>

                      <div className="text-sm text-[#D1D5DB]">
                        <p>{incident.zone.name}</p>
                        <p className="mt-1 text-xs text-[#6B7280]">
                          {formatDate(incident.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <AdminStatusBadge status={incident.status} />
                        <AdminSeverityBadge severity={incident.severity} />
                      </div>

                      <div className="text-left md:text-right">
                        <p className="text-sm font-semibold text-[#F5F7FA]">
                          {Math.round(incident.confidenceScore * 100)}%
                        </p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#6B7280]">
                          confianza
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <AdminDetailPanel
          incident={visibleSelected}
          zones={zones}
          onUpdated={replaceIncident}
          onDeleted={removeIncident}
        />
        </div>
      </FadeIn>
    </div>
  );
}
