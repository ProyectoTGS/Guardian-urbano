"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { NAV_ITEMS } from "@/components/nav-items";
import { cn } from "@/lib/utils";

const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((item) => item.mobile !== false);

export function MobileBottomNav() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(env(safe-area-inset-bottom),0.85rem)] pt-2 md:hidden">
      <motion.div
        className="mx-auto max-w-lg rounded-t-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(21,8,10,0.96),rgba(127,0,6,0.94)_70%,rgba(157,11,15,0.92))] px-2 pt-2 shadow-[0_-12px_34px_rgba(0,0,0,0.26)] backdrop-blur-xl"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            const featured = item.href === "/reportar";

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex min-w-0 flex-col items-center gap-1 rounded-[20px] px-1 py-3 text-[11px] font-medium text-white/58 transition",
                  featured && !active && "text-white shadow-[0_10px_22px_rgba(0,0,0,0.16)]",
                  active && "text-white shadow-[0_10px_22px_rgba(0,0,0,0.18)]",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="mobile-nav-active"
                    className="absolute inset-0 rounded-[20px] bg-white/12"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                      mass: 0.7,
                    }}
                  />
                ) : null}

                {featured && !active ? (
                  <span className="absolute inset-0 rounded-[20px] bg-[rgba(255,255,255,0.08)]" />
                ) : null}

                <motion.span
                  className="relative z-10"
                  whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                  animate={active && !shouldReduceMotion ? { scale: 1.06 } : { scale: 1 }}
                  transition={{ duration: 0.18 }}
                >
                  <Icon className={cn("h-[18px] w-[18px]", featured && "h-5 w-5")} />
                </motion.span>
                <span className="relative z-10 max-w-full truncate leading-none">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </motion.div>
    </nav>
  );
}
