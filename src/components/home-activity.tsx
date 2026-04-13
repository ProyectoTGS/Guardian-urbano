"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IncidentCard } from "@/components/incident-card";
import { PrimaryButton } from "@/components/primary-button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiIncident } from "@/types/domain";

export function HomeActivity() {
  const [incidents, setIncidents] = useState<ApiIncident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/incidents?days=7")
      .then((response) => response.json())
      .then((data) => setIncidents((data.incidents ?? []).slice(0, 2)))
      .catch(() => setIncidents([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="rounded-[24px] bg-[#F0F0F2] p-4">
        <p className="text-sm text-muted-foreground">
          No hay actividad reciente disponible ahora mismo.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {incidents.map((incident) => (
        <IncidentCard key={incident.id} incident={incident} compact />
      ))}
      <PrimaryButton asChild fullWidth>
        <Link href="/mapa">
          Ver mapa completo
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PrimaryButton>
    </div>
  );
}
