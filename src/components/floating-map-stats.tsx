import { cn } from "@/lib/utils";

export function FloatingMapStats({
  items,
  className,
}: {
  items: Array<{ label: string; value: string | number }>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "floating-panel grid gap-2 p-2 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-white/10",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="px-3 py-2">
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/56">
            {item.label}
          </p>
          <p className="mt-1 text-lg font-semibold text-white">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
