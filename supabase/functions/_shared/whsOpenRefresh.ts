// supabase/functions/_shared/whsOpenRefresh.ts
//
// The member's own refresh when they open their handicap screen (Ben, 23 Dec
// 2026). One rule, read by sync-whs-one (which enforces it) and by the app
// (which only uses it to avoid a pointless call). Pure: no Deno, no network.
import { isParked } from "./whsSyncParking.ts";

/** Sent by the app as the x-whs-trigger header. Says how the sync was asked for, never who for. */
export const OPEN_TRIGGER = "open";
export const OPEN_REFRESH_AFTER_MS = 3_600_000;

export type OpenRefreshDecision = "go" | "parked" | "reconnect" | "fresh" | "cooldown";

/**
 * parked    - stopped until the member reconnects: no request to England Golf.
 * reconnect - England Golf refused the stored details: asking again cannot work.
 * fresh     - the last successful sync is under an hour old.
 * cooldown  - something tried within the hour (whatever the outcome).
 */
export function openRefreshDecision(
  conn: { last_sync_status: string | null; last_synced_at: string | null; last_attempted_at?: string | null },
  now: number = Date.now(),
): OpenRefreshDecision {
  if (isParked(conn.last_sync_status)) return "parked";
  if (conn.last_sync_status === "auth_failed") return "reconnect";
  const within = (iso: string | null | undefined) => {
    const t = iso ? Date.parse(iso) : NaN;
    return Number.isFinite(t) && now - t < OPEN_REFRESH_AFTER_MS;
  };
  if (within(conn.last_synced_at)) return "fresh";
  if (within(conn.last_attempted_at)) return "cooldown";
  return "go";
}
