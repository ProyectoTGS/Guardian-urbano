import Image from "next/image";
import { ArrowUpRight, MapPin, Paperclip } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { SeverityBadge } from "@/components/severity-badge";
import { StatusBadge } from "@/components/status-badge";
import { SurfaceCard } from "@/components/surface-card";
import { Button } from "@/components/ui/button";
import type { ApiIncident } from "@/types/domain";

export function IncidentCard({
  incident,
  onSelect,
  compact = false,
}: {
  incident: ApiIncident;
  onSelect?: (incident: ApiIncident) => void;
  compact?: boolean;
}) {
  return (
    <FadeIn y={16} scale={0.985}>
      <SurfaceCard
        tone="light"
        padding="sm"
        className={compact ? "rounded-[26px]" : "rounded-[30px]"}
      >
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={incident.status} />
          <SeverityBadge severity={incident.severity} />
          {incident.isDuplicate ? (
            <span className="badge-pill bg-[#EDEBFF] text-[#5145CD] ring-[#D8D3FF]">
              Posible duplicado
            </span>
          ) : null}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {incident.publicId}
            </p>
            <h3 className="mt-1 text-lg font-semibold leading-snug">
              {incident.category.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{incident.category.group}</p>
          </div>
          {onSelect ? (
            <Button size="sm" variant="outline" onClick={() => onSelect(incident)}>
              Abrir
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          ) : null}
        </div>
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
          {incident.comment}
        </p>
        {incident.attachmentPreviewUrl ? (
          <div className="mt-4 overflow-hidden rounded-[24px] border border-black/6 bg-white/80">
            <Image
              src={incident.attachmentPreviewUrl}
              alt={`Adjunto del incidente ${incident.publicId}`}
              width={1200}
              height={900}
              className="h-40 w-full object-cover"
              unoptimized
            />
          </div>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {incident.zone.name} · {incident.publicLocationNote}
          </span>
          {incident.attachmentCount > 0 ? (
            <span className="flex items-center gap-1">
              <Paperclip className="h-3.5 w-3.5" />
              {incident.attachmentCount} adjunto
            </span>
          ) : null}
          {!compact ? <span>{incident.createdAtLabel}</span> : null}
        </div>
      </SurfaceCard>
    </FadeIn>
  );
}
