// supabase/functions/sync-whs-due/index.ts
//
// Phase 5 — runs on a schedule (default every 6 hours via pg_cron).
// Picks up whs_connections that are due for refresh, re-authenticates them,
// and updates their handicap + scores + friends.
//
// Triggered by pg_cron via HTTP. Optional manual trigger: pass ?force=true to
// ignore next_sync_after gating (useful for ops/debugging).
//
// This function is server-internal: deployed with --no-verify-jwt because cron
// can't supply a user JWT. Auth is via a shared secret (CRON_SECRET env var)
// to prevent random external invocation.

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { EgApiError, getPreAuthToken } from "../_shared/eg-api.ts";
import {
  syncOneConnection,
  computeNextSyncAfter,
  MAX_CONSECUTIVE_FAILURES,
  type ConnectionRow,
  type SyncResult,
} from "./syncConnection.ts";
import { preAuthTokenProblem } from "../_shared/eg-preauth-guard.ts";
import { retryPendingPasswordDeletions } from "../_shared/vaultDeletion.ts";
import { purgeExpiredConsents } from "../_shared/whsErasure.ts";

/**
 * THE SHARED PRE-AUTH TOKEN IS NOT A MEMBER'S CREDENTIAL.
 *
 * last_sync_status = 'auth_failed' means "this member's stored England Golf
 * credential is bad". A missing or expired EG_PREAUTH_TOKEN 401s every
 * connection at once, and writing that onto each row marked healthy members as
 * broken and buried the one real signal. So the sweep checks the token FIRST
 * and, when it is unusable, aborts before touching any connection — no claim,
 * no status, no consecutive_failures — and records the run as token_unavailable
 * in app_config (key eg_sync_last_run), which get_eg_sync_health reads.
 *
 * "Usable" = present, and if it is a JWT carrying `exp`, not expired (with a
 * two-minute margin so a token does not die mid-sweep). The England Golf
 * pre-auth token is always a JWT with `exp` (10h life = exp - iat), so the
 * expiry check is the real gate. The "not a JWT / no exp → usable" branch is a
 * safety fallback only; nothing relies on it.
 */
