import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '', i18n: { language: 'en' } }) }));

vi.mock('@/features/tourhub/overview/data/useRankingsBoards', async importOriginal => ({ ...await importOriginal<typeof import('@/features/tourhub/overview/data/useRankingsBoards')>(), useRankingsBoards: () => ({ data: { rows: [{ rank: 1, playerId: 'leader', playerName: 'Leader', country: null, points: 10 }], basisDays: null, latestDate: '2026-11-23' }, isLoading: false, isFetched: true, isError: false, fetchStatus: 'idle' }) }));
vi.mock('@/features/tourhub/overview/data/useFollowedBoardRows', async importOriginal => ({ ...await importOriginal<typeof import('@/features/tourhub/overview/data/useFollowedBoardRows')>(), useFollowedBoardRows: () => ({ data: [{ rank: 6, playerId: 'followed-pro', playerName: 'Followed pro', country: null, points: 5 }], isFetched: true, isError: false }) }));
vi.mock('@/features/tourhub/leaderboard/useTourPlayerFollows', async importOriginal => ({ ...await importOriginal<typeof import('@/features/tourhub/leaderboard/useTourPlayerFollows')>(), useTourPlayerFollows: () => ({ ids: new Set(['followed-pro']), busy: false, error: null, toggle: vi.fn() }) }));

import { PhotoBand } from '@/features/tourhub/components/overview-v3/HybridHeroBands/PhotoBand';
import { AboutSection } from '@/components/courses/course-detail/about/AboutSection';
import { Section } from '@/features/explore-magazine/Section';
import { FieldChampions } from '@/components/profile/handicap/whs/sections/course-legends/flat/FieldChampions';
import { ClubProfileHero } from '@/components/business/hero/ClubProfileHero';
import { Sec } from '@/components/courses/course-detail/you/many/manyBits';
import SeasonSection from '@/components/profile/rounds/sections/SeasonSection';
import { ExploreCard } from '@/features/explore-magazine/ExploreCard';
import { WorldRankings } from '@/features/tourhub/overview/sections/WorldRankings';
import type { StreamItem } from '@/features/explore-magazine/streamItem';

afterEach(cleanup);

function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
}

function colour(container: HTMLElement, selector: string) {
  const element = container.querySelector(selector);
  if (!(element instanceof HTMLElement)) throw new Error(`Missing representative kicker: ${selector}`);
  return getComputedStyle(element).color;
}

