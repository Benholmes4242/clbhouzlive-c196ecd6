/**
 * LazySearchOverlayV2 — Brief 93 §1b/§3b.
 *
 * The search overlay's chunk loads on demand: nothing mounts until the overlay
 * is first opened in this session (null fallback), and it stays mounted after
 * that so its close animation and state behave exactly as before.
 * `useWarmSearch()` returns the search glyph's pointerdown handler: it warms
 * the overlay chunk and prefetches the zero state with the hook's own queryFn.
 */
import React, { Suspense, useCallback, useContext, useEffect, useState } from 'react';
import { QueryClientContext } from '@tanstack/react-query';
import { CHUNK_LOADERS, warmChunkOnce } from '@/lib/idlePreload';
import { prefetchSearchEmptyState, reseedSuggestedFollows, useEmptyStateViewer } from './hooks/useSearchEmptyStateV2';

const SearchOverlayV2Chunk = React.lazy(() => CHUNK_LOADERS.search().then((m) => ({ default: m.SearchOverlayV2 })));

export function LazySearchOverlayV2({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [opened, setOpened] = useState(isOpen);
  if (isOpen && !opened) setOpened(true);
  const queryClient = useContext(QueryClientContext);
  const viewer = useEmptyStateViewer();
  useEffect(() => {
    if (isOpen && queryClient) void reseedSuggestedFollows(queryClient, viewer).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
  if (!opened && !isOpen) return null;
  return (
    <Suspense fallback={null}>
      <SearchOverlayV2Chunk isOpen={isOpen} onClose={onClose} />
    </Suspense>
  );
}

export function useWarmSearch(): () => void {
  // Optional: chrome can render outside a query provider (isolated tests).
  const queryClient = useContext(QueryClientContext);
  const viewer = useEmptyStateViewer();
  return useCallback(() => {
    warmChunkOnce('search');
    if (queryClient) {
      void reseedSuggestedFollows(queryClient, viewer).catch(() => {});
      void prefetchSearchEmptyState(queryClient, viewer).catch(() => {});
    }
  }, [queryClient, viewer]);
}
