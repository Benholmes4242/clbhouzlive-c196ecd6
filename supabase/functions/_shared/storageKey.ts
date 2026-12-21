// Brief 230 items 2 and 3. The server builds every storage key itself from
// values it has checked, so a name or id can never leave its folder.
// No imports on purpose: unit-tested under vitest.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True for anything that could step out of a folder: a slash, a backslash,
 * "..", a control character, or any of those percent-encoded (once or twice). */
export function unsafePathText(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return true;
  let text = value;
  for (let i = 0; i < 3; i += 1) {
    // deno-lint-ignore no-control-regex
    if (/[\/\\\u0000-\u001f\u007f]/.test(text) || text.includes('..')) return true;
    let decoded: string;
    try { decoded = decodeURIComponent(text); } catch (_) { return true; }
    if (decoded === text) return false;
    text = decoded;
  }
  return true;
}

/** A name as a slug of a-z, 0-9 and dashes only; null when it must be refused. */
export function slugName(value: unknown): string | null {
  if (unsafePathText(value)) return null;
  const slug = (value as string).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
  return slug || null;
}

/** An id that is a UUID or digits only; null otherwise. */
export function safeId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  return UUID.test(value) || /^\d{1,20}$/.test(value) ? value : null;
}

/** A stored object name kept as written (player photos are read back by the
 * player's name), refused when it could leave its folder; null otherwise. */
export function safeObjectName(value: unknown): string | null {
  if (unsafePathText(value)) return null;
  const name = (value as string).trim();
  return name.length <= 120 ? name : null;
}

/** The project's own bucket names, read from the existing R2 settings. */
export function ownBuckets(env: (name: string) => string | undefined): string[] {
  const names = [
    env('R2_BUCKET') || 'clbhouz-media',
    env('R2_BUCKET_NAME'),
    env('R2_HEADSHOTS_BUCKET') || 'player-headshots',
  ].filter((n): n is string => typeof n === 'string' && /^[a-z0-9][a-z0-9-]{1,62}$/.test(n));
  return [...new Set(names)];
}
