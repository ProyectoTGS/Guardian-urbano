import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CarFront,
  ClipboardList,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Trash2,
  Wrench,
} from "lucide-react";
import { HomeActivity } from "@/components/home-activity";
import { HomeStats } from "@/components/home-stats";
import { BrandBlock } from "@/components/brand-block";
import { MobileViewport } from "@/components/mobile-viewport";
import { NeighborhoodValueSection } from "@/components/neighborhood-value-section";
import { PrimaryButton } from "@/components/primary-button";
import { SurfaceCard } from "@/components/surface-card";
import { Button } from "@/components/ui/button";
import { CATEGORY_GROUPS } from "@/lib/catalog";

const QUICK_CATEGORY_META = {
  Seguridad: {
    icon: ShieldAlert,
    tone: "bg-[#3D0C10] text-[#FFD8D9] ring-[#5E1318]",
  },
  Tránsito: {
    icon: CarFront,
    tone: "bg-[#3A2510] text-[#FFE0BD] ring-[#6C4416]",
  },
  Infraestructura: {
    icon: Wrench,
    tone: "bg-[#1A2835] text-[#D8E9FF] ring-[#29435A]",
  },
  Higiene: {
    icon: Trash2,
    tone: "bg-[#17291F] text-[#D5F6DE] ring-[#23412E]",
  },
} as const;

const quickCategories = CATEGORY_GROUPS.filter((group) =>
  ["Seguridad", "Tránsito", "Infraestructura", "Higiene"].includes(group.group),
);

export default function HomePage() {
  return (
    <MobileViewport>
      <div className="app-page">
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <BrandBlock compact={false} />
          </div>
          <div>
            <p className="text-sm leading-6 text-white/64">
              Reportá incidentes urbanos en segundos
            </p>
          </div>
        </section>

        <section className="mt-5">
          <SurfaceCard tone="brand" padding="lg">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/72">
              Pantalla principal
            </p>
            <h1 className="mt-3 text-[34px] font-semibold leading-tight text-white md:text-[46px]">
              ¿Qué querés hacer ahora?
            </h1>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <PrimaryButton asChild fullWidth className="h-14 text-base">
                <Link href="/reportar">
                  Reportar incidente
                  <Siren className="h-5 w-5" />
                </Link>
              </PrimaryButton>
              <Button asChild size="lg" variant="outline" className="h-14 text-base">
                <Link href="/mapa">
                  Ver mapa
                  <MapPin className="h-5 w-5" />
                </Link>
              </Button>
            </div>
            <Button asChild variant="ghost" className="mt-3 w-full justify-start text-white">
              <Link href="/mis-reportes">
                <ClipboardList className="h-4 w-4" />
                Mis reportes
              </Link>
            </Button>
          </SurfaceCard>
        </section>

        <section className="mt-5">
          <HomeStats />
        </section>

        <section className="mt-5">
          <NeighborhoodValueSection />
        </section>

        <section className="mt-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="soft-kicker text-[#F0C7C8]">Categorías rápidas</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">Elegí por tipo</h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/reportar">
                Ver todas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {quickCategories.map((group) => {
              const meta =
                QUICK_CATEGORY_META[group.group as keyof typeof QUICK_CATEGORY_META];
              const Icon = meta?.icon ?? ShieldAlert;

              return (
                <Link key={group.group} href="/reportar">
                  <SurfaceCard
                    tone="light"
                    padding="md"
                    className="min-h-[142px] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-[18px] ring-1 ${
                          meta?.tone ?? "bg-[#3D0C10] text-[#FFD8D9] ring-[#5E1318]"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="mt-4">
                      <p className="text-base font-semibold leading-snug text-foreground">
                        {group.group}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {group.description}
                      </p>
                    </div>
                  </SurfaceCard>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-5">
          <div className="mb-3">
            <p className="soft-kicker text-[#F0C7C8]">Cómo funciona</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">Tres pasos simples</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {["Marcás el lugar", "Elegís la categoría", "Enviás el reporte"].map(
              (item, index) => (
                <SurfaceCard key={item} tone="light" padding="md">
                  <div className="brand-gradient inline-flex h-10 w-10 items-center justify-center rounded-[16px] text-sm font-semibold text-white">
                    {index + 1}
                  </div>
                  <p className="mt-4 text-lg font-semibold">{item}</p>
                </SurfaceCard>
              ),
            )}
          </div>
        </section>

        <section className="mt-5">
          <SurfaceCard tone="dark" padding="md">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#F0C7C8]" />
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-white">Privacidad y confianza</h2>
                <ul className="space-y-2 text-sm leading-6 text-white/68">
                  <li>Tu identidad no se comparte públicamente.</li>
                  <li>La ubicación pública se protege en incidentes sensibles.</li>
                  <li>No reemplaza emergencias reales.</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 rounded-[22px] border border-[#6F2326] bg-[rgba(127,0,6,0.26)] p-4 text-sm text-[#FFE1E2]">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Ante riesgo inmediato, llamá primero al 911, 107, 100 o 103.</span>
              </div>
            </div>
          </SurfaceCard>
        </section>

        <section className="mt-5 pb-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="soft-kicker text-[#F0C7C8]">Actividad reciente</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">
                Reportes cercanos o recientes
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/mapa">Ir al mapa</Link>
            </Button>
          </div>
          <HomeActivity />
        </section>
      </div>
    </MobileViewport>
  );
}
