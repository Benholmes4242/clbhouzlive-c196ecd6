import { describe, it, expect, vi } from 'vitest';

// Brief 149 — PGA season facts count only official (FedExCup points) events.

let tournamentRows: Array<Record<string, unknown>> = [];

vi.mock('@/integrations/supabase/client', () => {
  const builder = (table: string) => {
    const result = () => ({ data: table === 'sr_tournaments' ? tournamentRows : [], error: null });
    const b: Record<string, unknown> = {};
    const chain = () => b;
    Object.assign(b, {
      select: chain, order: chain, ilike: chain, in: chain, gte: chain, lte: chain, eq: chain,
      limit: () => Promise.resolve(result()),
      maybeSingle: () => Promise.resolve({ data: null, error: null }),
      then: (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve(result()).then(res, rej),
    });
    return b;
  };
  return { supabase: { from: (t: string) => builder(t) } };
});

import { pgaOfficialEvents, seasonWinnerFacts } from '@/features/tourhub/components/overview-v3/seasonRecapRules';
import { fetchSeasonRecap } from '@/features/tourhub/components/overview-v3/useSeasonRecap';

const ev = (id: string, points: number | null, winnerId: string | null = null) => ({ id, points, winnerId, endDate: '2026-08-01' });

describe('pgaOfficialEvents', () => {
  it('(a) keeps only events with points > 0', () => {
    const events = [
      ...Array.from({ length: 37 }, (_, i) => ev(`o${i}`, 500)),
      ev('u1', null), ev('u2', 0), ev('u3', null),
    ];
    const out = pgaOfficialEvents(events);
    expect(out).toHaveLength(37);
    expect(out.every((e) => Number(e.points) > 0)).toBe(true);
  });

  it('(b) returns all events when none carries points', () => {
    const events = [ev('a', null), ev('b', 0), ev('c', null)];
    expect(pgaOfficialEvents(events)).toEqual(events);
  });

  it('(c) an unofficial win does not count towards most wins', () => {
    const events = [ev('o1', 500, 'p1'), ev('o2', 500, 'p1'), ev('o3', 500, 'p2'), ev('u1', null, 'p1'), ev('u2', 0, 'p2'), ev('u3', null, 'p2')];
    const facts = seasonWinnerFacts(pgaOfficialEvents(events));
    expect(facts.events).toBe(3);
    expect(facts.maxWins).toBe(2);
    expect(facts.leaders).toEqual(['p1']);
  });
});

describe('fetchSeasonRecap for a non-pga tour', () => {
  it('(d) still counts every completed event', async () => {
    tournamentRows = [
      { id: 'a', winner_id: 'w1', end_date: '2026-05-01', name: 'A', points: 500 },
      { id: 'b', winner_id: 'w2', end_date: '2026-06-01', name: 'B', points: null },
      { id: 'c', winner_id: 'w1', end_date: '2026-07-01', name: 'C', points: 0 },
    ];
    const out = await fetchSeasonRecap('euro' as never, 'season-1', 2026, '2026-07-01');
    expect(out.events).toBe(3);
    expect(out.maxWins).toBe(2);
  });
});
