import type { DemoZone } from "@/lib/demo-zones";

const EARTH_RADIUS_KM = 6371;

export function roundCoordinate(value: number, precision = 4) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export function haversineDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const deltaLat = toRad(b.lat - a.lat);
  const deltaLng = toRad(b.lng - a.lng);

  const sinLat = Math.sin(deltaLat / 2);
  const sinLng = Math.sin(deltaLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function getPublicCoordinates(
  lat: number,
  lng: number,
  isSensitive: boolean,
  seed: string,
) {
  if (!isSensitive) {
    return {
      publicLat: roundCoordinate(lat, 4),
      publicLng: roundCoordinate(lng, 4),
    };
  }

  const hash = Array.from(seed).reduce((total, char) => {
    return total + char.charCodeAt(0);
  }, 0);
  const angle = (hash % 360) * (Math.PI / 180);
  const radius = 0.0024 + (hash % 7) * 0.00015;

  return {
    publicLat: roundCoordinate(lat + Math.sin(angle) * radius, 4),
    publicLng: roundCoordinate(lng + Math.cos(angle) * radius, 4),
  };
}

export function findNearestZone(
  lat: number,
  lng: number,
  zones: Array<Pick<DemoZone, "id" | "centerLat" | "centerLng">>,
) {
  return zones.reduce((nearest, zone) => {
    const distanceKm = haversineDistanceKm(
      { lat, lng },
      { lat: zone.centerLat, lng: zone.centerLng },
    );
    if (!nearest || distanceKm < nearest.distanceKm) {
      return { zone, distanceKm };
    }
    return nearest;
  }, null as null | { zone: (typeof zones)[number]; distanceKm: number })?.zone;
}

function toRad(value: number) {
  return (value * Math.PI) / 180;
}
