import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all duration-200 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transform-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none",
  {
    variants: {
      variant: {
        default:
          "bg-[linear-gradient(135deg,#7F0006,#9D0B0F_55%,#C0171D)] text-primary-foreground shadow-[0_18px_36px_rgba(157,11,15,0.30)] hover:-translate-y-0.5 hover:shadow-[0_22px_40px_rgba(157,11,15,0.34)]",
        secondary:
          "bg-[#16161C] text-white shadow-[0_16px_30px_rgba(0,0,0,0.30)] hover:-translate-y-0.5 hover:bg-[#1B1B22]",
        outline:
          "border border-black/10 bg-white text-[#121217] shadow-[0_10px_26px_rgba(0,0,0,0.10)] hover:bg-[#F4F4F5]",
        ghost:
          "bg-transparent text-foreground shadow-none hover:bg-white/[0.06] hover:text-white",
        destructive:
          "bg-[linear-gradient(135deg,#6E0409,#9D0B0F)] text-destructive-foreground shadow-[0_18px_36px_rgba(110,4,9,0.28)] hover:-translate-y-0.5",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-12 px-6 text-sm",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
