// Brief 234. A six-digit code drawn from the secure random source, every code
// equally likely. No imports on purpose: unit-tested under vitest.

/** Values at or above this are drawn again, so the remainder is not biased. */
export const SIX_DIGIT_DRAW_LIMIT = 4_294_000_000;

export function sixDigitCode(draw: () => number = () => crypto.getRandomValues(new Uint32Array(1))[0]): string {
  let value = draw();
  while (value >= SIX_DIGIT_DRAW_LIMIT) value = draw();
  return String(100000 + (value % 900000));
}
