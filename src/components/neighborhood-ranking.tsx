import type { NeighborhoodValueMetric } from "@/lib/metrics";
import { cn } from "@/lib/utils";

function getLevelTone(levelLabel: NeighborhoodValueMetric["levelLabel"]) {
  if (levelLabel === "Alto") {
    return "bg-[#E8F6ED] text-[#215735] ring-[#B7E0C2]";
  }
  if (levelLabel === "Medio") {
    return "bg-[#FFF3DD] text-[#8A5A11] ring-[#F1C98C]";
  }
  return "bg-[#FBEDEE] text-[#8F1016] ring-[#E8C2C5]";
}

export function NeighborhoodRanking({
  items,
  variant = "detailed",
  limit,
  className,
}: {
  items: NeighborhoodValueMetric[];
  variant?: "compact" | "detailed";
  limit?: number;
  className?: string;
}) {
  const visibleItems = items.slice(0, limit ?? items.length);
  const maxValue = Math.max(...visibleItems.map((item) => item.averageLevel), 1);

  return (
    <div className={cn("space-y-3", className)}>
      {visibleItems.map((item, index) => {
        const width = Math.max(18, Math.round((item.averageLevel / maxValue) * 100));

        return (
          <div
            key={item.zoneId}
            className={cn(
              "rounded-[24px] border border-black/6 bg-[#F3F4F6] p-4",
              variant === "compact" && "bg-[#F7F7F8]",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B8B93]">
                    #{index + 1}
                  </span>
                  <h3 className="truncate text-base font-semibold text-[#1C1C1E]">
                    {item.zoneName}
                  </h3>
                </div>
                <p className="mt-1 text-sm text-[#686872]">
                  Nivel promedio {item.levelLabel.toLowerCase()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-semibold leading-none text-[#1C1C1E]">
                  {item.averageLevel}
                </p>
                <span
                  className={cn(
                    "mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                    getLevelTone(item.levelLabel),
                  )}
                >
                  {item.levelLabel}
                </span>
              </div>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#7F0006,#9D0B0F,#C0171D)]"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
