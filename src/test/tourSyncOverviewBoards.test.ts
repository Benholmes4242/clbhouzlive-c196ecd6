import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import type { HeroTournament } from '@/features/tourhub/hooks/useHeroCarouselData';
import { deriveHeroState } from '@/features/tourhub/components/overview-v3/HybridHero.utils';
import { effectiveCurrentRound, overviewRoundState } from '@/features/tourhub/components/overview-v3/liveStateRules';
import { hybridLiveTiles } from '@/features/tourhub/components/overview-v3/hybridOverviewRules';
import { getActiveRound } from '../../supabase/functions/_shared/roundState';
import { LIVE_POLL_STATUSES } from '../../supabase/functions/tournament-live-sync/liveStatus';

/** Modelled on Ben's 6 Dec boards, not an export of individual player scores.
 * Hero has twenty completed R1–R3 cards; Nedbank has twenty-four R4 starters;
 * Australian Open has a final board. Synthetic scores make the arithmetic exact.
 */
const now = new Date('2026-12-06T12:50:00Z');
const hero: BoardEntry[] = Array.from({ length: 20 }, (_, i) => ({ id: `hero-${i}`, position: i + 1, status: 'active', score: -6,
  round_1: -1, round_2: -2, round_3: -3, round_4: null, today: -3, today_round: 3, thru: 18, strokes: 210 }));
const nedbank: BoardEntry[] = Array.from({ length: 24 }, (_, i) => ({ id: `nedbank-${i}`, position: i + 1, status: 'active', score: -7,
  round_1: -1, round_2: -2, round_3: -3, round_4: null, today: -1, today_round: 4, thru: i % 17 + 1, strokes: 220 }));
const australian = hero.map(row => ({ ...row, round_4: -2, today: -2, today_round: 4, score: -8, strokes: 280 }));
const tournament = (name: string, status: string, round: number): HeroTournament => ({ id: name, name, status, currentRound: round,
  startDate: '2026-12-03', endDate: '2026-12-06', tourSlug: 'pga', tourName: 'PGA Tour' } as HeroTournament);
const state = (entries: BoardEntry[], currentRoundStatus: string, round = 4) => overviewRoundState({ kind: 'live', round, totalRounds: 4,
  entries, status: 'inprogress', currentRoundStatus, now, firstTee: currentRoundStatus === 'scheduled' ? '2026-12-06T15:00:00Z' : null });
afterEach(() => vi.useRealTimers());

describe('Brief 111 correct provider values against today’s board shapes', () => {
  it('Hero is after round 3 with current round 4 scheduled', () => {
    const result = state(hero, 'scheduled');
    expect(result).toMatchObject({ currentRound: 4, round: 3, stage: 'between', afterRound: 3, delayedRound: null });
  });
  it('Hero’s three tiles measure round 3, with exact synthetic arithmetic', () => {
    const result = state(hero, 'scheduled');
    const tiles = hybridLiveTiles({ stage: result.stage, round: result.round, entries: hero, par: 72, cut: {} });
    expect(tiles.map(tile => [tile.key, tile.value])).toEqual([['lowRound', '−3'], ['scoringAvg', '69.00'], ['underPar', '20']]);
  });
  it('Nedbank remains live in round 4 while twenty-four players are on course', () => {
    expect(deriveHeroState(tournament('Nedbank', 'inprogress', 4), now)).toEqual({ kind: 'live', round: 4, totalRounds: 4 });
    expect(state(nedbank, 'live')).toMatchObject({ currentRound: 4, round: 4, afterRound: null, delayedRound: null });
    expect(nedbank.filter(row => (row.thru ?? 0) > 0 && (row.thru ?? 0) < 18)).toHaveLength(24);
  });
  it('Australian Open’s closed round-4 board selects results rather than a live round', () => {
    expect(australian.every(row => row.round_4 != null && row.thru === 18)).toBe(true);
    expect(deriveHeroState(tournament('Australian Open', 'closed', 4), now)).toMatchObject({ kind: 'results', variant: 'standard' });
  });
  it('stale Hero provider round 2 explains after round 1 and the lone under-par tile', () => {
    expect(effectiveCurrentRound(2, hero)).toBe(2);
    const result = state(hero, 'scheduled', 2);
    expect(result.afterRound).toBe(1);
    expect(hybridLiveTiles({ stage: result.stage, round: result.round, entries: hero, par: 72, cut: {} }).map(tile => tile.key)).toEqual(['underPar']);
  });
  it.each([
    ['Hero World Challenge', hero, 'America/Nassau', 4, 'scheduled'],
    ['Nedbank', nedbank, 'Africa/Johannesburg', 4, 'leaderboard'],
  ] as const)('the unchanged sync round resolver recovers %s on its next pass', async (name, entries, timezone, round, source) => {
    vi.useFakeTimers(); vi.setSystemTime(now);
    const client = { from: () => ({ select: () => ({ eq: () => ({ not: async () => ({ data: entries }) }) }) }) };
    const result = await getActiveRound(client, name, { start_date: '2026-12-03', end_date: '2026-12-06', timezone });
    expect(result.round).toBe(round);
    expect(result.source).toBe(source);
  });
  it('all three stale inprogress rows remain eligible regardless of last_live_sync age', () => {
    const events = ['Hero World Challenge', 'Nedbank', 'Australian Open'].map(name => ({ name, status: 'inprogress', last_live_sync: '2026-12-04T15:52:00Z' }));
    expect(events.filter(row => LIVE_POLL_STATUSES.includes(row.status)).map(row => row.name)).toEqual(['Hero World Challenge', 'Nedbank', 'Australian Open']);
    expect(LIVE_POLL_STATUSES.includes('closed')).toBe(false);
  });
});