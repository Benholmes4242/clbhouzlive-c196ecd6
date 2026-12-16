/**
 * A failed standings run, raised to admins (Brief 210 §2).
 *
 * Writes one row to the existing admin_notifications table, the same channel
 * and shape _shared/vaultDeletion.ts uses, so no table or migration is added.
 * At most one row per tour and season in any 20 hours, so the daily job and
 * hand runs cannot pile up. Never throws: an alert that cannot be written is
 * logged and the run's own failure response is unchanged.
 */
export const RANKINGS_FAILED_TYPE = "tour_rankings_failed";
export const ALERT_GAP_HOURS = 20;

export interface RankingsFailure { tour: string; season: number; message: string; extra?: Record<string, unknown> }

// deno-lint-ignore no-explicit-any
export async function recordRankingsFailure(client: any, f: RankingsFailure, now: Date = new Date()): Promise<"recorded" | "already" | "failed"> {
  try {
    const since = new Date(now.getTime() - ALERT_GAP_HOURS * 3_600_000).toISOString();
    const { data: recent, error: readErr } = await client
      .from("admin_notifications")
      .select("id")
      .eq("type", RANKINGS_FAILED_TYPE)
      .contains("metadata", { tour: f.tour, season: f.season })
      .gte("created_at", since)
      .limit(1);
    if (readErr) throw new Error(readErr.message);
    if (recent && recent.length > 0) return "already";
    const { error } = await client.from("admin_notifications").insert({
      type: RANKINGS_FAILED_TYPE,
      title: "DP World standings did not update",
      message: `The ${f.season} Race to Dubai standings could not be fetched and nothing was stored: ${f.message}. The stored list is unchanged and will go stale until this is fixed.`,
      metadata: { tour: f.tour, season: f.season, error: f.message, ...(f.extra ?? {}) },
      audience: "full",
      link: "/admin-v2/health",
    });
    if (error) throw new Error(error.message);
    return "recorded";
  } catch (e) {
    console.error(`[scrape-tour-rankings] failure alert not recorded: ${e instanceof Error ? e.message : String(e)}`);
    return "failed";
  }
}
