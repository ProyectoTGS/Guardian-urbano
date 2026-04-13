import { describe, expect, it } from "vitest";
import {
  CONVIVENCIA_ERROR_MESSAGE,
  containsBlockedLanguage,
  findBlockedTerm,
  normalizeModerationText,
  violatesConvivenciaRules,
} from "../src/lib/moderation";

describe("moderation helpers", () => {
  it("normalizes accents, punctuation and casing", () => {
    expect(normalizeModerationText("  ¡MierdÁ!!!  ")).toBe("mierda");
  });

  it("detects blocked insults and phrases", () => {
    expect(findBlockedTerm("Ese tipo es un hijo de puta")).toBe("hijo de puta");
    expect(findBlockedTerm("Que forro resultó")).toBe("forro");
    expect(violatesConvivenciaRules("Esto es una mierda")).toBe(true);
    expect(containsBlockedLanguage("Esto es una mierda")).toBe(true);
    expect(CONVIVENCIA_ERROR_MESSAGE).toBe(
      "Se ha infringido las normas de convivencia.",
    );
  });

  it("allows neutral comments", () => {
    expect(findBlockedTerm("Hay un bache profundo frente a la plaza")).toBeNull();
    expect(violatesConvivenciaRules("Semaforo fuera de servicio en avenida central")).toBe(
      false,
    );
  });
});
