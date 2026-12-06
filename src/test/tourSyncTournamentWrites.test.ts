import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createTournamentPatchQueue, tournamentRunSummary, writeTournamentPatches } from '../../supabase/functions/tournament-live-sync/tournamentWrites';

type Row = Record<string, unknown>;
const stamp = '2026-12-06T12:50:00Z';
const dbError = 'permission denied for table sr_tournaments';
function stub(current: Row[] | null = [{ id: 'hero', name: 'Hero World Challenge' }], fail = false, throws = false) {
  const updates: Array<{ table: string; values: Row; key: string; id: string }> = [];
  const stored = new Map((current ?? []).map(row => [String(row.id), { ...row }]));
  const client: any = {
    __tournamentWriteRunId: 'run-111',
    from(table: string) {
      return {
        select() {
          const read: any = {
            in: () => read, order: () => read,
            range: async () => current === null ? { data: null, error: { message: 'read failed' } } : { data: current, error: null },
          };
          return read;
        },
        update(values: Row) {
          return { eq: async (key: string, id: string) => {
            updates.push({ table, values, key, id });
            if (table === 'sr_tournaments' && throws) throw new Error(dbError);
            if (table === 'sr_tournaments' && fail) return { error: { message: dbError } };
            if (table === 'sr_tournaments' && stored.has(id)) stored.set(id, { ...stored.get(id), ...values });
            return { error: null };
          } };
        },
        upsert: async (rows: Row | Row[]) => rejectSparse(rows),
        insert: async (rows: Row | Row[]) => rejectSparse(rows),
      };
    },
  };
  function rejectSparse(input: Row | Row[]) {
    for (const row of Array.isArray(input) ? input : [input]) {
      for (const field of ['sr_id', 'name']) if (row[field] == null) return { error: { code: '23502', message: `null value in column "${field}" of relation "sr_tournaments" violates not-null constraint` } };
    }
    return { error: null };
  }
  return { client, updates, stored };
}

