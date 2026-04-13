import { describe, expect, it } from "vitest";
import { computeCivicMetrics } from "../src/lib/metrics";

describe("computeCivicMetrics", () => {
  it("computes weighted rates and IRZ in a transparent 0-100 range", () => {
    const now = new Date("2026-04-08T12:00:00Z");
    const metrics = computeCivicMetrics(
      [
        {
          id: "a",
          zoneId: "centro",
          severity: 10,
          status: "RECIBIDO",
          createdAt: "2026-04-07T12:00:00Z",
          category: { group: "Infraestructura", name: "Fuga de gas" },
        },
        {
          id: "b",
          zoneId: "centro",
          severity: 5,
          status: "VALIDANDO",
          createdAt: "2026-04-06T12:00:00Z",
          category: { group: "Seguridad", name: "Daño a propiedad" },
        },
        {
          id: "old",
          zoneId: "norte",
          severity: 10,
          status: "RESUELTO",
          createdAt: "2026-02-01T12:00:00Z",
          category: { group: "Tránsito", name: "Choque" },
        },
      ],
      [
        { id: "centro", name: "Centro", population: 1000, areaKm2: 1 },
        { id: "norte", name: "Norte", population: 2000, areaKm2: 4 },
      ],
      now,
    );

    expect(metrics.totalIncidents).toBe(2);
    expect(metrics.totalWeightedSum).toBe(15);
    expect(metrics.zoneMetrics[0]).toMatchObject({
      zoneId: "centro",
      weightedSum: 15,
      irz: 100,
    });
    expect(metrics.zoneMetrics[1].irz).toBe(0);
    expect(metrics.neighborhoodValues[0]).toMatchObject({
      zoneId: "norte",
      averageLevel: 90,
      levelLabel: "Alto",
    });
    expect(metrics.neighborhoodValues[1]).toMatchObject({
      zoneId: "centro",
      averageLevel: 35,
      levelLabel: "Bajo",
    });
  });
});
