import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const surfaceVariants = cva("rounded-[30px] border shadow-[0_22px_50px_rgba(0,0,0,0.18)]", {
  variants: {
    tone: {
      light: "border-black/5 bg-card text-card-foreground",
      muted: "border-black/5 bg-[#EFEFF1] text-card-foreground",
      dark: "border-white/10 bg-secondary text-secondary-foreground shadow-[0_28px_70px_rgba(0,0,0,0.40)]",
      brand:
        "border-white/10 bg-[linear-gradient(160deg,rgba(127,0,6,0.98),rgba(157,11,15,0.94)_52%,rgba(192,23,29,0.90))] text-white shadow-[0_28px_70px_rgba(127,0,6,0.34)]",
    },
    padding: {
      none: "p-0",
      sm: "p-4",
      md: "p-5 md:p-6",
      lg: "p-6 md:p-7",
    },
  },
  defaultVariants: {
    tone: "light",
    padding: "md",
  },
});

export function SurfaceCard({
  className,
  tone,
  padding,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof surfaceVariants>) {
  return (
    <div className={cn(surfaceVariants({ tone, padding }), className)} {...props} />
  );
}
