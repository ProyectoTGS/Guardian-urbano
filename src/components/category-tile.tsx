import {
  AlertTriangle,
  CarFront,
  HeartPulse,
  Megaphone,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { SeverityBadge } from "@/components/severity-badge";
import { cn } from "@/lib/utils";
import type { IncidentCategory } from "@/lib/catalog";

const GROUP_ICON = {
  Seguridad: ShieldAlert,
  "Tránsito": CarFront,
  Infraestructura: Wrench,
  Higiene: Trash2,
  "Social / Salud / Animales": HeartPulse,
  Otros: Megaphone,
} as const;

const GROUP_TONE = {
  Seguridad: "bg-[#3D0C10] text-[#FFD8D9] ring-[#5E1318]",
  "Tránsito": "bg-[#3A2510] text-[#FFE0BD] ring-[#6C4416]",
  Infraestructura: "bg-[#1A2835] text-[#D8E9FF] ring-[#29435A]",
  Higiene: "bg-[#17291F] text-[#D5F6DE] ring-[#23412E]",
  "Social / Salud / Animales": "bg-[#2A1C33] text-[#F0D6FF] ring-[#47315A]",
  Otros: "bg-[#252932] text-[#E5E7EB] ring-[#404751]",
} as const;

export function CategoryTile({
  category,
  selected = false,
  onClick,
  compact = false,
}: {
  category: IncidentCategory;
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = GROUP_ICON[category.group as keyof typeof GROUP_ICON] ?? Sparkles;
  const tone =
    GROUP_TONE[category.group as keyof typeof GROUP_TONE] ??
    "bg-[#2A1C33] text-[#F0D6FF] ring-[#47315A]";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={cn(
        "category-tile w-full text-left",
        compact ? "min-h-[132px]" : "min-h-[150px]",
        selected && "ring-2 ring-[#9D0B0F] ring-offset-2 ring-offset-[#0B0B0F]",
      )}
      whileHover={shouldReduceMotion ? undefined : { y: -3 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18 }}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex h-12 w-12 items-center justify-center rounded-[18px] ring-1",
            tone,
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <SeverityBadge severity={category.severity} />
      </div>
      <div className="mt-4">
        <p className="text-base font-semibold leading-snug">{category.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">{category.group}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {category.isCritical ? (
          <span className="badge-pill bg-[#FFE0E1] text-[#8F1016] ring-[#F3B0B2]">
            <AlertTriangle className="mr-1 h-3.5 w-3.5" />
            Emergencia primero
          </span>
        ) : null}
        {category.isSensitive ? (
          <span className="badge-pill bg-[#ECECF2] text-[#3F3F46] ring-[#D9DAE4]">
            Ubicacion publica aproximada
          </span>
        ) : null}
      </div>
    </motion.button>
  );
}
