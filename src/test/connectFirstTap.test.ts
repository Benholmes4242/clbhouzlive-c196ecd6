// Ben, 20 Dec 2026: a connect attempt is recorded from the member's first tap
// on Connect, before the consent write and before any call to England Golf,
// and a consent waiting for a connection is tied to the one that is made.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ATTEMPT_ADOPT_WINDOW_MS,
  STAGE_AWAITING_DETAILS,
  adoptConnectAttempt,
  failConnectAttempt,
  noteAttemptAwaitingDetails,
  startConnectAttempt,
} from '../../supabase/functions/_shared/whsConnectAttempt';
import { findPendingConsent } from '../../supabase/functions/_shared/whsConsent';
import { CONSENT_BASIS_IN_APP, CONSENT_MAX_AGE_MS } from '../../supabase/functions/_shared/whsConsentRules';

type Call = { table: string; op: string; value?: Record<string, unknown>; filters: unknown[][] };

/** A stand-in for the database client: records every write, answers reads from `rows`. */
function fakeDb(opts: { rows?: Record<string, unknown>[]; insertError?: string; updateError?: string } = {}) {
  const calls: Call[] = [];
  const from = (table: string) => {
    const call: Call = { table, op: 'select', filters: [] };
    calls.push(call);
    const answer = () => {
      if (call.op === 'insert') return opts.insertError ? { data: null, error: { message: opts.insertError } } : { data: { id: 'new-row' }, error: null };
      if (call.op === 'update') return opts.updateError ? { data: null, error: { message: opts.updateError } } : { data: [{ id: 'x' }], error: null };
      return { data: opts.rows ?? [], error: null };
    };
    const b: Record<string, unknown> = {};
    const chain = (name: string) => (...args: unknown[]) => { call.filters.push([name, ...args]); return b; };
    for (const m of ['select', 'eq', 'is', 'order', 'limit']) b[m] = chain(m);
    b.insert = (value: Record<string, unknown>) => { call.op = 'insert'; call.value = value; return b; };
    b.update = (value: Record<string, unknown>) => { call.op = 'update'; call.value = value; return b; };
    b.single = async () => answer();
    b.maybeSingle = async () => { const a = answer(); return { data: Array.isArray(a.data) ? (a.data[0] ?? null) : a.data, error: a.error }; };
    b.then = (ok: (v: unknown) => unknown) => Promise.resolve(answer()).then(ok);
    return b;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { db: { from } as any, calls };
}

const ID = '11111111-2222-3333-4444-555555555555';
const NOW = Date.parse('2026-12-20T21:00:00Z');

describe('the attempt row opened on the first tap', () => {
  it('writes a started row for the member with only values the table already holds', async () => {
    const { db, calls } = fakeDb();
    expect(await startConnectAttempt(db, 'member-1')).toBe('new-row');
    expect(calls[0].table).toBe('whs_connect_attempts');
    expect(calls[0].value).toEqual({ user_id: 'member-1', provider: 'england_golf', outcome: 'started' });
  });

  it('returns null rather than throwing when the row cannot be written', async () => {
    const { db } = fakeDb({ insertError: 'refused' });
    expect(await startConnectAttempt(db, 'member-1')).toBeNull();
  });

  it('closes the row as a failure with the step and the reason when the permission step fails', async () => {
    const { db, calls } = fakeDb();
    await failConnectAttempt(db, ID, 'internal_error', 'consent write failed: null value in column', NOW);
    const v = calls[0].value!;
    expect(v.outcome).toBe('failure');
    expect(v.error_code).toBe('internal_error');
    expect(v.failure_reason).toBe('permission step: consent write failed: null value in column');
    expect(typeof v.finished_at).toBe('string');
    expect(calls[0].filters).toContainEqual(['eq', 'id', ID]);
  });

  it('leaves the row open and says where the member is once permission is recorded', async () => {
    const { db, calls } = fakeDb();
    await noteAttemptAwaitingDetails(db, ID);
    expect(calls[0].value).toEqual({ failure_reason: STAGE_AWAITING_DETAILS });
  });

  it('does nothing, and never throws, without a row or when a write is refused', async () => {
    const none = fakeDb();
    await failConnectAttempt(none.db, null, 'internal_error', 'x', NOW);
    await noteAttemptAwaitingDetails(none.db, null);
    expect(none.calls).toHaveLength(0);
    const refused = fakeDb({ updateError: 'refused' });
    await expect(failConnectAttempt(refused.db, ID, 'internal_error', 'x', NOW)).resolves.toBeUndefined();
    await expect(noteAttemptAwaitingDetails(refused.db, ID)).resolves.toBeUndefined();
  });
});

describe('carrying the row on into the connect step', () => {
  const open = { id: ID, user_id: 'member-1', outcome: 'started', finished_at: null, created_at: new Date(NOW - 60_000).toISOString() };

  it("carries on the member's own open, recent row", async () => {
    expect(await adoptConnectAttempt(fakeDb({ rows: [open] }).db, 'member-1', ID, NOW)).toBe(ID);
  });

  it.each([
    ['another member', { ...open, user_id: 'member-2' }],
    ['already finished', { ...open, outcome: 'failure', finished_at: new Date(NOW).toISOString() }],
    ['older than the window', { ...open, created_at: new Date(NOW - ATTEMPT_ADOPT_WINDOW_MS - 1).toISOString() }],
  ])('writes a fresh row instead when the sent row is %s', async (_n, row) => {
    expect(await adoptConnectAttempt(fakeDb({ rows: [row] }).db, 'member-1', ID, NOW)).toBeNull();
  });

  it('never reads the table for a missing or unreadable id', async () => {
    const { db, calls } = fakeDb({ rows: [open] });
    expect(await adoptConnectAttempt(db, 'member-1', null, NOW)).toBeNull();
    expect(await adoptConnectAttempt(db, 'member-1', 'not-an-id', NOW)).toBeNull();
    expect(calls).toHaveLength(0);
  });
});

describe('a consent waiting for a connection', () => {
  const row = { id: 'c-1', user_id: 'member-1', basis: CONSENT_BASIS_IN_APP, connection_id: null, connection_ended_at: null, consented_at: new Date(NOW - 60_000).toISOString() };

  it("finds the member's own unlinked in-app consent", async () => {
    const { db, calls } = fakeDb({ rows: [row] });
    expect(await findPendingConsent(db, 'member-1', NOW)).toBe('c-1');
    expect(calls[0].filters).toContainEqual(['eq', 'user_id', 'member-1']);
    expect(calls[0].filters).toContainEqual(['eq', 'basis', CONSENT_BASIS_IN_APP]);
    expect(calls[0].filters).toContainEqual(['is', 'connection_id', null]);
  });

  it('finds nothing when there is none or it is too old to start a connection', async () => {
    expect(await findPendingConsent(fakeDb().db, 'member-1', NOW)).toBeNull();
    const old = { ...row, consented_at: new Date(NOW - CONSENT_MAX_AGE_MS - 1).toISOString() };
    expect(await findPendingConsent(fakeDb({ rows: [old] }).db, 'member-1', NOW)).toBeNull();
  });
});

describe('where the two functions use them', () => {
  const record = readFileSync('supabase/functions/whs-record-consent/index.ts', 'utf8');
  const connect = readFileSync('supabase/functions/connect-whs/index.ts', 'utf8');
  const api = readFileSync('src/lib/whs/api.ts', 'utf8');

  it('opens the row after the sign-in check and before the consent write', () => {
    const start = record.indexOf('startConnectAttempt(admin, user.id)');
    expect(start).toBeGreaterThan(record.indexOf('caller.auth.getUser('));
    expect(start).toBeLessThan(record.indexOf('Body.safeParse('));
    expect(start).toBeLessThan(record.indexOf('writeConsentRecord('));
  });

  it('closes the row on every failing exit of the permission step', () => {
    expect(record.match(/failConnectAttempt\(/g)).toHaveLength(5);
    expect(record).toContain('noteAttemptAwaitingDetails(admin, attemptId)');
  });

  it('the connect step carries the row on before writing one of its own', () => {
    expect(connect).toContain('adoptedAttemptId ?? await recordAttempt(admin, user.id)');
    expect(connect.indexOf('adoptConnectAttempt(')).toBeLessThan(connect.indexOf('// 2. Parse request body'));
  });

  it('a new connection with no named consent looks for one that is waiting, and links it', () => {
    const find = connect.indexOf('findPendingConsent(admin, user.id');
    expect(find).toBeGreaterThan(-1);
    expect(find).toBeLessThan(connect.indexOf('linkConsentRecord(admin, consentId, user.id, connection.id)'));
  });

  it('the app sends the attempt id back with the details', () => {
    expect(api).toContain('attempt_id: consent.attempt_id');
    expect(api).toContain("typeof body.attempt_id === 'string'");
  });
});
