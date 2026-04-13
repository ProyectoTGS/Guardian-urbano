import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { cn, formatNumber } from "@/lib/utils";

const toneStyles = {
  neutral: "before:bg-[#6B7280]",
  info: "before:bg-[#3B82F6]",
  success: "before:bg-[#22C55E]",
  warning: "before:bg-[#F59E0B]",
  error: "before:bg-[#EF4444]",
} as const;

export function AdminMetricCard({
  label,
  value,
  helper,
  icon: Icon = ArrowUpRight,
  tone = "neutral",
}: {
  label: string;
  value: number | string;
  helper?: string;
  icon?: LucideIcon;
  tone?: keyof typeof toneStyles;
}) {
  return (
    <FadeIn y={16} scale={0.985}>
      <div
        className={cn(
          "admin-panel relative overflow-hidden p-5",
          "before:absolute before:inset-x-0 before:top-0 before:h-px before:content-['']",
          toneStyles[tone],
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="max-w-[12rem] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
            {label}
          </p>
          <span className="flex h-10 w-10 items-center justify-center rounded-[16px] border border-white/[0.08] bg-[#111214] text-[#D1D5DB]">
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-6 text-3xl font-semibold tracking-tight text-[#F5F7FA]">
          {typeof value === "number" ? formatNumber(value) : value}
        </p>
        {helper ? (
          <p className="mt-2 text-xs leading-5 text-[#9CA3AF]">{helper}</p>
        ) : null}
      </div>
    </FadeIn>
  );
}
