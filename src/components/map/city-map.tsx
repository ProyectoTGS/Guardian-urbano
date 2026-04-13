"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiIncident } from "@/types/domain";

const LeafletMap = dynamic(() => import("@/components/map/leaflet-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-80 w-full" />,
});

export function CityMap(props: {
  incidents?: ApiIncident[];
  selectedPosition?: { lat: number; lng: number } | null;
  onPositionChange?: (position: { lat: number; lng: number }) => void;
  onIncidentSelect?: (incident: ApiIncident) => void;
  className?: string;
}) {
  return <LeafletMap {...props} />;
}
