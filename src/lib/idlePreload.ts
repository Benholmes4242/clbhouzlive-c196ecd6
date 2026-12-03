/**
 * idlePreload — Brief 93 §1c.
 *
 * `preloadAfterFirstPaint(loaders)` runs each `() => import(...)` once, one at
 * a time, in requestIdleCallback (setTimeout 1500 fallback) after the first
 * route has painted, and skips everything on Save-Data or 2g connections.
 * `warmChunkOnce(name)` is the same loader fired on pointerdown (search glyph,
 * composer entry, Courses / Profile tabs) so a first tap is warm before idle.
 *
 * The import() specifiers here must match the lazy() calls in App.tsx,
 * ChromeIsland.tsx and AppHeader.tsx so Vite shares one chunk per module.
 *
 * Rule: App.tsx root overlays and heavy routes stay dynamic (overlays mount
 * after first open, then stay mounted) so the launch chunk stays small; add
 * new heavy root imports here as loaders, never as static imports.
 */

import { loadCommentsSheetV2 } from '@/features/comments-v2/LazyCommentsSheetV2';

export const CHUNK_LOADERS = {
  fullscreenFeed: () => import('@/components/fullscreen-feed/FullscreenFeedOverlay'),
  search: () => import('@/features/search-v2/SearchOverlayV2'),
  comments: loadCommentsSheetV2,
  courses: () => import('@/pages/CoursesWrapped'),
  profile: () => import('@/pages/ProfileWrapped'),
  composer: () => import('@/components/post-composer/GlobalPostComposer'),
} as const;

export type ChunkName = keyof typeof CHUNK_LOADERS;

/** Order the idle preloader warms chunks in. */
export const IDLE_PRELOAD_ORDER: ChunkName[] = ['fullscreenFeed', 'search', 'comments', 'courses', 'profile', 'composer'];

const started = new Set<() => Promise<unknown>>();

/** Fire a loader at most once per session; never throws. */
export function runLoaderOnce(loader: () => Promise<unknown>): Promise<unknown> {
  if (started.has(loader)) return Promise.resolve();
  started.add(loader);
  try {
    return loader().catch(() => { started.delete(loader); });
  } catch {
    started.delete(loader);
    return Promise.resolve();
  }
}

export function warmChunkOnce(name: ChunkName): void {
  void runLoaderOnce(CHUNK_LOADERS[name]);
}

export function isConstrainedConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || c.effectiveType === '2g');
}

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void) => number };

function whenIdle(cb: () => void): void {
  const w = window as IdleWindow;
  if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(cb);
  else setTimeout(cb, 1500);
}

/** After the first paint (two animation frames), then idle, one loader at a time. */
export function preloadAfterFirstPaint(loaders: Array<() => Promise<unknown>>): void {
  if (typeof window === 'undefined' || isConstrainedConnection()) return;
  const queue = [...loaders];
  const next = () => {
    const loader = queue.shift();
    if (!loader) return;
    whenIdle(() => { void runLoaderOnce(loader).finally(next); });
  };
  const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (cb: () => void) => setTimeout(cb, 16);
  raf(() => raf(next));
}
