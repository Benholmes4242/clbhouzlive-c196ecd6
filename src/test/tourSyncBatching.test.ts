import { describe, expect, it } from 'vitest';
import { changedRows, chunkRows, missingPlayerRows, withMissingPlayers } from '../../supabase/functions/sportradar-sync/rowDiff';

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
});