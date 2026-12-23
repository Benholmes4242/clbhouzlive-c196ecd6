/**
 * Opening your own handicap screen asks England Golf for your latest record
 * when the last successful sync is more than an hour old (Ben, 23 Dec 2026).
 *
 * The rule itself is the server's (sync-whs-one enforces the hour, and leaves
 * out parked and deleted connections). This hook only avoids a call that could
 * not do anything, and asks at most once an hour per member in this session.
 * It shows nothing: a refusal or a failure leaves the screen exactly as it was.
 */
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { callSyncWhsOne } from './api';
import { invalidateAfterSync } from './invalidateAfterSync';
import type { WhsConnection } from './types';
import { OPEN_REFRESH_AFTER_MS, openRefreshDecision } from '../../../supabase/functions/_shared/whsOpenRefresh';

const askedAt = new Map<string, number>();

/** Test seam only. */
export function resetRefreshOnOpen(): void { askedAt.clear(); }

export function useRefreshOnOpen(
  userId: string | undefined,
  connection: Pick<WhsConnection, 'id' | 'last_sync_status' | 'last_synced_at'> | null | undefined,
  isOwn: boolean,
): void {
  const queryClient = useQueryClient();
  const connectionId = connection?.id;
  const status = connection?.last_sync_status ?? null;
  const lastSyncedAt = connection?.last_synced_at ?? null;

  useEffect(() => {
    if (!isOwn || !userId || !connectionId) return;
    const now = Date.now();
    if (openRefreshDecision({ last_sync_status: status, last_synced_at: lastSyncedAt }, now) !== 'go') return;
    const asked = askedAt.get(userId);
    if (asked !== undefined && now - asked < OPEN_REFRESH_AFTER_MS) return;
    askedAt.set(userId, now);
    let live = true;
    void callSyncWhsOne({ onOpen: true }).then((res) => {
      if (live && res.ok && !res.skipped) invalidateAfterSync(queryClient, userId, connectionId);
    });
    return () => { live = false; };
  }, [isOwn, userId, connectionId, status, lastSyncedAt, queryClient]);
}
