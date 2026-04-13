"use client";

import { BrandBlock } from "@/components/brand-block";
import { DesktopTopNav } from "@/components/desktop-top-nav";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";

export function AppHeader() {
  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0B0B0F]/70 px-3 pb-2 pt-3 backdrop-blur-xl md:px-0">
        <div className="container">
          <div className="brand-gradient relative flex items-center justify-between overflow-hidden rounded-[32px] border border-white/10 px-4 py-4 shadow-[0_22px_50px_rgba(127,0,6,0.34)] md:px-5">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.10),transparent_32%)]" />
            <BrandBlock compact className="relative z-10" />
            <div className="relative z-10">
              <DesktopTopNav />
            </div>
          </div>
        </div>
      </header>
      <MobileBottomNav />
    </>
  );
}
