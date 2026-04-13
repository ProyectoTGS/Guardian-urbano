import { Badge } from "@/components/ui/badge";
import { getSeverityLabel } from "@/lib/catalog";
import { cn } from "@/lib/utils";

function getAdminSeverityTone(severity: number) {
  if (severity >= 9) {
    return "border-[#5A2025] bg-[#211013] text-[#F3B2B7]";
  }
  if (severity >= 7) {
    return "border-[#5E4518] bg-[#21190E] text-[#F3D08C]";
  }
  if (severity >= 5) {
    return "border-[#2B3D5A] bg-[#101722] text-[#B9D3FF]";
  }
  if (severity >= 3) {
    return "border-white/[0.08] bg-[#15171B] text-[#C9D0DB]";
  }
  return "border-white/[0.08] bg-[#111214] text-[#9CA3AF]";
}

export function AdminSeverityBadge({ severity }: { severity: number }) {
  return (
    <Badge
      className={cn(
        "border px-3 py-1 text-[11px] font-semibold tracking-[0.01em] ring-0",
        getAdminSeverityTone(severity),
      )}
    >
      {getSeverityLabel(severity)} · {severity}/10
    </Badge>
  );
}
