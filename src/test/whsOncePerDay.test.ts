/**
 * One fetch per member per day, plus the release fix (Ben, 23 Dec 2026).
 * Pure rules are exercised directly; the functions are checked by their source
 * because they need Deno and a database to run.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  catchUpClaimCount, dueForLaterRetry, pacedClaimCount, pendingIndexSuperseded, spacingElapsed,
  LATER_RETRY_HOURS, REPAIR_MARK, SUPERSEDED_MARK, TOKEN_MARK, TOKEN_PAUSE_MINUTES,
} from '../../supabase/functions/_shared/whsQueueRules';
import { OPEN_REFRESH_AFTER_MS, OPEN_TRIGGER, openRefreshDecision } from '../../supabase/functions/_shared/whsOpenRefresh';

const fn = (rel: string) => readFileSync(`supabase/functions/${rel}`, 'utf8');
const START = '2026-12-23T20:00:00.000Z';
const at = (min: number) => new Date(Date.parse(START) + min * 60_000);
const iso = (min: number) => at(min).toISOString();

describe('release: whatever is completed and unreleased, with no stale index', () => {
  it('a held index is kept when nothing has synced since the row completed', () => {
    expect(pendingIndexSuperseded(iso(130), iso(129.9))).toBe(false);
    expect(pendingIndexSuperseded(iso(130), null)).toBe(false);
  });
  it('a held index is dropped when the connection synced again afterwards', () => {
    expect(pendingIndexSuperseded(iso(130), iso(400))).toBe(true);
  });
  it('an unreadable time never drops an index', () => {
    expect(pendingIndexSuperseded(null, iso(400))).toBe(false);
    expect(pendingIndexSuperseded('nonsense', iso(400))).toBe(false);
  });
  it('the release job reads each connection once per batch and clears only the stale index', () => {
    const src = fn('whs-release/index.ts');
    expect(src).toContain('pendingIndexSuperseded(row.completed_at, lastSynced.get(row.connection_id) ?? null)');
    expect(src).toContain('row.handicap_index_pending = null;');
    // The claim's signature is unchanged, so the date is still sent.
    expect(src).toContain('p_claim_token: claimToken, p_limit: BATCH, p_run_date: runDate,');
  });
});

describe('catch-up after the drain window keeps the normal spacing', () => {
  const base = { total: 85, earliestEnqueuedAt: START, drainWindowMinutes: 236 };
  it('inside the window the paced count is passed through untouched', () => {
    for (const [min, done] of [[2, 0], [120, 10], [236, 60]] as const) {
      const paced = pacedClaimCount({ ...base, done, now: at(min), claimBatch: 40 });
      expect(catchUpClaimCount({ ...base, paced, now: at(min), lastClaimedAt: iso(min - 0.1) })).toBe(paced);
    }
  });
  it('after the window a backlog is taken one spacing at a time, never as a burst', () => {
    const paced = pacedClaimCount({ ...base, done: 0, now: at(600), claimBatch: 40 });
    expect(paced).toBe(40);
    expect(catchUpClaimCount({ ...base, paced, now: at(600), lastClaimedAt: null })).toBe(1);
    // 85 members across 236 minutes is 2.78 minutes each: nothing two minutes later.
    expect(catchUpClaimCount({ ...base, paced, now: at(602), lastClaimedAt: iso(600) })).toBe(0);
    expect(catchUpClaimCount({ ...base, paced, now: at(604), lastClaimedAt: iso(600) })).toBe(1);
  });
  it('with enough members for more than one per tick, a tick holds what the spacing allows', () => {
    const big = { total: 472, earliestEnqueuedAt: START, drainWindowMinutes: 236 }; // 0.5 minutes each
    expect(catchUpClaimCount({ ...big, paced: 40, now: at(600), lastClaimedAt: iso(598) })).toBe(4);
  });
  it('nothing to claim stays nothing', () => {
    expect(catchUpClaimCount({ ...base, paced: 0, now: at(600), lastClaimedAt: null })).toBe(0);
  });
  it('spacingElapsed is the same spacing', () => {
    expect(spacingElapsed(85, 236, iso(600), at(602))).toBe(false);
    expect(spacingElapsed(85, 236, iso(600), at(603))).toBe(true);
    expect(spacingElapsed(85, 236, null, at(603))).toBe(true);
  });
});

describe('a genuinely failed row gets one further try later the same day', () => {
  const failed = (last_error: string, min = 30) => ({ failed_at: iso(min), last_error });
  it('not before the wait has passed', () => {
    expect(dueForLaterRetry(failed('transient_error: 503'), at(30 + LATER_RETRY_HOURS * 60 - 1))).toBe(false);
    expect(dueForLaterRetry(failed('transient_error: 503'), at(30 + LATER_RETRY_HOURS * 60))).toBe(true);
  });
  it('never for refused details, a second time, a closed row or a row that did not fail', () => {
    const later = at(30 + LATER_RETRY_HOURS * 60 + 5);
    expect(dueForLaterRetry(failed('auth_failed: 401'), later)).toBe(false);
    expect(dueForLaterRetry(failed(`${REPAIR_MARK} timeout: timed out`), later)).toBe(false);
    expect(dueForLaterRetry(failed(`${SUPERSEDED_MARK} timeout: timed out`), later)).toBe(false);
    expect(dueForLaterRetry({ failed_at: null, last_error: 'timeout' }, later)).toBe(false);
  });
  it('the worker reopens one row, only when the run has no open rows, with exactly one attempt left', () => {
    const src = fn('whs-sync-worker/index.ts');
    expect(src).toContain('if (!pace.run || !(pace.total > 0) || pace.done < pace.total) return false;');
    expect(src).toContain('if (!spacingElapsed(pace.total, drainWindowMinutes, pace.lastClaimedAt, now)) return false;');
    expect(src).toContain('attempts: Math.max(0, maxAttempts - 1)');
    expect(src).toContain('.find((r) => dueForLaterRetry(r, now))');
  });
});

describe('our own failures cost the member nothing', () => {
  const src = fn('whs-sync-worker/index.ts');
  it('a row stopped by the time budget or a refused token is handed back, not left to run out', () => {
    expect(src).toContain('if (Date.now() - startedAt > OVERALL_BUDGET_MS || tokenRefused) { await handBack(row); return; }');
    expect(src).toContain('await handBack(row, `${TOKEN_MARK} ${r.error ?? "pre-auth token refused"}`);');
    // The attempt is returned from the stored count and the row stays claimed.
    const handBack = src.slice(src.indexOf('const handBack = async'), src.indexOf('const fail = async'));
    expect(handBack).toContain('.select("attempts").eq("id", row.id).eq("claim_token", claimToken)');
    expect(handBack).toMatch(/attempts: Math\.max\(0, .*attempts \?\? 0\) - 1\)/);
    expect(handBack).not.toMatch(/claimed_at|claim_token: null|failed_at/);
  });
  it('a refused token pauses claiming, so handing back cannot loop', () => {
    expect(TOKEN_PAUSE_MINUTES).toBe(30);
    expect(src).toContain('if (pace.run && await tokenRecentlyRefused(admin, pace.run)) {');
    expect(src.indexOf('tokenRecentlyRefused(admin, pace.run)')).toBeLessThan(src.indexOf('admin.rpc("claim_whs_sync_batch"'));
    expect(src).toContain('.like("last_error", `${TOKEN_MARK}%`).gte("claimed_at", since)');
    expect(TOKEN_MARK).toBe('[token]');
  });
  it('the in-window pacing call is the one that was there', () => {
    expect(src).toContain('drainWindowMinutes: cfg.drain_window_minutes, claimBatch: cfg.claim_batch');
    expect(src).toContain('p_limit: toClaim,');
  });
});

describe('enqueue: one run a day, nobody fetched twice', () => {
  const src = fn('whs-sync-enqueue/index.ts');
  it('rows an earlier run left open are closed before this run is enqueued', () => {
    const close = src.indexOf('.or(`run_date.neq.${runDate},run_hour.neq.${runHour}`)');
    expect(close).toBeGreaterThan(-1);
    expect(close).toBeLessThan(src.indexOf('.upsert('));
    expect(src).toContain('failed_at: nowIso, last_error: `${SUPERSEDED_MARK} ');
  });
  it('the selection and the per-run key are unchanged', () => {
    expect(src).toContain('.is("deleted_at", null)');
    expect(src).toContain('.or(`next_sync_after.is.null,next_sync_after.lte.${nowIso}`)');
    expect(src).toContain('onConflict: "connection_id,run_date,run_hour"');
  });
});

describe('refresh on opening the handicap screen', () => {
  const NOW = Date.parse('2026-12-23T12:00:00.000Z');
  const ago = (ms: number) => new Date(NOW - ms).toISOString();
  const conn = (over: Partial<{ last_sync_status: string | null; last_synced_at: string | null; last_attempted_at: string | null }> = {}) =>
    ({ last_sync_status: 'ok', last_synced_at: ago(2 * OPEN_REFRESH_AFTER_MS), last_attempted_at: ago(2 * OPEN_REFRESH_AFTER_MS), ...over });

  it('goes when the last successful sync is more than an hour old', () => {
    expect(openRefreshDecision(conn(), NOW)).toBe('go');
    expect(openRefreshDecision(conn({ last_synced_at: null, last_attempted_at: null }), NOW)).toBe('go');
  });
  it('does nothing within the hour', () => {
    expect(openRefreshDecision(conn({ last_synced_at: ago(OPEN_REFRESH_AFTER_MS - 1000) }), NOW)).toBe('fresh');
    expect(openRefreshDecision(conn({ last_attempted_at: ago(60_000) }), NOW)).toBe('cooldown');
  });
  it('never for a parked connection or refused details', () => {
    expect(openRefreshDecision(conn({ last_sync_status: 'parked' }), NOW)).toBe('parked');
    expect(openRefreshDecision(conn({ last_sync_status: 'auth_failed' }), NOW)).toBe('reconnect');
  });

  const src = fn('sync-whs-one/index.ts');
  it('the function enforces the hour itself, with one winner', () => {
    expect(OPEN_TRIGGER).toBe('open');
    expect(src).toContain('const onOpen = req.headers.get("x-whs-trigger") === OPEN_TRIGGER;');
    expect(src).toContain('if (decision !== "go") return reply({ ok: true, skipped: decision });');
    expect(src).toContain('.or(`last_attempted_at.is.null,last_attempted_at.lt.${cutoff}`)');
    expect(src).toContain('if (!count) return reply({ ok: true, skipped: "cooldown" });');
    expect(src.indexOf('skipped: "cooldown"')).toBeLessThan(src.indexOf('decryptVaultSecret(admin, conn.vault_secret_id)'));
  });
  it('a deleted connection is never the one read, and a parked one makes no request', () => {
    expect(src).toMatch(/\.eq\("user_id", user\.id\)\s*\.eq\("provider", "england_golf"\)\s*\.is\("deleted_at", null\)\s*\.maybeSingle\(\)/);
    const parked = src.indexOf('if (isParked(conn.last_sync_status))');
    expect(parked).toBeGreaterThan(-1);
    expect(parked).toBeLessThan(src.indexOf('await egAuth('));
    expect(parked).toBeLessThan(src.indexOf('if (onOpen)'));
  });
  it('the browser can reach it: preflight is answered and every reply carries the headers', () => {
    expect(src).toContain('if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });');
    expect(src).toContain('x-whs-trigger');
    const handler = src.slice(src.indexOf('Deno.serve('));
    expect(handler).not.toContain('Response.json(');
  });
  it('only your own screen asks, and it shows nothing', () => {
    const tab = readFileSync('src/components/profile/handicap/whs/WhsHandicapTab.tsx', 'utf8');
    expect(tab).toContain('useRefreshOnOpen(userId, connection, !!sessionUser?.id && userId === sessionUser.id);');
    const hook = readFileSync('src/lib/whs/useRefreshOnOpen.ts', 'utf8');
    expect(hook).toContain("if (!isOwn || !userId || !connectionId) return;");
    expect(hook).toContain("callSyncWhsOne({ onOpen: true })");
    expect(hook).not.toMatch(/toast|setState|useState/);
  });
});

describe('cadence wording', () => {
  it('the manage screen, the disconnect sheet and the consent screen say once a day', () => {
    const manage = readFileSync('src/components/profile/handicap/whs/connect/ManageScreen.tsx', 'utf8');
    expect(manage.match(/We check England Golf once a day\./g)).toHaveLength(3);
    expect(readFileSync('src/components/settings/sheets/DisconnectConfirmSheet.tsx', 'utf8')).toContain('While connected, we check England Golf once a day.');
    expect(readFileSync('src/components/profile/handicap/whs/connect/consentCopy.ts', 'utf8')).toContain("{ label: 'How often', value: 'Once a day', sub: 'Whether or not the app is open.' }");
  });
  it('no screen still states the old cadence', () => {
    for (const f of ['src/components/profile/handicap/whs/connect/ManageScreen.tsx', 'src/components/settings/sheets/DisconnectConfirmSheet.tsx', 'src/components/profile/handicap/whs/connect/consentCopy.ts']) {
      expect(readFileSync(f, 'utf8')).not.toMatch(/every 6 hours|four times a day/i);
    }
  });
});
