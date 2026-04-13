import { Star } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";

type StatsItem = {
  label: string;
  value: string;
  stars?: number;
};

export function StatsBottomCard({ items }: { items: StatsItem[] }) {
  return (
    <FadeIn y={18} scale={0.985}>
      <div className="rounded-[24px] border border-black/6 bg-white px-4 py-3 text-[#1C1C1E] shadow-[0_18px_34px_rgba(0,0,0,0.18)]">
        <div className="grid grid-cols-4 gap-3">
          {items.map((item) => (
            <div key={item.label}>
              <p className="text-[11px] leading-4 text-[#6C6C74]">{item.label}</p>
              {typeof item.stars === "number" ? (
                (() => {
                  const stars = item.stars;
                  return (
                    <div className="mt-1 flex items-center gap-0.5 text-[#F59E0B]">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={`${item.label}-${index}`}
                          className="h-3.5 w-3.5"
                          fill={index < stars ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                  );
                })()
              ) : (
                <p className="mt-1 text-lg font-semibold leading-none">{item.value}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </FadeIn>
  );
}