describe('Brief 7 eyebrow colour canon', () => {
  it('Tour overview photo kicker computes to ink', () => {
    const { container } = mount(<PhotoBand title="Event" venueName={null} datesString={null} venueImageUrl={null} state={{ kind: 'live', round: 3, totalRounds: 4 }} tourLabel="Tour" leader={null} countdown={[]} startDay={null} />);
    expect(colour(container, '[data-overview-photo-kicker-row] > span')).toBe('rgb(248, 250, 252)');
  });

  it('Courses public verdict kicker computes to ink', () => {
    const { container } = mount(<AboutSection kicker="Field verdict" title="Course"><div /></AboutSection>);
    expect(colour(container, 'section > div > div > div > span')).toBe('rgb(248, 250, 252)');
  });

  it('Explore public competition eyebrow computes to ink', () => {
    const { container } = mount(<Section contest eyebrow="Boards" title="Standings"><div /></Section>);
    expect(colour(container, 'section > div')).toBe('rgb(248, 250, 252)');
  });

  it('Profile course-wide cabinet kicker computes to ink', () => {
    const { container } = mount(<FieldChampions categories={[]} grouped={new Map()} courseName="Course" activeKey="lowest_gross_all_time" onSelect={vi.fn()} legendWindow="all_time" onWindowChange={vi.fn()} onConnect={vi.fn()} onOpenFull={vi.fn()} par={71} fieldOverPar={null} rounds={null} />);
    expect(container.querySelector('.ov48-kicker')?.classList.contains('ov48-kicker')).toBe(true);
  });

  it('Business place kicker computes to ink', () => {
    const { container } = mount(<ClubProfileHero name="Club" placeLine="Golf club · Kent" onShare={vi.fn()} renderMore={trigger => trigger} team={null} isFollowing={false} onFollowToggle={vi.fn()} onBookTeeTime={vi.fn()} onMessage={vi.fn()} />);
    expect(colour(container, '[data-club-place]')).toBe('rgb(248, 250, 252)');
  });

  it('B: viewer-owned course verdict kicker still computes to amber', () => {
    const { container } = mount(<Sec kicker="Your verdict" title="Your golf"><div /></Sec>);
    expect(colour(container, 'section > div')).toBe('rgb(247, 147, 30)');
  });

  /* Brief 105: the Rounds eyebrow is the Head86 kicker (ov48-kicker, var(--ov48-soft)); amber left this tab.
   * jsdom applies no imported CSS, so the real rule and token are read from the stylesheet and installed here. */
  const installHead86Kicker = () => {
    const css = readFileSync('src/styles/tour-overview-hybrid.css', 'utf8');
    const rule = /\.ov48-kicker\s*\{[^}]*color:\s*var\((--ov48-soft)\)/.exec(css);
    const token = rule ? new RegExp(`${rule[1]}:\\s*([^;]+);`).exec(css) : null;
    if (!token) throw new Error('Head86 kicker colour rule not found');
    const style = document.createElement('style');
    style.textContent = `.ov48-kicker { color: ${token[1].trim()}; }`;
    document.head.appendChild(style);
    return () => style.remove();
  };
  const HEAD86_GREY = 'rgba(248, 250, 252, 0.7)';
  const seasonProps = (own: boolean) => ({ rounds: [], period: 2026 as const, onPeriod: vi.fn(), current: 2026, voice: { own, name: own ? null : 'Billy' } });

  it('SeasonSection own-profile eyebrow computes to the Head86 grey, never amber', () => {
    const remove = installHead86Kicker();
    const { container } = mount(<SeasonSection {...seasonProps(true)} />);
    expect(container.querySelector('[data-pr101-season] .ov48-kicker')).toBeInstanceOf(HTMLElement);
    expect(colour(container, '[data-pr101-season] .ov48-kicker')).toBe(HEAD86_GREY);
    expect(container.innerHTML.toUpperCase()).not.toMatch(/#F7931E|RGB\(247, 147, 30\)/);
    remove();
  });

  it('SeasonSection visitor-profile eyebrow computes to the same Head86 grey, never amber', () => {
    const remove = installHead86Kicker();
    const { container } = mount(<SeasonSection {...seasonProps(false)} />);
    expect(container.querySelector('[data-pr101-season] .ov48-kicker')).toBeInstanceOf(HTMLElement);
    expect(colour(container, '[data-pr101-season] .ov48-kicker')).toBe(HEAD86_GREY);
    expect(container.innerHTML.toUpperCase()).not.toMatch(/#F7931E|RGB\(247, 147, 30\)/);
    remove();
  });

  it('ExploreCard visible non-own review scope computes to ink', () => {
    const item: StreamItem = { id: 'review:colour', kind: 'review', ring: 'world', lane: 'news', score: 1, consequence: null, subject: { course_id: null, course_name: 'Course', region: null, sub_country: null, image_url: null, pending: false }, who: { user_id: 'other-member', display_name: 'Other member', photo_url: null, is_viewer: false }, facts: { rating: 8, play_date: '2026-11-23' }, payload: {}, seen: false };
    const { container } = mount(<ExploreCard item={item} size="std" onTap={vi.fn()} />);
    expect(colour(container, '[data-explore-kicker-scope]')).toBe('rgb(248, 250, 252)');
  });

  it('YOUR PLAYERS followed-pros group label takes the Brief 65 card label class, never amber', () => {
    const { container } = mount(<WorldRankings />);
    const label = container.querySelector('[data-your-players] > div') as HTMLElement;
    expect(label.className).toBe('ov65-rk-group');
    expect(label.style.color).toBe('');
  });
});