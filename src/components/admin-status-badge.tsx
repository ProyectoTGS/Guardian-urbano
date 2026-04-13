import { Badge } from "@/components/ui/badge";
import { getStatusLabel } from "@/lib/status";
import { cn } from "@/lib/utils";

function getAdminStatusTone(status: string) {
  switch (status) {
    case "RECIBIDO":
      return "border-[#2C3F56] bg-[#111A24] text-[#C4D8F2]";
    case "VALIDANDO":
      return "border-[#5C4620] bg-[#20190F] text-[#F1D091]";
    case "EN_CURSO":
      return "border-[#284A77] bg-[#0F1724] text-[#9CC7FF]";
    case "RESUELTO":
      return "border-[#1E4D30] bg-[#0E1B14] text-[#9FE0B1]";
    case "RECHAZADO":
      return "border-[#5A2025] bg-[#211013] text-[#F2B6BA]";
    case "DUPLICADO":
      return "border-white/[0.08] bg-[#15171B] text-[#C7CBD3]";
    case "CERRADO_SIN_ACCION":
      return "border-white/[0.08] bg-[#111214] text-[#9CA3AF]";
    default:
      return "border-white/[0.08] bg-[#15171B] text-[#D1D5DB]";
  }
}

export function AdminStatusBadge({ status }: { status: string }) {
  return (
    <Badge
      className={cn(
        "border px-3 py-1 text-[11px] font-semibold tracking-[0.01em] ring-0",
        getAdminStatusTone(status),
      )}
    >
      <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {getStatusLabel(status)}
    </Badge>
  );
}
