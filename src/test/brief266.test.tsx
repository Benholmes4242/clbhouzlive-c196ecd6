/** Brief 266 — profile overview tidy: the bio's inline More, the Top 100 courses row, and Form gone. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: null, isSuccess: true }), useAmateurHistory: () => ({ data: [], isSuccess: true }), useAmateurEvents: () => ({ data: [], isSuccess: true }), useAmateurCareer: () => ({ data: [], isSuccess: true }) }));

vi.mock('@/features/coach/BusinessCoachCards', async importOriginal => ({ ...(await importOriginal<typeof import('@/features/coach/BusinessCoachCards')>()), CoachProfileLine: () => null }));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string } | string) => (typeof o === 'string' ? o : o?.defaultValue ?? '') }) }));

vi.mock('@/lib/whs/hooks', () => ({
  useWhsConnection: () => ({ data: null, isFetched: true, isError: false }),
  useHandicapTrend: () => ({ data: null, isFetched: true, isError: false }),
  useHandicapHistory: () => ({ data: null, isFetched: true, isError: false }),
}));
vi.mock('@/hooks/useHandicapTrend12mo', () => ({ useHandicapTrend12mo: () => ({ delta: null, direction: 'flat' }) }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({
  useHandicapChipState: () => ({ connected: false, settled: true, connection: null, trend: null, anyError: false }),
}));
vi.mock('@/lib/whs/usePercentile', () => ({ useHandicapPercentile: () => ({ data: null }) }));
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({
  useProfileRounds: () => ({ isSuccess: true, data: [] }),
  isFullEighteen: () => false,
}));
vi.mock('@/hooks/gam/useProfileAchievementFigures', () => ({ useProfileAchievementFigures: () => ({ isFetched: true, data: null }) }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({
  useProfileClubs: () => ({ homeClub: null, secondaryClubs: [], isPrivate: false, isLoading: false }),
}));
vi.mock('@/components/profile/hooks/useClubCoverPhoto', () => ({ useClubCoverPhoto: () => ({ coverPhoto: null, isLoading: false }), default: () => ({ coverPhoto: null, isLoading: false }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [], isLoading: false }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/utils/median/openExternalUrl', () => ({ openExternalUrl: vi.fn() }));

vi.mock('@/lib/whs/useDeclineHandicapChip', () => ({ useDeclineHandicapChip: () => vi.fn() }));


import { ProfileHero } from '@/components/profile/hero/ProfileHero';
import { fitBio } from '@/lib/profile/bioFit';
import { Top100Courses, Top100CoursesShell, top100CourseTiles } from '@/features/top100-collection/Top100Courses';
import { analyticsEvents } from '@/utils/analyticsEvents';
import type { HonourRow } from '@/features/honours/honourTypes';
import type { Top100Progress } from '@/features/honours/titleTypes';

afterEach(() => { cleanup(); vi.clearAllMocks(); });
const press = (el: Element) => {
  for (const type of ['pointerdown', 'pointerup'] as const) act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
};
const hrow = (scope: string, value: number, tier: HonourRow['tier']): HonourRow => ({ kind: 'top100', scope_key: scope, label: `Top 100 · ${scope}`, value, tier, bronze: 25, silver: 50, gold: 75, next_tier: null, next_at: null, holders: 4, rarity_pct: 10 });
const prog = (scope: string, label: string, value: number, tier: string | null): Top100Progress => ({ scope_key: scope, label, value, tier, bronze: 25 });

describe('Brief 266 bio', () => {
  it('T1 fitBio keeps the whole bio when it fits, cuts at a word when it does not, and returns empty when nothing fits', () => {
    const bio = 'Golf every minute of every day';
    expect(fitBio(bio, () => true)).toBe(bio);
    expect(fitBio(bio, (c) => c.length <= 16)).toBe('Golf every');
    expect(fitBio(bio, () => false)).toBe('');
  });
  it('T2 an overflowing bio ends "… More" inside the bio itself, and the website row carries no More', () => {
    render(<MemoryRouter><ProfileHero userId="u1" displayName="Alex Doe" isSelf indexValue={null} onStatTap={() => {}} bio="A bio" bioRef={React.createRef()} bioOverflows bioExpanded={false} onToggleBio={() => {}} website="clbhouz.co.uk" /></MemoryRouter>);
    const visible = document.querySelector('[data-bio-visible]')!;
    expect(visible.textContent).toBe('A bio … More');
    expect(visible.querySelector('[data-bio-toggle]')!.textContent).toBe('More');
    expect(document.querySelector('.pf98-meta [data-bio-toggle], .pf98-meta .pf98-more')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'More' })).toHaveLength(1);
  });
  it('T3 opened, Less ends the last line of the bio', () => {
    render(<MemoryRouter><ProfileHero userId="u1" displayName="Alex Doe" isSelf indexValue={null} onStatTap={() => {}} bio="A bio" bioRef={React.createRef()} bioOverflows bioExpanded onToggleBio={() => {}} /></MemoryRouter>);
    expect(document.querySelector('[data-bio-visible]')!.textContent).toBe('A bio Less');
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
  });
});

describe('Brief 266 Top 100 courses row', () => {
  it('T4 own: every list the titles read sends, in its order, with short labels', () => {
    const tiles = top100CourseTiles([], [prog('gb-i', 'GB&I', 25, 'bronze'), prog('global', 'Worldwide', 8, null), prog('europe', 'Continental Europe', 3, null), prog('usa', 'USA', 0, null)], true);
    expect(tiles.map((t) => [t.scope, t.label, t.value, t.tier])).toEqual([['gb-i', 'GB&I', 25, 'bronze'], ['global', 'Worldwide', 8, null], ['europe', 'Europe', 3, null], ['usa', 'USA', 0, null]]);
  });
  it('T5 someone else: only earned lists, in list order; own with no lists in the read falls back the same way', () => {
    const rows = [hrow('usa', 30, 'bronze'), hrow('gb-i', 31, 'silver'), hrow('global', 9, null)];
    expect(top100CourseTiles(rows, null, false).map((t) => t.scope)).toEqual(['gb-i', 'usa']);
    expect(top100CourseTiles(rows, [], true).map((t) => t.scope)).toEqual(['gb-i', 'usa']);
  });
  it('T6 draws figure out of 100, the locked medal when unearned, the note on your own only, and opens the passport', () => {
    const onOpen = vi.fn();
    const tiles = top100CourseTiles([], [prog('gb-i', 'GB&I', 25, 'bronze'), prog('usa', 'USA', 0, null)], true);
    render(<Top100Courses tiles={tiles} own onOpen={onOpen} />);
    const [gbi, usa] = Array.from(document.querySelectorAll('[data-top100-course-tile]'));
    expect(gbi.querySelector('.hon-fig')!.textContent).toBe('25/100');
    expect(gbi.querySelector('[data-honour-medal]')!.getAttribute('data-locked')).toBeNull();
    expect(usa.querySelector('[data-honour-medal]')!.getAttribute('data-locked')).toBe('true');
    expect(usa.querySelector('[data-honour-medal]')!.getAttribute('data-tier')).toBe('bronze');
    expect(document.querySelector('[data-top100-courses] .ov48-kicker')!.textContent).toBe('Top 100 courses');
    expect(document.querySelector('[data-top100-courses-note]')!.textContent).toBe('Tap a list to open its passport.');
    press(usa);
    expect(onOpen).toHaveBeenCalledWith('usa');
    expect(analyticsEvents.track).toHaveBeenCalledWith('honour_tile_tap', { kind: 'top100', scope: 'usa', own: true });
    cleanup();
    render(<Top100Courses tiles={tiles} own={false} onOpen={onOpen} />);
    expect(document.querySelector('[data-top100-courses-note]')).toBeNull();
  });
  it('T7 nothing to show draws nothing; loading draws four tile shells', () => {
    const { container } = render(<Top100Courses tiles={[]} own onOpen={vi.fn()} />);
    expect(container.innerHTML).toBe('');
    cleanup();
    render(<Top100CoursesShell />);
    expect(document.querySelectorAll('[data-top100-course-shell]')).toHaveLength(4);
  });
});

describe('Brief 266 overview', () => {
  const overview = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
  it('T8 Form, its chart and the last-five round cards are gone', () => {
    expect(overview).not.toMatch(/testId="form"/);
    expect(overview).not.toContain('IndexWindowChart');
    expect(overview).not.toContain('lastFiveRounds');
    expect(overview).not.toContain('kicker="Form"');
  });
  it('T9 the compare row moves to its own section at the top; the friends-only card sits under Handicap', () => {
    expect(overview).toContain('<Section86 testId="compare">');
    expect(overview.indexOf('testId="compare"')).toBeLessThan(overview.indexOf('<HonoursSection'));
    expect(overview).toContain('<Head86 kicker="Handicap"');
  });
});
