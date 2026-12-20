// Brief 228 1f. The only addresses a function may fetch on a caller's say-so
// are files on our own media hosts. Everything else is refused before any
// request leaves the server: other hosts, plain http, IP literals, localhost,
// private ranges, credentials in the address, unusual ports, and a redirect
// that leaves the allowed hosts.
// No imports on purpose: the module is unit-tested under vitest.

/** The R2 public domains the app already serves media from. */
export const R2_MEDIA_HOSTS: readonly string[] = [
  'media.clbhouz.co.uk',
  'courses.clbhouz.co.uk',
  'pub-9f6095ba86ef4833a86c1e06bec47b40.r2.dev',
  'pub-6cf95a65a08e40a8b698e60f84d0d38a.r2.dev',
];

const env = (k: string): string | undefined => {
  try { return (globalThis as any).Deno?.env?.get(k) ?? undefined; } catch { return undefined; }
};

function hostOf(value: string | undefined): string | null {
  if (!value) return null;
  try { return new URL(value).hostname.toLowerCase(); } catch { return null; }
}

export interface MediaHostConfig { supabaseUrl?: string; r2PublicBaseUrl?: string }

export function isAllowedMediaUrl(url: unknown, config: MediaHostConfig = {}): boolean {
  if (typeof url !== 'string' || url.length === 0 || url.length > 2048) return false;
  let parsed: URL;
  try { parsed = new URL(url); } catch { return false; }
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.port && parsed.port !== '443') return false;
  const host = parsed.hostname.toLowerCase();
  // IP literals (v4, v6, decimal or hex forms) and local names never pass,
  // whatever the list below says.
  if (host.startsWith('[') || /^[0-9.]+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return false;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return false;
  if (!host.includes('.')) return false;

  if (R2_MEDIA_HOSTS.includes(host)) return true;
  const r2Env = hostOf(config.r2PublicBaseUrl ?? env('R2_PUBLIC_BASE_URL'));
  if (r2Env && host === r2Env) return true;
  // The project's own file storage, and only its storage paths.
  const storageHost = hostOf(config.supabaseUrl ?? env('SUPABASE_URL'));
  if (storageHost && host === storageHost && parsed.pathname.startsWith('/storage/v1/')) return true;
  return false;
}

export class MediaUrlRefused extends Error {
  constructor() { super('Media address not allowed'); this.name = 'MediaUrlRefused'; }
}

/** Fetches an allowed media address without following a redirect off our hosts. */
export async function fetchAllowedMedia(url: string, init: RequestInit = {}, maxHops = 3): Promise<Response> {
  let current = url;
  for (let hop = 0; hop <= maxHops; hop++) {
    if (!isAllowedMediaUrl(current)) throw new MediaUrlRefused();
    const res = await fetch(current, { ...init, redirect: 'manual' });
    if (res.status < 300 || res.status >= 400) return res;
    const next = res.headers.get('location');
    try { await res.body?.cancel(); } catch { /* nothing to release */ }
    if (!next) throw new MediaUrlRefused();
    current = new URL(next, current).toString();
  }
  throw new MediaUrlRefused();
}
