"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  CarFront,
  HeartPulse,
  Megaphone,
  ShieldAlert,
  Trash2,
  Wrench,
} from "lucide-react";
import { CategoryTile } from "@/components/category-tile";
import { CATEGORY_GROUPS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const GROUP_META = {
  Seguridad: {
    shortLabel: "Seguridad",
    icon: ShieldAlert,
  },
  "Tránsito": {
    shortLabel: "Transito",
    icon: CarFront,
  },
  Infraestructura: {
    shortLabel: "Infraestructura",
    icon: Wrench,
  },
  Higiene: {
    shortLabel: "Higiene",
    icon: Trash2,
  },
  "Social / Salud / Animales": {
    shortLabel: "Social",
    icon: HeartPulse,
  },
  Otros: {
    shortLabel: "Otros",
    icon: Megaphone,
  },
} as const;

export function ReportCategoryPicker({
  selectedGroup,
  selectedCategoryId,
  onSelectGroup,
  onSelectCategory,
}: {
  selectedGroup: string;
  selectedCategoryId: string;
  onSelectGroup: (groupName: string) => void;
  onSelectCategory: (categoryId: string) => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const selectedGroupData =
    CATEGORY_GROUPS.find((group) => group.group === selectedGroup) ?? CATEGORY_GROUPS[0];

  return (
    <div className="mt-4 space-y-5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A8A94]">
              Paso 1
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#1C1C1E]">
              Elegi categoria principal
            </h2>
          </div>
          <span className="rounded-full bg-[#F1F2F4] px-3 py-1 text-xs font-medium text-[#5A5A62]">
            {CATEGORY_GROUPS.length} grupos
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {CATEGORY_GROUPS.map((group) => {
            const Icon =
              GROUP_META[group.group as keyof typeof GROUP_META]?.icon ?? ShieldAlert;
            const active = selectedGroupData.group === group.group;

            return (
              <motion.button
                key={group.group}
                type="button"
                onClick={() => onSelectGroup(group.group)}
                className={cn(
                  "rounded-[22px] border px-3 py-3 text-left transition-colors",
                  active
                    ? "border-[#D7A1A4] bg-[#F9ECEC] text-[#8F1016] shadow-[0_12px_24px_rgba(157,11,15,0.10)]"
                    : "border-black/5 bg-[#F3F4F6] text-[#2B2B31]",
                )}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.18 }}
              >
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-[16px]",
                    active ? "bg-[#9D0B0F] text-white" : "bg-white text-[#2B2B31]",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-3 block text-xs font-semibold leading-tight">
                  {GROUP_META[group.group as keyof typeof GROUP_META]?.shortLabel ?? group.group}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="rounded-[28px] border border-black/5 bg-[#F1F2F4] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A8A94]">
              Paso 2
            </p>
            <h3 className="mt-1 text-lg font-semibold text-[#1C1C1E]">
              Subcategorias de {GROUP_META[selectedGroupData.group as keyof typeof GROUP_META]?.shortLabel ?? selectedGroupData.group}
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#65656D]">
              {selectedGroupData.description}
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#5A5A62] shadow-[0_8px_18px_rgba(0,0,0,0.05)]">
            Severidad fija
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {selectedGroupData.items.map((category, index) => (
            <motion.div
              key={category.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.2,
                delay: shouldReduceMotion ? 0 : index * 0.03,
              }}
            >
              <CategoryTile
                category={category}
                selected={selectedCategoryId === category.id}
                compact
                onClick={() => onSelectCategory(category.id)}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
