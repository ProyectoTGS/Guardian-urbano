"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoticeTone = "success" | "error" | "info";

export function AdminNotice({
  message,
  tone,
  className,
}: {
  message: string;
  tone: NoticeTone;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "rounded-[22px] border px-4 py-3 text-sm",
        tone === "success" && "border-[#1E4D30] bg-[#0E1B14] text-[#B8E8C5]",
        tone === "error" && "border-[#5A2025] bg-[#211013] text-[#F2B6BA]",
        tone === "info" && "border-[#284A77] bg-[#0F1724] text-[#B9D3FF]",
        className,
      )}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
    >
      {message}
    </motion.div>
  );
}

export function AdminEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[24px] border border-dashed border-white/[0.08] bg-[#111214] p-6 text-center">
      <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-[#6B7280]" />
      <h3 className="text-base font-semibold text-[#F5F7FA]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#9CA3AF]">{description}</p>
    </div>
  );
}

export function FactBlock({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-white/[0.08] bg-[#16181C] p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
        {label}
      </p>
      <p className="mt-2 text-sm text-[#F5F7FA]">{children}</p>
    </div>
  );
}
