import { cn } from "@/lib/utils";

type CategoryTabItem = {
  value: string;
  label: string;
};

export function CategoryTabs({
  items,
  value,
  onChange,
  className,
}: {
  items: CategoryTabItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-2 overflow-x-auto pb-1", className)}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(active ? "" : item.value)}
            className={cn(
              "shrink-0 rounded-2xl border px-4 py-2 text-sm font-medium transition",
              active
                ? "border-[#A91A20] bg-[linear-gradient(135deg,#7F0006,#9D0B0F_60%,#C0171D)] text-white shadow-[0_14px_28px_rgba(157,11,15,0.26)]"
                : "border-black/6 bg-[#F2F2F3] text-[#2A2A2A]",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
