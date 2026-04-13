import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandBlock({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("flex min-w-0 items-center gap-3", className)}>
      <span
        className={cn(
          "brand-gradient relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 shadow-[0_18px_40px_rgba(127,0,6,0.35)]",
          compact ? "h-12 w-12" : "h-14 w-14",
        )}
      >
        <Image
          src="/logo-guardian.png"
          alt="Logo de Guardián Urbano"
          fill
          sizes={compact ? "48px" : "56px"}
          className="rounded-2xl object-contain p-1.5"
          priority
        />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-semibold uppercase text-white",
            compact ? "text-[26px] leading-none" : "text-[11px] tracking-[0.22em]",
          )}
        >
          GUARDIÁN
        </span>
        <span
          className={cn(
            "block truncate text-white",
            compact ? "text-[22px] leading-none" : "text-2xl font-semibold leading-none",
          )}
        >
          urbano
        </span>
      </span>
    </Link>
  );
}
