// Brief 236. An admin's reason and note are trimmed and cut before any use.
// No imports on purpose: the module is unit-tested under vitest.
export const DECISION_TEXT_MAX_CHARS = 1000;

/** Trimmed text of at most 1,000 characters, or null when empty or not text. */
export function cutDecisionText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cut = value.trim().slice(0, DECISION_TEXT_MAX_CHARS);
  return cut.length > 0 ? cut : null;
}

/** Brief 240. True when the trimmed text is longer than 1,000 characters. */
export function decisionTextTooLong(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > DECISION_TEXT_MAX_CHARS;
}
