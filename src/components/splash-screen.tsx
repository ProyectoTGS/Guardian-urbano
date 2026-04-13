"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const SPLASH_DURATION_MS = 3000;
const SPLASH_FADE_OUT_MS = 400;

export function SplashScreen({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [isExiting, setIsExiting] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, SPLASH_DURATION_MS - SPLASH_FADE_OUT_MS);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, SPLASH_DURATION_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      className={cn(
        "fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,rgba(192,23,29,0.30),transparent_28rem),linear-gradient(180deg,#1A0709_0%,#0B0B0F_72%,#08080B_100%)] transition-all duration-500",
        isExiting ? "pointer-events-none opacity-0" : "opacity-100",
      )}
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_26rem)]" />
      <motion.div
        className="relative flex flex-col items-center px-6 text-center"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.5,
          delay: shouldReduceMotion ? 0 : 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <motion.div
          className={cn(
            "brand-gradient relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-[28px] border border-white/10 shadow-[0_28px_60px_rgba(127,0,6,0.35)] motion-safe:animate-pulse",
            isExiting ? "scale-95" : "scale-100",
          )}
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
          animate={
            shouldReduceMotion
              ? {}
              : { opacity: 1, scale: isExiting ? 0.96 : 1 }
          }
          transition={{
            duration: shouldReduceMotion ? 0 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <Image
            src="/logo-guardian.png"
            alt="Logo de Guardian Urbano"
            fill
            sizes="112px"
            className="rounded-[28px] object-contain p-3"
            priority
          />
        </motion.div>
        <motion.p
          className="mt-6 text-[12px] font-semibold uppercase tracking-[0.28em] text-white/62"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.35, delay: 0.18 }}
        >
          GUARDIAN
        </motion.p>
        <motion.h1
          className="mt-1 text-[36px] font-semibold leading-none text-white"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.38, delay: 0.22 }}
        >
          urbano
        </motion.h1>
        <motion.p
          className="mt-4 max-w-xs text-sm leading-6 text-white/62"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: 0.28 }}
        >
          Reporta incidentes urbanos en segundos
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
