"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLoginScreen() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleLogin() {
    setSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        setMessage(error?.message ?? "Contraseña incorrecta.");
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setMessage("No pudimos validar el acceso ahora mismo.");
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-page flex min-h-[calc(100svh-9rem)] items-center justify-center">
      <div className="admin-panel-elevated w-full max-w-[560px] p-6 md:p-8">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#111214] shadow-[0_14px_28px_rgba(0,0,0,0.28)]">
          <Image
            src="/logo-guardian-ADMIN.png"
            alt="Logo admin de Guardian Urbano"
            width={64}
            height={64}
            className="h-full w-full object-cover"
            priority
          />
        </div>
        <p className="admin-kicker mt-5">Acceso protegido</p>
        <h2 className="mt-2 text-3xl font-semibold text-[#F5F7FA]">
          Centro de Incidentes
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-[#9CA3AF]">
          Ingresá la contraseña de operador para acceder al panel administrativo.
        </p>

        <div className="mt-6 space-y-2">
          <Label htmlFor="admin-password" className="text-sm font-medium text-[#D1D5DB]">
            Contraseña
          </Label>
          <Input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleLogin();
              }
            }}
            className="admin-field"
            placeholder="Ingresá la contraseña del admin"
          />
        </div>

        {message ? (
          <div className="mt-5 rounded-[22px] border border-[#5A2025] bg-[#211013] px-4 py-3 text-sm text-[#F2B6BA]">
            {message}
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            variant="ghost"
            className="admin-btn-primary w-full"
            onClick={() => void handleLogin()}
            disabled={submitting}
          >
            <KeyRound className="h-4 w-4" />
            {submitting ? "Validando..." : "Ingresar"}
          </Button>
          <Button variant="ghost" className="admin-btn-ghost w-full" asChild>
            <Link href="/">Volver</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
