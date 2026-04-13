import { Badge } from "@/components/ui/badge";
import { getStatusLabel, getStatusTone } from "@/lib/status";

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={getStatusTone(status)}>
      <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {getStatusLabel(status)}
    </Badge>
  );
}
