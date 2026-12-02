/**
 * Brief 85 — pure rules for The tees: reference sub-lines, the tee dot colour and
 * the viewer's course handicap. Course handicap = round(index × slope ÷ 113 +
 * (rating − par)) with WHS rounding (.5 rounds up); null when any input is
 * missing so the card is absent rather than invented.
 */
const MINUS = '\u2212';

/** Signed one-decimal "+1.8" / "−0.4" (true minus). */
export function signedOne(v: number): string {
  const r = Math.round(v * 10) / 10;
  const a = Math.abs(r).toFixed(1);
  return r < 0 ? `${MINUS}${a}` : `+${a}`;
}

/** Signed integer "+21" / "−8" (true minus). */
export function signedInt(v: number): string {
  const r = Math.round(v);
  return r < 0 ? `${MINUS}${Math.abs(r)}` : `+${r}`;
}

/** WHS rounding: halves round up (toward +∞); epsilon absorbs float noise. */
export function whsRound(x: number): number {
  return Math.floor(x + 0.5 + 1e-9);
}

export function courseHandicap(
  index: number | null | undefined,
  slope: number | null | undefined,
  rating: number | null | undefined,
  par: number | null | undefined,
): number | null {
  if (index == null || !Number.isFinite(index)) return null;
  if (!slope || !rating || !par || slope <= 0 || rating <= 0 || par <= 0) return null;
  return whsRound((index * slope) / 113 + (rating - par));
}

/** A result below 0 is a plus handicap and displays as "+{abs}". */
export function formatCourseHandicap(v: number): string {
  return v < 0 ? `+${Math.abs(v)}` : String(v);
}

/** Index as shown: plus indices (stored negative) read "+1.2". */
export function formatIndex(index: number): string {
  return index < 0 ? `+${Math.abs(index).toFixed(1)}` : index.toFixed(1);
}

const TEE_DOT: Record<string, string> = {
  black: '#111111', white: '#F8FAFC', yellow: '#F2C94C', red: '#E24B3F', blue: '#3B7BF0',
  green: '#3DDC97', gold: '#D4A63A', silver: '#C0C4CC', orange: '#F7931E', purple: '#8B5CF6',
  championship: '#111111',
};

/** The tee's colour from its label; neutral grey when the label names none. */
export function teeDot(label: string): { color: string; ring: boolean } {
  const key = label.trim().toLowerCase().split(/\s+/)[0] ?? '';
  const color = TEE_DOT[key] ?? 'rgba(248,250,252,.4)';
  return { color, ring: color === '#111111' };
}

const PLURAL_COLOURS = new Set(['white', 'yellow', 'black', 'red', 'blue', 'green', 'gold']);

/** What follows "off the" in the handicap line, as golfers say it: a colour
 *  tee is plural lower-case ("whites"); any other name keeps its case and
 *  takes "tees" ("Championship tees"). */
export function teePhrase(label: string): string {
  const name = label.trim();
  const key = name.toLowerCase();
  return PLURAL_COLOURS.has(key) ? `${key}s` : `${name} tees`;
}
