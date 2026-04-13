import { cn } from "@/lib/utils";

export function SectionTitle({
  eyebrow,
  title,
  description,
  action,
  inverse = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  inverse?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="max-w-3xl">
        {eyebrow ? (
          <p className={cn("soft-kicker", inverse && "text-[#F0C7C8]")}>{eyebrow}</p>
        ) : null}
        <h1
          className={cn(
            "mt-1 text-[30px] font-semibold leading-tight md:text-[40px]",
            inverse ? "text-white" : "text-foreground",
          )}
        >
          {title}
        </h1>
        {description ? (
          <p
            className={cn(
              "mt-2 max-w-2xl text-sm leading-6 md:text-[15px]",
              inverse ? "text-white/74" : "text-muted-foreground",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
