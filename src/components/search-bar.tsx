import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBar({
  value,
  onChange,
  placeholder = "Buscar incidentes o zonas",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={cn("relative block", className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-14 w-full rounded-[22px] border border-black/6 bg-white pl-11 pr-4 text-sm text-[#191919] shadow-[0_12px_28px_rgba(0,0,0,0.12)] outline-none placeholder:text-[#737373] focus:ring-2 focus:ring-[#9D0B0F]/30"
      />
    </label>
  );
}