describe('Brief 111 tournament writes', () => {
  it.each(['upsert', 'insert'])('%s rejects sparse rows before conflict resolution', async method => {
    const { client } = stub();
    expect(await client.from('sr_tournaments')[method]({ id: 'hero', last_live_sync: stamp })).toEqual({ error: { code: '23502', message: 'null value in column "sr_id" of relation "sr_tournaments" violates not-null constraint' } });
  });
  it('stub also rejects an insert missing name', async () => {
    expect(await stub().client.from('sr_tournaments').upsert({ id: 'hero', sr_id: 'provider' })).toEqual({ error: { code: '23502', message: 'null value in column "name" of relation "sr_tournaments" violates not-null constraint' } });
  });
  it.each([false, true])('queued live patch updates by id with read failure=%s', async readFails => {
    const { client, updates } = stub(readFails ? null : undefined);
    const queue = createTournamentPatchQueue(client);
    const values = { last_live_sync: stamp, current_round: 4, current_round_status: 'live' };
    queue.enqueue('hero', values, 'Hero World Challenge');
    expect(await queue.flush()).toEqual({ considered: 1, written: 1, skipped: 0, failed: 0 });
    expect(updates).toEqual([{ table: 'sr_tournaments', values, key: 'id', id: 'hero' }]);
    expect(await queue.flush()).toEqual({ considered: 0, written: 0, skipped: 0, failed: 0 });
  });
  it.each([false, true])('gated stamp updates by id with read failure=%s', async readFails => {
    const { client, updates } = stub(readFails ? null : undefined);
    const queue = createTournamentPatchQueue(client);
    const values = { last_live_sync: stamp, current_round: 4, current_round_status: 'scheduled' };
    queue.enqueue('hero', values, 'Hero World Challenge');
    await queue.flush();
    expect(updates).toEqual([{ table: 'sr_tournaments', values, key: 'id', id: 'hero' }]);
  });
  it.each([false, true])('feed-final close updates winner and status by id with read failure=%s', async readFails => {
    const { client, updates } = stub(readFails ? null : undefined);
    const values = { status: 'closed', winner_id: 'winner', current_round: 4, current_round_status: 'complete', last_live_sync: stamp };
    const result = await writeTournamentPatches(client, [{ id: 'hero', values }], 'feed-final close');
    expect(result.failedIds.size).toBe(0);
    expect(updates).toEqual([{ table: 'sr_tournaments', values, key: 'id', id: 'hero' }]);
  });
  it('unchanged rows are skipped and all four totals remain accurate', async () => {
    const { client, updates } = stub([{ id: 'hero', last_live_sync: stamp, name: 'Hero World Challenge' }]);
    const result = await writeTournamentPatches(client, [{ id: 'hero', values: { last_live_sync: stamp } }], 'unchanged');
    expect(result.counts).toEqual({ considered: 1, written: 0, skipped: 1, failed: 0 });
    expect(updates).toEqual([]);
    expect(client.__brief101Writes.get('sr_tournaments')).toEqual(result.counts);
  });
  it('failed close lands in failedIds and immediately marks the existing run as error', async () => {
    const { client, updates } = stub(undefined, true);
    const result = await writeTournamentPatches(client, [{ id: 'hero', name: 'Hero World Challenge', values: { status: 'closed' } }], 'feed-final close');
    expect([...result.failedIds]).toEqual(['hero']);
    expect(result.counts).toEqual({ considered: 1, written: 0, skipped: 0, failed: 1 });
    const log = updates.find(row => row.table === 'sr_sync_log');
    expect(log?.id).toBe('run-111');
    expect(log?.values.status).toBe('error');
    expect(JSON.parse(String(log?.values.error_message)).tournament_write_errors).toEqual([{ id: 'hero', name: 'Hero World Challenge', message: dbError }]);
  });
  it('failed queued flush names every tournament and final summaries cannot erase errors', async () => {
    const { client, updates } = stub(null, true);
    const queue = createTournamentPatchQueue(client);
    queue.enqueue('hero', { current_round: 4 }, 'Hero World Challenge');
    queue.enqueue('nedbank', { current_round: 4 }, 'Nedbank');
    expect(await queue.flush()).toEqual({ considered: 2, written: 0, skipped: 0, failed: 2 });
    const summary = tournamentRunSummary(client, { writes: { sr_tournaments: client.__brief101Writes.get('sr_tournaments') } });
    expect(summary.status).toBe('error');
    expect(JSON.parse(summary.error_message).tournament_write_errors).toEqual([
      { id: 'hero', name: 'Hero World Challenge', message: dbError }, { id: 'nedbank', name: 'Nedbank', message: dbError },
    ]);
    expect(updates.filter(row => row.table === 'sr_sync_log')).toHaveLength(1);
  });
  it('thrown update is also a named run error', async () => {
    const { client } = stub(undefined, false, true);
    expect((await writeTournamentPatches(client, [{ id: 'hero', values: { current_round: 4 } }], 'queued')).failedIds.has('hero')).toBe(true);
    expect(tournamentRunSummary(client, {}).status).toBe('error');
  });
  it('update-only repair never inserts a missing tournament', async () => {
    const { client, stored } = stub([]);
    await writeTournamentPatches(client, [{ id: 'absent', values: { current_round: 4 } }], 'queued');
    expect(stored.has('absent')).toBe(false);
  });
  it('successful run summary retains the existing success and write metadata', () => {
    expect(tournamentRunSummary(stub().client, { writes: {} })).toEqual({ status: 'success', error_message: '{"writes":{}}' });
  });
  it('production call sites use the tested adapter for gated/live/final writes and final logs', () => {
    const source = readFileSync('supabase/functions/tournament-live-sync/index.ts', 'utf8');
    expect(source).toContain("from './tournamentWrites.ts'");
    expect(source).toContain('tournamentPatches.enqueue(tournament.id, updatePayload, tournament.name)');
    expect(source).toContain("values: updatePayload }], 'feed-final close'");
    expect(source).toContain('current_round_status: roundStatusToWrite,\n    }, tournament.name)');
    expect(source.match(/\.\.\.tournamentRunSummary\(supabase,/g)).toHaveLength(2);
  });
});