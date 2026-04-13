"use client";

import { divIcon } from "leaflet";
import {
  Circle,
  CircleMarker,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import { CITY_CENTER } from "@/lib/demo-zones";
import { formatReportDate } from "@/lib/utils";
import type { ApiIncident } from "@/types/domain";

type Props = {
  incidents?: ApiIncident[];
  selectedPosition?: { lat: number; lng: number } | null;
  onPositionChange?: (position: { lat: number; lng: number }) => void;
  onIncidentSelect?: (incident: ApiIncident) => void;
  className?: string;
};

export default function LeafletMap({
  incidents = [],
  selectedPosition,
  onPositionChange,
  onIncidentSelect,
  className,
}: Props) {
  return (
    <div className={className ?? "h-full min-h-80 overflow-hidden rounded-[28px]"}>
      <MapContainer
        center={[
          selectedPosition?.lat ?? CITY_CENTER.lat,
          selectedPosition?.lng ?? CITY_CENTER.lng,
        ]}
        zoom={13}
        minZoom={11}
        maxZoom={17}
        className="guardian-map rounded-[28px]"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {onPositionChange ? <ClickHandler onPositionChange={onPositionChange} /> : null}
        {selectedPosition ? (
          <CircleMarker
            center={[selectedPosition.lat, selectedPosition.lng]}
            radius={10}
            pathOptions={{
              color: "#FBE4E6",
              fillColor: "#9D0B0F",
              fillOpacity: 0.9,
              weight: 3,
            }}
          >
            <Tooltip>Ubicacion elegida</Tooltip>
          </CircleMarker>
        ) : null}
        {incidents.map((incident) => (
          <Marker
            key={incident.id}
            position={[incident.lat, incident.lng]}
            icon={createIncidentIcon(incident.severity)}
            eventHandlers={{
              click: () => onIncidentSelect?.(incident),
            }}
          >
            <Tooltip>
              {incident.category.name} · {incident.zone.name}
              <br />
              {incident.publicLocationNote}
              <br />
              Reportado {formatReportDate(incident.createdAt)}
            </Tooltip>
          </Marker>
        ))}
        {incidents
          .filter((incident) => incident.severity >= 8)
          .slice(0, 5)
          .map((incident) => (
            <Circle
              key={`${incident.id}-heat`}
              center={[incident.lat, incident.lng]}
              radius={220}
              pathOptions={{
                color: getColor(incident.severity),
                fillColor: getColor(incident.severity),
                fillOpacity: 0.08,
                weight: 0,
              }}
            />
          ))}
      </MapContainer>
    </div>
  );
}

function ClickHandler({
  onPositionChange,
}: {
  onPositionChange: (position: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(event) {
      onPositionChange({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });
  return null;
}

function createIncidentIcon(severity: number) {
  const toneClass = getPinTone(severity);
  return divIcon({
    className: "guardian-pin-icon",
    html: `<div class="guardian-pin ${toneClass}">${severity}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

function getPinTone(severity: number) {
  if (severity >= 9) return "guardian-pin-critical";
  if (severity >= 7) return "guardian-pin-high";
  if (severity >= 5) return "guardian-pin-medium";
  if (severity >= 3) return "guardian-pin-low";
  return "guardian-pin-minor";
}

function getColor(severity: number) {
  if (severity >= 9) return "#D93036";
  if (severity >= 7) return "#FF8B38";
  if (severity >= 5) return "#F8B84C";
  if (severity >= 3) return "#36B4FF";
  return "#A26CFF";
}
