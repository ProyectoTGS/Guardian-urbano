import { cn } from "@/lib/utils";

export function MobileViewport({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full md:max-w-[470px] md:px-4", className)}>
      <div className="md:overflow-hidden md:rounded-[42px] md:border-[10px] md:border-[#09090B] md:bg-[#111111] md:shadow-[0_42px_110px_rgba(0,0,0,0.55)]">
        {children}
      </div>
    </div>
  );
}
