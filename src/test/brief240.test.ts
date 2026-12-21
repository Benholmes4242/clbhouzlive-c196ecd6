/** Brief 240: the player profile id check, the revoke note cap and the claim refusal toast. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { unknownPlayer, PLAYER_CHECKED_ACTIONS, PLAYER_ID_MAX_CHARS } from '../../supabase/functions/_shared/knownPlayer';
import { unknownTournament } from '../../supabase/functions/_shared/knownTournament';
import { decisionTextTooLong, DECISION_TEXT_MAX_CHARS } from '../../supabase/functions/_shared/decisionNote';
import { serverErrorText } from '@/features/admin/hooks/useVerifications';

const fn = (name: string) => readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');

/** A stand-in for the database client that records each step of one read. */
function fakeDb(result: { data: unknown; error: unknown }) {
  const calls: Array<[string, ...unknown[]]> = [];
  const chain: any = {};
  for (const m of ['from', 'select', 'eq']) {
    chain[m] = (...args: unknown[]) => { calls.push([m, ...args]); return chain; };
  }
  chain.maybeSingle = async () => { calls.push(['maybeSingle']); return result; };
  return { db: chain, calls };
}

describe('Brief 240 item 1: Sportradar player profile id', () => {
  const src = fn('sportradar-sync');
  it('an id that is not in sr_players is refused', async () => {
    const { db, calls } = fakeDb({ data: null, error: null });
    expect(await unknownPlayer(db, 'player_profile', 'sr:player:999')).toBe(true);
    expect(calls).toEqual([['from', 'sr_players'], ['select', 'id'], ['eq', 'sr_id', 'sr:player:999'], ['maybeSingle']]);
  });
  it('a known id passes', async () => {
    expect(await unknownPlayer(fakeDb({ data: { id: 'row' }, error: null }).db, 'player_profile', 'abc')).toBe(false);
  });
  it('a failed read is refused, even when a row came back', async () => {
    expect(await unknownPlayer(fakeDb({ data: { id: 'row' }, error: { message: 'down' } }).db, 'player_profile', 'abc')).toBe(true);
  });
  it('a missing, empty, blank, non-text or over-long id is refused without a read', async () => {
    const { db, calls } = fakeDb({ data: { id: 'row' }, error: null });
    for (const bad of [undefined, null, '', '   ', 7, { a: 1 }, ['abc'], 'x'.repeat(PLAYER_ID_MAX_CHARS + 1)]) {
      expect(await unknownPlayer(db, 'player_profile', bad)).toBe(true);
    }
    expect(calls).toEqual([]);
    expect(PLAYER_ID_MAX_CHARS).toBe(100);
    expect(await unknownPlayer(db, 'player_profile', 'x'.repeat(100))).toBe(false);
  });
  it('other actions are untouched, and make no read', async () => {
    const { db, calls } = fakeDb({ data: null, error: null });
    for (const action of ['players', 'player_stats', 'leaderboard', 'schedule', 'rankings', undefined, 5]) {
      expect(await unknownPlayer(db, action, 'not-one-of-ours')).toBe(false);
    }
    expect(calls).toEqual([]);
    expect(PLAYER_CHECKED_ACTIONS).toEqual(['player_profile']);
    expect(await unknownTournament(db, 'player_profile', 'not-one-of-ours')).toBe(false);
  });
  it('the function refuses with 400 before the sync log, the action switch and any Sportradar request', () => {
    const check = src.indexOf('if (await unknownPlayer(supabase, action, playerId)) {');
    expect(check).toBeGreaterThan(-1);
    const refusal = src.slice(check, check + 240);
    expect(refusal).toContain("{ error: 'Unknown player' }");
    expect(refusal).toContain('status: 400');
    expect(check).toBeLessThan(src.indexOf(".from('sr_sync_log')"));
    expect(check).toBeLessThan(src.indexOf('switch (action) {'));
    expect(check).toBeLessThan(src.indexOf('await fetch('));
    expect(check).toBeLessThan(src.indexOf('fetchSportradar('));
    // The first write in the handler is the sync log insert; nothing sits between the two checks and it.
    expect(check).toBeLessThan(src.indexOf('.insert('));
    expect(src.slice(src.indexOf('Deno.serve(async'), check)).not.toMatch(/\.(upsert|insert|update|delete)\(/);
  });
});

describe('Brief 240 item 2: business revoke note', () => {
  const src = fn('verify-business-revoke');
  it('a 1,001-character note is refused and 1,000 is accepted, after trimming', () => {
    expect(DECISION_TEXT_MAX_CHARS).toBe(1000);
    expect(decisionTextTooLong('x'.repeat(1001))).toBe(true);
    expect(decisionTextTooLong('x'.repeat(1000))).toBe(false);
    expect(decisionTextTooLong(`  ${'x'.repeat(1000)}   `)).toBe(false);
    expect(decisionTextTooLong(` ${'x'.repeat(1001)} `)).toBe(true);
    for (const none of [undefined, null, '', 12, { a: 1 }]) expect(decisionTextTooLong(none)).toBe(false);
  });
  it('the function refuses with 400 and the stated words before any read, write or email', () => {
    const check = src.indexOf('if (decisionTextTooLong(rawNote)) {');
    expect(check).toBeGreaterThan(-1);
    const refusal = src.slice(check, check + 140);
    expect(refusal).toContain('error: "admin_note must be 1,000 characters or fewer" }, 400)');
    expect(check).toBeLessThan(src.indexOf('.from("business_accounts")'));
    expect(check).toBeLessThan(src.indexOf('.rpc("revoke_business_verification"'));
    expect(check).toBeLessThan(src.indexOf('.invoke("send-business-verification-result-email"'));
    expect(check).toBeLessThan(src.indexOf('queueOwnerPush(business_id'));
  });
  it('only the trimmed note is used afterwards', () => {
    expect(src).toContain('const admin_note = typeof rawNote === "string" && rawNote.trim().length > 0 ? rawNote.trim() : null;');
    expect(src.split('rawNote').length - 1).toBe(5);
    expect(src).toContain('p_note: admin_note ?? null,');
  });
});

describe('Brief 240: a claim refusal reaches the admin toast', () => {
  it("reads the function's own sentence from its reply", () => {
    const words = 'Another admin needs to approve a claim for your own business';
    expect(serverErrorText(JSON.stringify({ ok: false, error: words }))).toBe(words);
    for (const none of ['', 'not json', '{}', '{"error":""}', '{"error":5}', 'null']) expect(serverErrorText(none)).toBeNull();
  });
  it('only the course claim branch asks for it', () => {
    const src = readFileSync('src/features/admin/hooks/useVerifications.ts', 'utf8');
    expect(src.split('classifyEdgeError(error, true)').length - 1).toBe(1);
    const claim = src.indexOf("if (type === 'course_claim') {");
    const at = src.indexOf('classifyEdgeError(error, true)');
    expect(at).toBeGreaterThan(claim);
    expect(at).toBeLessThan(src.indexOf("supabase.functions.invoke('verify-golfer-decision'"));
  });
});
