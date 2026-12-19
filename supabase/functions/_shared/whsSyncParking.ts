/**
 * When a failing England Golf sync is raised to admins, and when it stops
 * (Ben's ruling, 19 Dec 2026). The live queue used to retry for ever: the only
 * stop was the old sweep's 50-failure ceiling.
 *
 *   Alert: at 3 consecutive failures, then every 3 after that.
 *   Park:  at 10 consecutive failures, OR seven days since the last successful
 *          sync, whichever comes first. A day-long England Golf outage recovers
 *          inside seven days and parks nobody; a dead credential hits an arm.
 *
 * The seven-day arm needs at least ALERT_EVERY failures, so one failure after a
 * silence that was ours (a lapsed pre-auth token counts no failure) parks nobody.
 *
 * A parked connection carries last_sync_status = PARKED_STATUS. No column is
 * added: the worker completes a parked connection's queue row without any
 * request to England Golf, and the old sweep leaves it out. Reconnecting
 * (connect-whs) clears the status and the count, as does a successful sync.
 * The app's copy of the status word is src/lib/whs/syncHealth.ts PARKED_STATUS;
 * whsSyncParking.test.ts holds the two equal.
 */
export const ALERT_EVERY = 3;
export const PARK_FAILURES = 10;
export const PARK_DAYS = 7;
export const PARKED_STATUS = "parked";
export const SYNC_FAILING_TYPE = "whs_sync_failing";
export const SYNC_PARKED_TYPE = "whs_sync_parked";

const DAY_MS = 86_400_000;

export function shouldAlert(failures: number): boolean {
  return failures >= ALERT_EVERY && failures % ALERT_EVERY === 0;
}

/** lastSuccessAt: last_synced_at, or the connection's created_at when it never synced. */
export function shouldPark(failures: number, lastSuccessAt: string | null, now: Date): boolean {
  if (failures >= PARK_FAILURES) return true;
  if (failures < ALERT_EVERY || !lastSuccessAt) return false;
  const since = Date.parse(lastSuccessAt);
  if (!Number.isFinite(since)) return false;
  return now.getTime() - since >= PARK_DAYS * DAY_MS;
}

export function isParked(status: string | null | undefined): boolean {
  return status === PARKED_STATUS;
}

/**
 * Called after a failure has been written to the connection. Reads the row
 * back (the writers own the count), parks it or alerts as the rule says.
 * Never throws: a missed alert must not fail the sync run.
 */
// deno-lint-ignore no-explicit-any
export async function afterSyncFailure(admin: any, connectionId: string, now: Date = new Date()): Promise<"parked" | "alerted" | "none" | "failed"> {
  try {
    const { data: c, error } = await admin
      .from("whs_connections")
      .select("id, user_id, consecutive_failures, last_sync_status, last_synced_at, created_at, deleted_at")
      .eq("id", connectionId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!c || c.deleted_at || isParked(c.last_sync_status)) return "none";
    const failures = (c.consecutive_failures as number) ?? 0;
    const lastSuccessAt = (c.last_synced_at as string | null) ?? (c.created_at as string | null);
    const days = lastSuccessAt ? Math.floor((now.getTime() - Date.parse(lastSuccessAt)) / DAY_MS) : null;
    const metadata = { connection_id: c.id, user_id: c.user_id, consecutive_failures: failures, last_status: c.last_sync_status, days_since_success: days };

    if (shouldPark(failures, lastSuccessAt, now)) {
      const { data: updated, error: parkErr } = await admin
        .from("whs_connections")
        .update({ last_sync_status: PARKED_STATUS })
        .eq("id", c.id)
        .select("id");
      if (parkErr) throw new Error(`park write refused: ${parkErr.message}`);
      if (!updated || updated.length === 0) throw new Error("park write matched no row");
      console.warn(`[whs-sync] parked conn=${c.id} failures=${failures} days=${days}`);
      const { error: aErr } = await admin.from("admin_notifications").insert({
        type: SYNC_PARKED_TYPE,
        title: "Handicap sync stopped for a member",
        message: `England Golf sync has been stopped for one member after ${failures} failures in a row${days === null ? "" : ` and ${days} days without a successful sync`}. It starts again only when they reconnect.`,
        metadata, audience: "full", link: "/admin-v2/health",
      });
      if (aErr) console.error(`[whs-sync] parked alert not recorded: ${aErr.message}`);
      return "parked";
    }

    if (shouldAlert(failures)) {
      const { error: aErr } = await admin.from("admin_notifications").insert({
        type: SYNC_FAILING_TYPE,
        title: "Handicap sync is failing for a member",
        message: `England Golf sync has failed ${failures} times in a row for one member. It stops at ${PARK_FAILURES} failures, or ${PARK_DAYS} days without a successful sync.`,
        metadata, audience: "full", link: "/admin-v2/health",
      });
      if (aErr) throw new Error(aErr.message);
      return "alerted";
    }
    return "none";
  } catch (e) {
    console.error(`[whs-sync] afterSyncFailure conn=${connectionId}: ${e instanceof Error ? e.message : String(e)}`);
    return "failed";
  }
}
