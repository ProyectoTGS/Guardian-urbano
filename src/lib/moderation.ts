const BLOCKED_TERMS = ["hijo de puta", "mierda", "forro"] as const;

export const CONVIVENCIA_ERROR_MESSAGE =
  "Se ha infringido las normas de convivencia.";

export function normalizeModerationText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findBlockedTerm(value: string) {
  const normalized = normalizeModerationText(value);

  return BLOCKED_TERMS.find((term) => normalized.includes(term)) ?? null;
}

export function violatesConvivenciaRules(value: string) {
  return findBlockedTerm(value) !== null;
}

export function containsBlockedLanguage(value: string) {
  return violatesConvivenciaRules(value);
}
