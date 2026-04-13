"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock3, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { IncidentCard } from "@/components/incident-card";
import { PrimaryButton } from "@/components/primary-button";
import { SectionTitle } from "@/components/section-title";
import { StatusBadge } from "@/components/status-badge";
import { SurfaceCard } from "@/components/surface-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getStatusDescription, getStatusLabel } from "@/lib/status";
import { formatDate } from "@/lib/utils";
import { useReportStore } from "@/store/report-store";
import type { ApiIncident } from "@/types/domain";

export function MyReportsClient() {
  const searchParams = useSearchParams();
  const reportIds = useReportStore((state) => state.reportIds);
  const queuedReports = useReportStore((state) => state.queuedReports);
  const [incidents, setIncidents] = useState<ApiIncident[]>([]);
  const [selected, setSelected] = useState<ApiIncident | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reportIds.length === 0) return;
    setLoading(true);
    fetch(`/api/incidents?ids=${reportIds.join(",")}`)
      .then((response) => response.json())
      .then((data) => {
        const next = (data.incidents ?? []) as ApiIncident[];
        setIncidents(next);
        setSelected((current) => current ?? next[0] ?? null);
      })
      .finally(() => setLoading(false));
  }, [reportIds]);

  const created = searchParams.get("creado");
  const pending = searchParams.get("pendiente");
  const demo = searchParams.get("demo");

  return (
    <div className="app-page">
      <SectionTitle
        eyebrow="Seguimiento ciudadano"
        title="Mis reportes"
        description="Timeline claro del caso y visibilidad de privacidad sin exponer identidad publica."
        action={
          <PrimaryButton asChild>
            <Link href="/reportar">Crear otro reporte</Link>
          </PrimaryButton>
        }
      />

      {created ? (
        <div className="mt-4 rounded-[24px] border border-[#B7E0C2] bg-[#E8F6ED] p-4 text-sm text-[#215735]">
          Reporte enviado correctamente. El caso {created} ya aparece en mapa y lista con privacidad aplicada.
        </div>
      ) : null}
      {pending ? (
        <div className="mt-4 rounded-[24px] border border-[#F1C98C] bg-[#FFF3DD] p-4 text-sm text-[#8A5A11]">
          {demo
            ? "Guardamos el reporte como demo local para que puedas seguir el recorrido del prototipo."
            : "Guardamos el reporte localmente y se enviara cuando vuelva la conexion."}
        </div>
      ) : null}

      {queuedReports.length > 0 ? (
        <SurfaceCard tone="dark" padding="md" className="mt-4">
          <h2 className="text-lg font-semibold text-white">Pendientes de envio</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {queuedReports.map((report) => (
              <div key={report.tempId} className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm font-semibold text-white">Reporte en cola local</p>
                <p className="mt-2 text-xs leading-5 text-white/58">
                  Creado {formatDate(report.createdAt)} · se reintentara cuando el
                  dispositivo vuelva a estar online.
                </p>
              </div>
            ))}
          </div>
        </SurfaceCard>
      ) : null}

      {loading ? (
        <div className="mt-4 grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      ) : incidents.length === 0 && queuedReports.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="Todavia no hay reportes en esta sesion"
            description="Crea un reporte desde el mapa para ver su seguimiento local."
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
          <div className="space-y-3">
            {incidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                onSelect={setSelected}
                compact
              />
            ))}
          </div>
          <SurfaceCard tone="light" padding="lg">
            {selected ? (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="soft-kicker text-[#8F1016]">{selected.publicId}</p>
                    <h2 className="mt-1 text-3xl font-semibold">
                      {selected.category.name}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {selected.zone.name} · creado {formatDate(selected.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>

                <div className="mt-5 rounded-[26px] bg-[#F0F0F2] p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#8F1016]" />
                    <p className="text-sm leading-6 text-muted-foreground">
                      Tu identidad no se comparte publicamente. La ubicacion publica
                      se muestra como {selected.publicLocationNote.toLowerCase()}.
                    </p>
                  </div>
                </div>

                {selected.attachmentPreviewUrl ? (
                  <div className="mt-5 overflow-hidden rounded-[28px] border border-black/6 bg-white shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
                    <Image
                      src={selected.attachmentPreviewUrl}
                      alt={`Adjunto del reporte ${selected.publicId}`}
                      width={1400}
                      height={1000}
                      className="h-64 w-full object-cover"
                      unoptimized
                    />
                  </div>
                ) : null}

                <div className="mt-6">
                  <h3 className="text-lg font-semibold">Timeline del caso</h3>
                  <div className="mt-4 space-y-4">
                    {selected.history.map((entry, index) => (
                      <div key={entry.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="brand-gradient flex h-10 w-10 items-center justify-center rounded-[18px] text-white">
                            <Clock3 className="h-4 w-4" />
                          </div>
                          {index < selected.history.length - 1 ? (
                            <div className="mt-2 h-full w-px bg-black/10" />
                          ) : null}
                        </div>
                        <div className="flex-1 rounded-[24px] bg-[#F0F0F2] p-4">
                          <p className="text-sm font-semibold">
                            {getStatusLabel(entry.toStatus)}
                          </p>
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                            {formatDate(entry.createdAt)}
                          </p>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {entry.note ?? getStatusDescription(entry.toStatus)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                title="Selecciona un reporte"
                description="El detalle del caso y su trazabilidad aparecen aca."
              />
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
