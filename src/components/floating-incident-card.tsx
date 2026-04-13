import { MapPin } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { SeverityBadge } from "@/components/severity-badge";
import { StatusBadge } from "@/components/status-badge";
import { formatReportDate } from "@/lib/utils";
import type { ApiIncident } from "@/types/domain";

export function FloatingIncidentCard({ incident }: { incident: ApiIncident }) {
  return (
    <FadeIn y={18} scale={0.98}>
      <div className="rounded-[24px] border border-black/6 bg-white p-4 text-[#1C1C1E] shadow-[0_18px_35px_rgba(0,0,0,0.18)]">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={incident.status} />
          <SeverityBadge severity={incident.severity} />
        </div>
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7C7C84]">
            {incident.publicId}
          </p>
          <h3 className="mt-1 text-lg font-semibold">{incident.category.name}</h3>
          <p className="mt-1 text-xs text-[#7C7C84]">
            Reportado {formatReportDate(incident.createdAt)}
          </p>
          <p className="mt-1 line-clamp-2 text-sm text-[#686872]">{incident.comment}</p>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-[#686872]">
          <MapPin className="h-3.5 w-3.5 text-[#9D0B0F]" />
          <span>
            {incident.zone.name} · {incident.publicLocationNote}
          </span>
        </div>
      </div>
    </FadeIn>
  );
}
