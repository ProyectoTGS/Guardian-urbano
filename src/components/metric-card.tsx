import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { Card } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  helper,
  icon: Icon = ArrowUpRight,
  emphasis = "default",
}: {
  label: string;
  value: number | string;
  helper?: string;
  icon?: LucideIcon;
  emphasis?: "default" | "brand" | "dark";
}) {
  return (
    <FadeIn y={18} scale={0.98}>
      <Card
        className={cn(
          "metric-card p-4 md:p-5",
          emphasis === "dark" && "border-white/10 bg-secondary text-white",
          emphasis === "brand" &&
            "border-white/10 bg-[linear-gradient(160deg,rgba(127,0,6,0.98),rgba(157,11,15,0.94)_52%,rgba(192,23,29,0.90))] text-white shadow-[0_26px_60px_rgba(127,0,6,0.30)]",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p
            className={cn(
              "max-w-[11rem] text-[11px] font-semibold uppercase tracking-[0.16em]",
              emphasis === "default" ? "text-muted-foreground" : "text-white/70",
            )}
          >
            {label}
          </p>
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-[18px]",
              emphasis === "default" ? "bg-[#16161C] text-white" : "bg-white/12 text-white",
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-6 text-3xl font-semibold tracking-tight md:text-[2rem]">
          {typeof value === "number" ? formatNumber(value) : value}
        </p>
        {helper ? (
          <p
            className={cn(
              "mt-2 text-xs leading-5",
              emphasis === "default" ? "text-muted-foreground" : "text-white/74",
            )}
          >
            {helper}
          </p>
        ) : null}
      </Card>
    </FadeIn>
  );
}
