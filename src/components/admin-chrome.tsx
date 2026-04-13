"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, LogOut } from "lucide-react";

export function AdminChrome() {
  const router = useRouter();
  const [closingSession, setClosingSession] = useState(false);

  async function handleLogout() {
    setClosingSession(true);
    await fetch("/api/admin/session", {
      method: "DELETE",
    }).catch(() => undefined);
    router.push("/admin");
    router.refresh();
    setClosingSession(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0A0A0B]/88 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-4 py-4 md:px-6">
        <div className="min-w-0">
          <p className="admin-kicker">Herramienta interna</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#16181C] shadow-[0_14px_28px_rgba(0,0,0,0.28)]">
              <Image
                src="/logo-guardian-ADMIN.png"
                alt="Logo admin de Guardian Urbano"
                width={44}
                height={44}
                className="h-full w-full object-cover"
                priority
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#D1D5DB]">
                Guardian Urbano
              </p>
              <h1 className="truncate text-lg font-semibold text-[#F5F7FA]">
                Centro de Incidentes
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-white/[0.08] bg-[#16181C] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF] md:inline-flex">
            Demo interno
          </span>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={closingSession}
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#16181C] px-3.5 py-2 text-sm font-medium text-[#F5F7FA] transition hover:bg-[#1D2127] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <LogOut className="h-4 w-4" />
            {closingSession ? "Cerrando..." : "Cerrar sesion"}
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#16181C] px-3.5 py-2 text-sm font-medium text-[#F5F7FA] transition hover:bg-[#1D2127]"
          >
            <ChevronLeft className="h-4 w-4" />
            Volver a la app
          </Link>
        </div>
      </div>
    </header>
  );
}
