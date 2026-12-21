/** Brief 237 item 4: no test run reaches the project's real database.
 *  Every fetch to the database host (the host in VITE_SUPABASE_URL, and any
 *  *.supabase.co host) is refused with a rejected Promise, never a synchronous
 *  throw, and every WebSocket to the same hosts is replaced by one that never
 *  opens. Anything else passes straight through. Each test file writes its
 *  count to DB_GUARD_DIR; dbGuardSummary.ts adds them up into one line a run. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const DB_GUARD_DIR = join(process.cwd(), 'node_modules', '.cache', 'db-guard');
export const DB_GUARD_MESSAGE = 'Network disabled in tests';

export interface DbGuardCount { requests: number; sockets: number }

function hostOf(value: unknown): string | null {
  try {
    const raw = typeof value === 'string' ? value : value instanceof URL ? value.href : (value as { url?: string } | null)?.url;
    if (typeof raw !== 'string' || !/^(https?|wss?):\/\//i.test(raw)) return null;
    return new URL(raw).hostname.toLowerCase();
  } catch { return null; }
}

/** True for the project's database host and any *.supabase.co host. */
export function isDatabaseHost(target: unknown, projectUrl: string | undefined = import.meta.env.VITE_SUPABASE_URL): boolean {
  const host = hostOf(target);
  if (!host) return false;
  if (host === 'supabase.co' || host.endsWith('.supabase.co')) return true;
  const project = hostOf(projectUrl);
  return !!project && host === project;
}

/** Wraps a fetch: database requests are refused and counted, the rest pass through. */
export function guardFetch(original: typeof fetch, count: DbGuardCount, projectUrl?: string): typeof fetch {
  return function guardedFetch(input: RequestInfo | URL, init?: RequestInit) {
    if (isDatabaseHost(input, projectUrl ?? import.meta.env.VITE_SUPABASE_URL)) {
      count.requests += 1;
      return Promise.reject(new TypeError(DB_GUARD_MESSAGE));
    }
    return original(input, init);
  } as typeof fetch;
}

/** Wraps a WebSocket class: a socket to a database host never opens. */
export function guardWebSocket<T extends new (...args: any[]) => any>(Original: T, count: DbGuardCount, projectUrl?: string): T {
  return new Proxy(Original, {
    construct(target, args: unknown[]) {
      if (!isDatabaseHost(args[0], projectUrl ?? import.meta.env.VITE_SUPABASE_URL)) return Reflect.construct(target, args);
      count.sockets += 1;
      const inert = new EventTarget() as EventTarget & Record<string, unknown>;
      Object.assign(inert, {
        url: String(args[0]), readyState: 0, bufferedAmount: 0, extensions: '', protocol: '', binaryType: 'blob',
        CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3,
        onopen: null, onclose: null, onerror: null, onmessage: null,
        send() {}, close() { inert.readyState = 3; },
      });
      return inert;
    },
  });
}

/** Installed once per test file by setup.ts; returns that file's counter. */
export function installDbGuard(): DbGuardCount {
  const count: DbGuardCount = { requests: 0, sockets: 0 };
  if (typeof globalThis.fetch === 'function') globalThis.fetch = guardFetch(globalThis.fetch.bind(globalThis), count);
  const Socket = (globalThis as { WebSocket?: new (...args: any[]) => any }).WebSocket;
  if (typeof Socket === 'function') (globalThis as { WebSocket?: unknown }).WebSocket = guardWebSocket(Socket, count);
  return count;
}

/** Called once a test file ends; a file that reached for nothing writes nothing. */
export function recordDbGuard(count: DbGuardCount): void {
  if (count.requests === 0 && count.sockets === 0) return;
  try {
    mkdirSync(DB_GUARD_DIR, { recursive: true });
    writeFileSync(join(DB_GUARD_DIR, `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.json`), JSON.stringify(count));
  } catch { /* the count is a report, never a reason to fail a run */ }
}
