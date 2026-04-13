export type DemoZone = {
  id: string;
  name: string;
  population: number;
  areaKm2: number;
  centerLat: number;
  centerLng: number;
};

export const CITY_CENTER = {
  lat: -34.6037,
  lng: -58.3816,
  name: "Ciudad demo",
};

export const DEMO_ZONES: DemoZone[] = [
  { id: "microcentro", name: "Microcentro", population: 35000, areaKm2: 2.1, centerLat: -34.6037, centerLng: -58.3816 },
  { id: "san-telmo", name: "San Telmo", population: 26000, areaKm2: 1.9, centerLat: -34.6212, centerLng: -58.3736 },
  { id: "palermo", name: "Palermo", population: 225000, areaKm2: 15.9, centerLat: -34.5875, centerLng: -58.4204 },
  { id: "almagro", name: "Almagro", population: 128000, areaKm2: 4.1, centerLat: -34.6109, centerLng: -58.4212 },
  { id: "caballito", name: "Caballito", population: 183000, areaKm2: 6.8, centerLat: -34.6187, centerLng: -58.4412 },
  { id: "la-boca", name: "La Boca", population: 46000, areaKm2: 3.3, centerLat: -34.6345, centerLng: -58.3631 },
  { id: "belgrano", name: "Belgrano", population: 138000, areaKm2: 6.8, centerLat: -34.5621, centerLng: -58.4566 },
  { id: "retiro", name: "Retiro", population: 65000, areaKm2: 2.9, centerLat: -34.5911, centerLng: -58.3742 },
];
