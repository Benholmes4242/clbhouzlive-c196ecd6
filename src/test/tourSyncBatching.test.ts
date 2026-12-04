import { describe, expect, it } from 'vitest';
import { changedRows, chunkRows, missingPlayerRows, partitionSequentialRows, readAllRows, withMissingPlayers, writeChangedRows, writeSequentialRows } from '../../supabase/functions/_shared/rowDiff';
import { mergeScorecardPayload, scorecardRoundStats } from '../../supabase/functions/sportradar-sync/scorecards';

describe('Tour sync batching pure rules', () => {
  const row = { tournament_id: 'event', player_id: 'player', score: -4, raw_data: { score: -4 } };
  const keys = ['tournament_id', 'player_id'];

  it('skips an unchanged row', () => {
    expect(changedRows([row], [{ ...row }], keys)).toEqual([]);
  });

  it('writes a row when one written column changes', () => {
    expect(changedRows([{ ...row, score: -5 }], [row], keys)).toEqual([{ ...row, score: -5 }]);
  });

  it('ignores raw_data JSON object key order, including nested objects', () => {
    const next = { ...row, raw_data: { score: -4, round: { thru: 2, strokes: 8 } } };
    const prior = { ...row, raw_data: { round: { strokes: 8, thru: 2 }, score: -4 } };
    expect(changedRows([next], [prior], keys)).toEqual([]);
  });

  it('writes changed raw_data and preserves meaningful array ordering', () => {
    const prior = { ...row, raw_data: { rounds: [1, 2] } };
    const next = { ...row, raw_data: { rounds: [2, 1] } };
    expect(changedRows([next], [prior], keys)).toEqual([next]);
  });

  it('compares exactly written columns, not unrelated stored columns', () => {
    expect(changedRows([row], [{ ...row, created_at: 'stored-only' }], keys)).toEqual([]);
    expect(changedRows([{ ...row, money: null }], [{ ...row, money: 2 }], keys)).toHaveLength(1);
  });

  it('keeps new rows in source order and rejects missing conflict identities', () => {
    const second = { ...row, player_id: 'second' };
    expect(changedRows([second, row], [], keys)).toEqual([second, row]);
    expect(() => changedRows([{ ...row, player_id: null }], [], keys)).toThrow('Missing conflict key');
  });

  it('chunks at 500 without dropping or reordering rows', () => {
    const rows = Array.from({ length: 1001 }, (_, index) => index);
    const chunks = chunkRows(rows);
    expect(chunks.map(chunk => chunk.length)).toEqual([500, 500, 1]);
    expect(chunks.flat()).toEqual(rows);
    expect(chunkRows([])).toEqual([]);
  });

  it('creates each missing player once before the dependent rows are written', async () => {
    const players = [{ sr_id: 'known' }, { sr_id: 'new' }, { sr_id: 'new' }];
    const existing = new Map([['known', 'known-id']]);
    const events: string[] = [];
    expect(missingPlayerRows(players, existing)).toEqual([{ sr_id: 'new' }]);
    await withMissingPlayers(players, existing, async rows => {
      expect(rows).toEqual([{ sr_id: 'new' }]);
      events.push('create');
      return [{ sr_id: 'new', id: 'new-id' }];
    }, async ids => {
      events.push('write');
      expect(ids.get('new')).toBe('new-id');
      expect(ids.get('known')).toBe('known-id');
    });
    expect(events).toEqual(['create', 'write']);
    expect(existing.has('new')).toBe(false);
  });

  it('does not create existing players or write after a creation failure', async () => {
    let creates = 0;
    let writes = 0;
    await withMissingPlayers([{ sr_id: 'known' }], new Map([['known', 'id']]), async () => {
      creates++;
      return [];
    }, async () => { writes++; });
    expect(creates).toBe(0);
    expect(writes).toBe(1);
    await expect(withMissingPlayers([{ sr_id: 'new' }], new Map(), async () => {
      throw new Error('creation failed');
    }, async () => { writes++; })).rejects.toThrow('creation failed');
    expect(writes).toBe(1);
  });

  it('skips an unchanged leaderboard row whose would-be thru_updated_at differs', () => {
    const stored = { ...row, thru: 7, thru_updated_at: '2026-12-04T10:00:00.000Z' };
    const next = { ...row, thru: 7, thru_updated_at: '2026-12-04T10:05:00.000Z' };
    expect(changedRows([next], [stored], keys, ['thru_updated_at'])).toEqual([]);
    expect(changedRows([{ ...next, thru: 8 }], [stored], keys, ['thru_updated_at'])).toEqual([{ ...next, thru: 8 }]);
  });

  it('reads complete populations in 1,000-row pages and returns null on a failed page', async () => {
    const ranges: number[][] = [];
    const rows = await readAllRows(async (from, to) => {
      ranges.push([from, to]);
      return { data: Array.from({ length: from === 0 ? 1000 : 3 }, () => ({})), error: null };
    });
    expect(ranges).toEqual([[0, 999], [1000, 1999]]);
    expect(rows).toHaveLength(1003);
    expect(await readAllRows(async () => ({ data: null, error: { message: 'x' } }))).toBeNull();
  });

  it('writes nothing when nothing changed, everything when the read failed, and falls back per row', async () => {
    const calls: number[] = [];
    const upsert = async (chunk: typeof row[]) => {
      calls.push(chunk.length);
      return { error: chunk.length > 1 || chunk[0].player_id === 'bad' ? { message: 'fail' } : null };
    };
    expect(await writeChangedRows({ rows: [row], current: [row], keys, label: 't', upsert })).toEqual({ considered: 1, written: 0, skipped: 1, failed: 0 });
    expect(calls).toEqual([]);
    const bad = { ...row, player_id: 'bad' };
    const counts = await writeChangedRows({ rows: [row, bad], current: null, keys, label: 't', upsert });
    expect(calls).toEqual([2, 1, 1]);
    expect(counts).toEqual({ considered: 2, written: 1, skipped: 0, failed: 1 });
  });

  it('keeps repeated-key sequences and nullable conflict keys out of snapshot diffing', () => {
    const original = { ...row, score: -4 };
    const changed = { ...row, score: -5 };
    const nullable = { ...row, round_number: null };
    const parts = partitionSequentialRows([changed, original, nullable], [original], keys);
    expect(parts.diffRows).toEqual([]);
    expect(parts.directRows).toEqual([changed, original, nullable]);
    expect(parts.diffCurrent).toEqual([]);
  });

  it('writes a repeated-key sequence in order without skipping its final original value', async () => {
    const original = { ...row, score: -4 };
    const changed = { ...row, score: -5 };
    const writes: number[] = [];
    const counts = await writeSequentialRows({
      rows: [changed, original], current: [original], keys, label: 'sequence',
      upsert: async rows => { writes.push(...rows.map(r => r.score)); return { error: null }; },
    });
    expect(writes).toEqual([-5, -4]);
    expect(counts.considered).toBe(2);
    expect(counts.skipped).toBe(0);
  });

  it('falls back per row when a batch throws rather than returning an error', async () => {
    const other = { ...row, player_id: 'other' };
    const counts = await writeChangedRows({
      rows: [row, other], current: null, keys, label: 'thrown',
      upsert: async rows => { if (rows.length > 1) throw new Error('network'); return { error: null }; },
    });
    expect(counts).toEqual({ considered: 2, written: 2, skipped: 0, failed: 0 });
  });

  it('carries aggregates on feed hole 1 and reuses a stored hole 1 only when it exists', () => {
    const entry = { score: -3, strokes: 69, birdies: 4, statistics: {} };
    const holes = [{ number: 1, par: 4, strokes: 4 }, { number: 2, par: 3, strokes: 3 }];
    const rows = mergeScorecardPayload('event', 'player', 2, holes, entry, []);
    expect(rows[0]).toMatchObject({ hole_number: 1, round_score: -3, round_strokes: 69, birdies: 4 });
    expect(rows[1]).not.toHaveProperty('round_score');
    expect(mergeScorecardPayload('event', 'player', 2, [], entry, [])).toHaveLength(0);
    const stored = { tournament_id: 'event', player_id: 'player', round_number: 2, hole_number: 1, strokes: 4 };
    expect(mergeScorecardPayload('event', 'player', 2, [], entry, [stored])[0]).toMatchObject({ strokes: 4, round_score: -3 });
    expect(scorecardRoundStats({ statistics: {} })).toBeNull();
  });
});
