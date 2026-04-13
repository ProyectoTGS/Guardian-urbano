import { describe, expect, it } from "vitest";
import { getPublicCoordinates } from "../src/lib/geo";

describe("getPublicCoordinates", () => {
  it("rounds non-sensitive public coordinates", () => {
    expect(getPublicCoordinates(-34.6037123, -58.3816123, false, "seed")).toEqual({
      publicLat: -34.6037,
      publicLng: -58.3816,
    });
  });

  it("offsets sensitive public coordinates deterministically", () => {
    const exact = { lat: -34.6037, lng: -58.3816 };
    const first = getPublicCoordinates(exact.lat, exact.lng, true, "critical");
    const second = getPublicCoordinates(exact.lat, exact.lng, true, "critical");

    expect(first).toEqual(second);
    expect(first.publicLat).not.toBe(exact.lat);
    expect(first.publicLng).not.toBe(exact.lng);
  });
});
