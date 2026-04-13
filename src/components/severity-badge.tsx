import { Badge } from "@/components/ui/badge";
import { getSeverityLabel, getSeverityTone } from "@/lib/catalog";

export function SeverityBadge({ severity }: { severity: number }) {
  return (
    <Badge className={getSeverityTone(severity)}>
      {getSeverityLabel(severity)} · {severity}/10
    </Badge>
  );
}
