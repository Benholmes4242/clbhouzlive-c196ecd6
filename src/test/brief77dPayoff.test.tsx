/** Brief 77D: payoff tiles, par-type floor and unknown figures. Structure only. */
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const f = vi.hoisted(() => ({
  counts: null as { rounds: number | null; courses: number | null; friends: number } | null,
  breakdown: null as unknown,
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' } }) }));
vi.mock('@/components/profile/handicap/whs/connect/useImportedCounts', () => ({ useImportedCounts: () => ({ data: f.counts, isFetching: false }) }));
vi.mock('@/lib/whs/hooks', () => ({
  useHandicapHistory: () => ({ data: [], isFetching: false }),
  useScoringBreakdownAllCourses: () => ({ data: f.breakdown }),
  useNemesisHoles: () => ({ data: [] }),
}));
import WelcomeAboardScreen from '@/components/profile/handicap/whs/connect/WelcomeAboardScreen';

const par = (avg: number, holes: number) => ({ avg_over: avg, holes_played: holes });
function mount() {
  return render(<QueryClientProvider client={new QueryClient()}><WelcomeAboardScreen firstName="M" homeClub={null} handicapIndex={2.1} connectionId="c" onContinue={vi.fn()} /></QueryClientProvider>);
}
beforeEach(() => { cleanup(); f.counts = { rounds: 235, courses: 48, friends: 0 }; f.breakdown = null; });

describe('Brief 77D payoff', () => {
  it('below the floor the par tiles are absent and the floor line shows', () => {
    f.counts = { rounds: 5, courses: 4, friends: 0 };
    f.breakdown = { complete_rounds: 3, par3: par(0.4, 10), par4: par(0.6, 40), par5: par(-0.1, 10) };
    const r = mount();
    expect(r.container.querySelector('[data-done-par-tiles]')).toBeNull();
    expect(r.container.querySelector('[data-done-floor]')).not.toBeNull();
  });

  it('par values carry no colour class', () => {
    f.breakdown = { complete_rounds: 40, par3: par(0.4, 412), par4: par(0.6, 2904), par5: par(-0.1, 904) };
    const r = mount();
    const values = r.container.querySelectorAll('[data-done-par-tiles] .ov48-tile b');
    expect(values.length).toBe(3);
    values.forEach((b) => expect(b.className).toBe(''));
    expect(values[2].textContent).toBe('\u22120.1');
  });

  it('an unknown rounds count drops its tile', () => {
    f.counts = { rounds: null, courses: 48, friends: 0 };
    const r = mount();
    const keys = [...r.container.querySelectorAll('[data-done-index] [data-hybrid-tile]')].map((e) => e.getAttribute('data-hybrid-tile'));
    expect(keys).toEqual(['index', 'courses']);
  });
  it('ruling 9: a genuinely thin imported record shows the floor line', () => {
    f.counts = { rounds: 6, courses: 3, friends: 0 };
    f.breakdown = { complete_rounds: 0, par3: null, par4: null, par5: null };
    const r = mount();
    expect(r.container.querySelector('[data-done-floor]')).not.toBeNull();
  });

  it('ruling 9: a full record with few complete rounds keeps still reading until the ceiling, then the floor line', () => {
    vi.useFakeTimers();
    try {
      f.breakdown = { complete_rounds: 3, par3: par(0.4, 10), par4: par(0.6, 40), par5: par(-0.1, 10) };
      const r = mount();
      expect(r.container.querySelector('[data-done-floor]')).toBeNull();
      expect(r.container.querySelector('.connect-done-line')).not.toBeNull();
      act(() => { vi.advanceTimersByTime(180_000); });
      expect(r.container.querySelector('[data-done-floor]')).not.toBeNull();
    } finally { vi.useRealTimers(); }
  });
});
