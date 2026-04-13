"use client";

import { usePathname } from "next/navigation";
import { AdminChrome } from "@/components/admin-chrome";
import { AppHeader } from "@/components/app-header";
import { PageTransition } from "@/components/motion/page-transition";
import { OfflineQueueBanner } from "@/components/offline-queue-banner";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <div className="admin-shell">
        <AdminChrome />
        <main className="relative z-10">
          <PageTransition pathname={pathname}>{children}</PageTransition>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 md:pb-0">
      <AppHeader />
      <OfflineQueueBanner />
      <main className="relative z-10">
        <PageTransition pathname={pathname}>{children}</PageTransition>
      </main>
    </div>
  );
}