const RUN_RECORD_KEY = "eg_sync_last_run";
async function recordRun(admin: SupabaseClient, record: Record<string, unknown>): Promise<void> {
  try {
    const { error } = await admin
      .from("app_config")
      .upsert({ key: RUN_RECORD_KEY, value: JSON.stringify(record), updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) console.error("[sync-due] run record write failed:", error);
  } catch (err) {
    console.error("[sync-due] run record write threw:", err);
  }
}


// Configuration
const BATCH_SIZE = 25;                    // max connections per cron run

function adminClient(): SupabaseClient {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

// =============================================================================
// HTTP handler
// =============================================================================
//
// STRUCTURAL RULES — do not weaken any of these. Between 18 and 20 Aug 2026 a
// single hung EG call on the oldest connection consumed the entire invocation:
// the worker was killed by the platform before it logged or wrote anything, and
// because the queue was ordered by last_synced_at the same row led the queue on
// every subsequent run. Eighteen of nineteen connections froze for two days
// while every row still read last_sync_status = 'ok'.
//
// 1. Bounded EG calls (20s, enforced in _shared/eg-api.ts).
// 2. Per-connection try/catch — one failure never ends the sweep.
// 3. Claim (last_attempted_at) written BEFORE the attempt, not after success.
// 4. Queue ordered by last_attempted_at — a failing row goes to the back.
// 5. Overall budget — exit cleanly with a summary before the platform kill.
// 6. Honest status on every attempt, including 'failed' and 'timeout'.
// 7. Summary logged as the FIRST and LAST statement of every invocation.

const OVERALL_BUDGET_MS = 90_000;  // platform limit ~150s; leave 60s headroom
const POISON_THRESHOLD = 5;        // consecutive_failures at or above this is skipped

Deno.serve(async (req) => {
  const startedAt = Date.now();
  const runId = crypto.randomUUID().slice(0, 8);
  console.log(`[sync-due ${runId}] START at ${new Date(startedAt).toISOString()}`);

  const summary = {
    runId,
    attempted: 0,
    succeeded: 0,
    partial: 0,
    failed: 0,
    timedOut: 0,
    skippedPoisoned: 0,
    skippedBudget: 0,
    skippedPreauthExpired: 0,
    durationMs: 0,
    budgetReached: false,
  };
  const logSummary = (extra?: string) => {
    summary.durationMs = Date.now() - startedAt;
    console.log(`[sync-due ${runId}] END ${JSON.stringify(summary)}${extra ? ` ${extra}` : ""}`);
  };

  try {
    // Auth: require CRON_SECRET in either header or query param
    const cronSecret = Deno.env.get("CRON_SECRET");
    if (!cronSecret) {
      logSummary("abort=CRON_SECRET_missing");
      return Response.json({ ok: false, error: "CRON_SECRET not configured" }, { status: 500 });
    }
    const url = new URL(req.url);
    const provided = req.headers.get("x-cron-secret") ?? url.searchParams.get("secret");
    if (provided !== cronSecret) {
      logSummary("abort=unauthorized");
      return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const force = url.searchParams.get("force") === "true";
    const drain = url.searchParams.get("drain") === "true";
    const includePoisoned = url.searchParams.get("includePoisoned") === "true";
    const admin = adminClient();

    // Passwords a member asked us to destroy that the vault would not delete.
    // Before the token gate, and never able to stop the run.
    await retryPendingPasswordDeletions(admin);
    // Consent records are purged six years after their connection ended.
    await purgeExpiredConsents(admin, new Date());

    // TOKEN GATE — before any connection is read, claimed or written.
    const tokenProblem = preAuthTokenProblem();
    if (tokenProblem) {
      console.warn(`[sync-due ${runId}] ABORT token_unavailable reason=${tokenProblem.reason}${tokenProblem.expiredAt ? ` expired_at=${tokenProblem.expiredAt}` : ""}`);
      await recordRun(admin, {
        run_id: runId,
        at: new Date().toISOString(),
        outcome: "token_unavailable",
        reason: tokenProblem.reason,
        token_expired_at: tokenProblem.expiredAt ?? null,
      });
      logSummary("abort=token_unavailable");
      return Response.json({ ok: false, runId, error: "token_unavailable", reason: tokenProblem.reason, expiredAt: tokenProblem.expiredAt ?? null }, { status: 503 });
    }

    // Find due connections.
    //
    // Gate retries by consecutive_failures and next_sync_after only — DO NOT
    // exclude auth_failed connections. The most common cause of auth_failed is
    // our shared EG_PREAUTH_TOKEN expiring, which simultaneously 401s every
    // connection; excluding them by status would prevent auto-recovery on the
    // next cron after the token is refreshed.
    //
    // ORDER BY last_attempted_at, NOT last_synced_at: a row that cannot be
    // synced must move to the back of the queue rather than blocking it.
    // Due WINDOW, not an exact comparison. next_sync_after is stamped at the
    // moment each connection is processed, so values stagger by the sweep's
    // duration past the cron tick; a bare `<= now()` then skips the whole
    // cycle and the cadence silently degrades to 12h. The 5-minute horizon
    // removes the boundary regardless of sweep duration or member count.
    const nowIso = new Date(Date.now() + 5 * 60_000).toISOString();
    let query = admin
      .from("whs_connections")
      .select("id, user_id, passport_id, membership_number, vault_secret_id, consecutive_failures, initial_sync_complete")
      .is("deleted_at", null)
      .lt("consecutive_failures", MAX_CONSECUTIVE_FAILURES)
      // Parked connections wait for the member (_shared/whsSyncParking.ts).
      .or("last_sync_status.is.null,last_sync_status.neq.parked")
      .order("last_attempted_at", { ascending: true, nullsFirst: true })
      .order("last_synced_at", { ascending: true, nullsFirst: true })
      .limit(BATCH_SIZE);

    if (!force) {
      query = query.or(`next_sync_after.is.null,next_sync_after.lte.${nowIso}`);
    }
    if (!includePoisoned) {
      query = query.lt("consecutive_failures", POISON_THRESHOLD);
    }

    const { data: connections, error: fetchErr } = await query;
    if (fetchErr) {
      console.error(`[sync-due ${runId}] fetch due failed:`, fetchErr);
      logSummary("abort=fetch_failed");
      return Response.json({ ok: false, error: fetchErr.message }, { status: 500 });
    }

    // Poisoned rows are surfaced for admin rather than silently omitted.
    let poisoned: string[] = [];
    if (!includePoisoned) {
      const { data: poisonRows } = await admin
        .from("whs_connections")
        .select("id")
        .is("deleted_at", null)
        .gte("consecutive_failures", POISON_THRESHOLD)
        .lt("consecutive_failures", MAX_CONSECUTIVE_FAILURES);
      poisoned = (poisonRows ?? []).map((r: any) => r.id as string);
      summary.skippedPoisoned = poisoned.length;
    }

    const queue = (connections ?? []) as ConnectionRow[];
    console.log(`[sync-due ${runId}] queue=${queue.length} poisoned=${summary.skippedPoisoned} force=${force} drain=${drain}`);

    // Process sequentially to avoid hammering EG with parallel auth calls.
    const results: SyncResult[] = [];
    let preauthLapsed = false;
    for (const conn of queue) {
      // SHORT-CIRCUIT: once the pre-auth token is seen lapsed, every remaining
      // connection would fail identically. Skip them without calling egAuth
      // and without claiming or writing the row.
      if (preauthLapsed) {
        summary.skippedPreauthExpired++;
        continue;
      }
      const elapsed = Date.now() - startedAt;
      if (elapsed > OVERALL_BUDGET_MS) {
        summary.budgetReached = true;
        summary.skippedBudget = queue.length - results.length;
        console.warn(`[sync-due ${runId}] budget reached at ${elapsed}ms — ${summary.skippedBudget} connection(s) deferred to the next run`);
        break;
      }

      // Pre-auth check BEFORE the claim, so a lapsed token leaves even
      // last_attempted_at untouched on this row.
      try {
        getPreAuthToken();
      } catch (err) {
        if (err instanceof EgApiError && err.kind === "preauth_expired") {
          preauthLapsed = true;
          summary.skippedPreauthExpired++;
          continue;
        }
      }

      // CLAIM FIRST. If this invocation dies mid-connection, the row still
      // moves to the back of the queue on the next run.
      try {
        await admin
          .from("whs_connections")
          .update({ last_attempted_at: new Date().toISOString() })
          .eq("id", conn.id);
      } catch (err) {
        console.error(`[sync-due ${runId}] claim write failed for ${conn.id}:`, err);
      }

      summary.attempted++;

      // PER-CONNECTION ISOLATION. Nothing in here may end the sweep.
      try {
        const r = await syncOneConnection(admin, conn, drain);
        results.push(r);
        if (r.status === "preauth_expired") {
          preauthLapsed = true;
          summary.skippedPreauthExpired++;
          summary.attempted--;
          continue;
        }
        if (r.ok && r.status === "partial") summary.partial++;
        else if (r.ok) summary.succeeded++;
        else summary.failed++;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const timedOut = /timed out|AbortError/i.test(message);
        if (timedOut) summary.timedOut++; else summary.failed++;
        console.error(`[sync-due ${runId}] unhandled failure for ${conn.id} (${timedOut ? "timeout" : "failed"}):`, message);

        // HONEST STATUS. A stale 'ok' on an untouched row is what hid the
        // 18–20 Aug outage for two days.
        try {
          const failures = conn.consecutive_failures + 1;
          await admin
            .from("whs_connections")
            .update({
              last_sync_status: timedOut ? "timeout" : "failed",
              last_sync_error: message.slice(0, 500),
              consecutive_failures: failures,
              next_sync_after: computeNextSyncAfter("unknown_error", failures),
            })
            .eq("id", conn.id);
        } catch (writeErr) {
          console.error(`[sync-due ${runId}] status write failed for ${conn.id}:`, writeErr);
        }

        results.push({
          connectionId: conn.id,
          ok: false,
          status: timedOut ? "timeout" : "failed",
          error: message,
        });
      }
    }

    if (summary.skippedPreauthExpired > 0) {
      console.error(`[sync-due ${runId}] PREAUTH LAPSED DURING SWEEP — EG_PREAUTH_TOKEN expired after the opening guard passed; ${summary.skippedPreauthExpired} connection(s) skipped untouched.`);
    }
    logSummary();
    await recordRun(admin, {
      run_id: runId,
      at: new Date().toISOString(),
      // A mid-sweep lapse records the same outcome the opening guard writes,
      // keeping what did complete alongside it.
      ...(summary.skippedPreauthExpired > 0
        ? { outcome: "token_unavailable", reason: "expired", skipped_preauth_expired: summary.skippedPreauthExpired }
        : { outcome: "ran" }),
      attempted: summary.attempted,
      succeeded: summary.succeeded,
      partial: summary.partial,
      failed: summary.failed + summary.timedOut,
    });
    return Response.json({
      ok: true,
      processed: results.length,
      succeeded: summary.succeeded,
      partial: summary.partial,
      failed: summary.failed + summary.timedOut,
      timedOut: summary.timedOut,
      skippedPoisoned: summary.skippedPoisoned,
      poisonedIds: poisoned,
      skippedBudget: summary.skippedBudget,
      budgetReached: summary.budgetReached,
      durationMs: summary.durationMs,
      runId,
      results,
    });
  } catch (err) {
    // A throw on the startup path is what would otherwise produce a silent run.
    const message = err instanceof Error ? `${err.message}\n${err.stack ?? ""}` : String(err);
    console.error(`[sync-due ${runId}] FATAL:`, message);
    logSummary("abort=fatal");
    return Response.json({ ok: false, runId, error: message }, { status: 500 });
  }
});

