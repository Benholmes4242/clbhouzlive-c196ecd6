/** Brief 248 — the only keys audio-proxy will fetch. Pure, so the rule is
 *  tested without the function runtime. A key is a plain relative path to an
 *  audio file: nothing that climbs, nothing absolute, nothing odd. */
export const AUDIO_KEY_MAX_CHARS = 512;
const ALLOWED = /^[A-Za-z0-9/_\-. ]+$/;
const AUDIO_FILE = /\.(mp3|m4a|aac|wav|ogg)$/i;

export function invalidAudioKey(key: unknown): boolean {
  if (typeof key !== 'string' || key.length === 0) return true;
  if (key.length > AUDIO_KEY_MAX_CHARS) return true;
  if (key.startsWith('/')) return true;
  if (key.includes('..') || key.includes('\\')) return true;
  if (!ALLOWED.test(key)) return true;
  return !AUDIO_FILE.test(key);
}
