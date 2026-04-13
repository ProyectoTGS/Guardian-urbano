import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PrimaryButton({
  className,
  fullWidth = false,
  ...props
}: ButtonProps & { fullWidth?: boolean }) {
  return (
    <Button
      className={cn("action-button", fullWidth && "w-full", className)}
      {...props}
    />
  );
}
