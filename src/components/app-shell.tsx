"use client";

import { useCallback, useState } from "react";
import { SiteShell } from "@/components/site-shell";
import { SplashScreen } from "@/components/splash-screen";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <>
      {showSplash ? <SplashScreen onComplete={handleSplashComplete} /> : null}
      <div
        className={cn(
          "transition-all duration-500",
          showSplash ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <SiteShell>{children}</SiteShell>
      </div>
    </>
  );
}
