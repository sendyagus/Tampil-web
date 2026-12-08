import type { AiFeedback, KeyPoint } from "@/types";

/**
 * Type guard untuk memastikan nilai berupa plain object (bukan array atau null).
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Menormalisasi JsonValue menjadi array string yang aman.
 */
export function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

/**
 * Menormalisasi JsonValue menjadi daftar KeyPoint sesuai kontrak frontend.
 */
export function normalizeKeyPoints(value: unknown): KeyPoint[] {
  if (!Array.isArray(value)) return [];
  return value.reduce<KeyPoint[]>((acc, item) => {
    if (!isRecord(item) || typeof item.label !== "string") {
      return acc;
    }
    const keyPoint: KeyPoint = {
      label: item.label,
      ...(typeof item.captured === "boolean" ? { captured: item.captured } : {}),
      ...(Array.isArray(item.triggers)
        ? { triggers: normalizeStringArray(item.triggers) }
        : {}),
    };
    acc.push(keyPoint);
    return acc;
  }, []);
}

/**
 * Menormalisasi field SpeechMetrics.cakupanKeyPoints (dapat berupa array KeyPoint atau objek).
 */
export function normalizeCakupanKeyPoints(
  value: unknown
): KeyPoint[] | Record<string, unknown> {
  if (Array.isArray(value)) {
    return normalizeKeyPoints(value);
  }
  if (isRecord(value)) {
    return value;
  }
  return [];
}

/**
 * Menormalisasi JsonValue menjadi AiFeedback atau null bila belum tersedia.
 */
export function normalizeAiFeedback(value: unknown): AiFeedback | null {
  if (!isRecord(value)) return null;
  return {
    strengths: normalizeStringArray(value.strengths),
    weaknesses: normalizeStringArray(value.weaknesses),
    recommendations: normalizeStringArray(value.recommendations),
  };
}
