/**
 * AppPrefetchProvider - Route-based video prefetch provider
 * 
 * Prefetches video data + HLS manifests for primary routes on app load
 * and on navigation hover/touch to ensure instant playback.
 */

import React, { useCallback, useRef, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { preloadHlsManifest } from '@/utils/hlsPreload';
// Import shared context from hook file to avoid circular dependencies
import { AppPrefetchContext } from '@/hooks/useAppPrefetch';

// ============ Types ============

interface PrefetchContextValue {
  /** Trigger prefetch for a specific route */
  triggerPrefetch: (path: string) => void;
  /** Check if a route has been prefetched */
  isPrefetched: (path: string) => boolean;
  /** Reset all prefetch state */
  reset: () => void;
}

interface RoutePrefetchConfig {
  path: string;
  queryKey: string[];
  priority: number;
  queryFn?: () => Promise<any>;
  extractVideoUrls?: (data: any) => string[];
  videoPrefetchCount?: number;
}

// Re-export usePrefetch for backwards compatibility
export { useAppPrefetch as usePrefetch } from '@/hooks/useAppPrefetch';

// Brief 93 §2: the launch fetches of the old explore-shorts and long-form
// video keys (and their HLS manifest warm-ups) were removed: no component
// reads either key. The persister allowlist is unchanged.

const ROUTE_CONFIGS: RoutePrefetchConfig[] = [
  // ============ Phase 6 additions ============
  // Route stubs at priority 2. No queryFn — the existing prefetchConfig()
  // path will only HLS-warm from cache if the primary hook has already
  // populated it (e.g. previous visit, persisted cache). This makes the
  // paths "known" to triggerPrefetch(), so tab-touchstart warm-up is a
  // no-op-safe call rather than a "not found" fall-through. Rails warm
  // themselves on reveal via useWatchAutoplay — do not compete here.
  {
    // /courses is thumbnail-only — no video prefetch (LQIP handles perceived load).
    path: '/courses',
    queryKey: ['golf-courses-infinite'],
    priority: 2,
    videoPrefetchCount: 0,
  },
  {
    // /tourhub: warm cached tournaments; no video prefetch (hero rarely a video).
    path: '/tourhub',
    queryKey: ['tournaments-cache'],
    priority: 2,
    videoPrefetchCount: 0,
  },
];

// ============ Provider ============

interface AppPrefetchProviderProps {
  children: React.ReactNode;
  /** Delay before auto-prefetch on mount (ms) */
  delay?: number;
  /** Whether to enable prefetching */
  enabled?: boolean;
}

export function AppPrefetchProvider({ 
  children, 
  delay = 2000,
  enabled = true,
}: AppPrefetchProviderProps) {
  const queryClient = useQueryClient();
  const prefetchedRoutes = useRef<Set<string>>(new Set());
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Phase 6: single AbortController for all speculative HLS work.
  // Aborted on visibilitychange -> hidden; replaced when visible again.
  const speculativeAbortRef = useRef<AbortController>(new AbortController());

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        speculativeAbortRef.current.abort();
        speculativeAbortRef.current = new AbortController();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Check if we should prefetch based on connection
  const shouldPrefetch = useCallback(() => {
    if (!enabled) return false;
    
    // Respect data saver mode and slow connections
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection?.saveData) return false;
      if (connection?.effectiveType === '2g') return false;
    }
    
    return true;
  }, [enabled]);

  // Helper to preload HLS manifests from fetched data
  const preloadVideosFromData = useCallback(async (data: any, config: RoutePrefetchConfig) => {
    if (!data || !config.extractVideoUrls) return;

    try {
      const videoUrls = config.extractVideoUrls(data);
      const urlsToPreload = videoUrls.slice(0, config.videoPrefetchCount || 8);

      if (urlsToPreload.length === 0) return;

      await Promise.allSettled(
        urlsToPreload.map(url => preloadHlsManifest(url, undefined, { signal: speculativeAbortRef.current.signal }))
      );
    } catch {
      // Silent fail - prefetch errors shouldn't block the app
    }
  }, []);

  // Prefetch a single config entry
  const prefetchConfig = useCallback(async (config: RoutePrefetchConfig) => {
    try {
      // Check if we already have fresh data
      const existingData = queryClient.getQueryData(config.queryKey);
      if (existingData) {
        // Still preload HLS manifests for cached data
        await preloadVideosFromData(existingData, config);
        return;
      }

      // Only fetch if we have a queryFn
      if (config.queryFn) {
        const data = await config.queryFn();
        
        // Hero video returns a plain object, not an array — store directly
        if (!Array.isArray(data)) {
          queryClient.setQueryData(config.queryKey, data);
          await preloadVideosFromData(data, config);
          return;
        }

        // Store as infinite query format so useInfiniteQuery can use it
        const infiniteData = {
          pages: [{ items: data, nextCursor: data.length, hasMore: true }],
          pageParams: [0],
        };
        
        queryClient.setQueryData(config.queryKey, infiniteData);

        // Preload HLS manifests for the first N videos
        await preloadVideosFromData(data, config);
      } else {
        // No queryFn - just check cache for HLS preload
        const cachedData = queryClient.getQueryData(config.queryKey);
        if (cachedData) {
          const items = Array.isArray(cachedData) 
            ? cachedData 
            : (cachedData as any)?.pages?.flatMap((p: any) => p.items) || [];
          await preloadVideosFromData(items, config);
        }
      }
    } catch {
      // Silent fail
    }
  }, [queryClient, preloadVideosFromData]);

  // Prefetch route data — processes ALL configs for a path
  const prefetchRoute = useCallback(async (path: string) => {
    if (prefetchedRoutes.current.has(path)) return;
    if (!shouldPrefetch()) return;

    const configs = ROUTE_CONFIGS.filter(r => r.path === path);
    if (configs.length === 0) return;

    prefetchedRoutes.current.add(path);

    // Fire all configs for this path in parallel
    await Promise.allSettled(configs.map(config => prefetchConfig(config)));
  }, [shouldPrefetch, prefetchConfig]);

  // Auto-prefetch routes on mount with priority-based timing
  useEffect(() => {
    if (!enabled) return;

    // Priority 1 routes (landing page) - start immediately (100ms for hydration)
    const criticalRoutes = ROUTE_CONFIGS.filter(r => r.priority === 1);

    // Critical routes start almost immediately
    const criticalTimeout = setTimeout(() => {
      console.log('[AppPrefetch] Starting critical prefetch (landing page)');
      criticalRoutes.forEach(route => {
        prefetchRoute(route.path);
      });
    }, 100); // Just enough for React to hydrate

    // Standard routes wait for the configured delay.
    // Phase 6: the previous `standardRoutes` filter used an impossible
    // predicate (`priority >= 2 && priority < 1`) and was dead code — the
    // real >= 2 pass is done here.
    timeoutRef.current = setTimeout(() => {
      console.log('[AppPrefetch] Starting standard prefetch');
      const highPriorityRoutes = ROUTE_CONFIGS
        .filter(r => r.priority >= 2)
        .sort((a, b) => b.priority - a.priority);

      highPriorityRoutes.forEach(route => {
        prefetchRoute(route.path);
      });
    }, delay);

    return () => {
      clearTimeout(criticalTimeout);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [enabled, delay, prefetchRoute]);

  // Context value
  const value: PrefetchContextValue = {
    triggerPrefetch: prefetchRoute,
    isPrefetched: (path: string) => prefetchedRoutes.current.has(path),
    reset: () => {
      prefetchedRoutes.current.clear();
    },
  };

  return (
    <AppPrefetchContext.Provider value={value}>
      {children}
    </AppPrefetchContext.Provider>
  );
}

export default AppPrefetchProvider;
