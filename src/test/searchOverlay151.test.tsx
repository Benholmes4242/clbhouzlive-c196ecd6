/**
 * Brief 151 — Search overlay brought up to the page standard.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const sb = vi.hoisted(() => ({ fromCalls: [] as string[][], rpcCalls: [] as unknown[], hcpRows: [] as unknown[] }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (name: string, args: { p_ids: string[] }) => { sb.rpcCalls.push({ name, args }); return Promise.resolve({ data: sb.hcpRows, error: null }); },
    from: () => ({ select: () => ({ in: (_c: string, ids: string[]) => { sb.fromCalls.push(ids); return Promise.resolve({ data: ids.map((id) => ({ id, thumbnail_image: `https://img/${id}.jpg` })), error: null }); } }) }),
  },
}));
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProMemberName: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock('@/features/pro-verification/AccountName', () => ({ BusinessName: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock('@/features/search-v2/components/RequestCourseCTAV2', () => ({ RequestCourseCTAV2: () => null }));
vi.mock('@/lib/routeChrome', () => ({ claimOverlayChrome: () => {}, releaseOverlayChrome: () => {} }));
vi.mock('@/lib/bodyScrollLock', () => ({ lockBodyScroll: () => {}, unlockBodyScroll: () => {} }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/features/profile-sheet-v2/components/YourCourseAnalyticsSheet', () => ({ default: () => null }));

const rounds = vi.hoisted(() => ({ map: new Map<string, number>() }));
vi.mock('@/contexts/UserStatsCoursesContext', () => ({
  useUserStatsRoundsForCourse: (id: string) => rounds.map.get(id) ?? null,
  useUserStatsCourseMap: () => rounds.map,
}));
const es = vi.hoisted(() => ({ data: null as unknown, mine: [] as unknown[] }));
vi.mock('@/features/search-v2/hooks/useSearchEmptyStateV2', () => ({
  useSearchEmptyStateV2: () => ({ data: es.data, isLoading: false, isError: false, refetch: () => {} }),
}));
vi.mock('@/hooks/gam/useUserAnalyticsCourses', () => ({ useUserAnalyticsCourses: () => ({ data: es.mine }) }));

const gs = vi.hoisted(() => ({ data: null as unknown, q: '' }));
vi.mock('@/features/search-v2/hooks/useGlobalSearchV2', async (orig) => {
  const real = await orig<typeof import('@/features/search-v2/hooks/useGlobalSearchV2')>();
  return { ...real, useGlobalSearchV2: (o: { query: string }) => ({ data: real.normalize(o.query ? gs.data : null), isLoading: false, error: null, debouncedQuery: o.query, refetch: () => {} }) };
});

import { SearchOverlayV2 } from '@/features/search-v2/SearchOverlayV2';
import { SearchEmptyState } from '@/features/search-v2/components/SearchEmptyState';
import { RecentsList } from '@/features/search-v2/components/RecentsList';
import { CourseRow } from '@/features/search-v2/components/CourseRow';
import { PersonRow } from '@/features/search-v2/components/PersonRow';
import { PlayerRow } from '@/features/search-v2/components/PlayerRow';
import { useCourseThumbnails } from '@/features/search-v2/hooks/useCourseThumbnails';
import type { RecentItem } from '@/features/search-v2/hooks/useRecentSearchesV2';
import { countryCase, yourCoursesParts } from '@/features/search-v2/lib/rowLines';

const KEY = 'clbhouz.recent-searches';
const stored = (): RecentItem[] => JSON.parse(localStorage.getItem(KEY) ?? '[]');
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Loc() { const l = useLocation(); return <div data-testid="loc">{l.pathname}</div>; }
function wrap(ui: ReactNode) {
  return render(<QueryClientProvider client={qc()}><MemoryRouter initialEntries={['/']}><Routes><Route path="*" element={<>{ui}<Loc /></>} /></Routes></MemoryRouter></QueryClientProvider>);
}
const FULL = {
  people: [{ id: 'p1', display_name: 'Thomas Holmes', username: 'ThomasHolmes' }],
  clubs: [{ id: 'c1', name: 'Sundridge Park Golf Club', city: 'Bromley', slug: 'sundridge' }],
  courses: [{ id: 'k1', name: 'Sunningdale Golf Club (Old)', sub_country: 'England', country: 'United Kingdom' }],
  players: [{ id: 'pl1', full_name: 'Tom Kim', country: 'SOUTH KOREA', country_code: 'KR' }],
  posts: [{ id: 'po1', excerpt: 'Thom post' }],
};
function openWith(text: string, props: Record<string, unknown> = {}) {
  const onClose = vi.fn();
  const r = wrap(<SearchOverlayV2 isOpen onClose={onClose} {...props} />);
  fireEvent.change(document.querySelector('input')!, { target: { value: text } });
  return { ...r, onClose };
}
const rowByName = (name: string) => Array.from(document.body.querySelectorAll('button')).find((b) => b.querySelector('p')?.textContent === name)!;

beforeEach(() => {
  localStorage.clear(); gs.data = FULL; es.data = { event: null, players: [], suggested_people: [], popular_courses: [] }; es.mine = [];
  sb.fromCalls = []; sb.rpcCalls = []; sb.hcpRows = []; rounds.map = new Map();
});

describe('(a) opening a result saves the entity', () => {
  it.each([
    ['Thomas Holmes', 'person', 'Golfer · @ThomasHolmes', '/profile/ThomasHolmes'],
    ['Sunningdale Golf Club (Old)', 'course', 'Course · England', '/courses/k1'],
    ['Sundridge Park Golf Club', 'club', 'Club · Bromley', '/business/sundridge'],
    ['Tom Kim', 'player', 'Tour player · South Korea', '/tourhub/player/pl1'],
  ])('%s → %s recent, not the typed text', (name, kind, sub, path) => {
    openWith('Thom');
    fireEvent.click(rowByName(name));
    const s = stored();
    expect(s).toHaveLength(1);
    expect(s[0].entity?.kind).toBe(kind);
    expect(s[0].entity?.sub).toBe(sub);
    expect(s.some((i) => i.query === 'Thom')).toBe(false);
    expect(screen.getByTestId('loc').textContent).toBe(path);
  });
  it('a post opened from search saves nothing', () => {
    openWith('Thom');
    fireEvent.click(Array.from(document.body.querySelectorAll('button')).find((b) => b.textContent?.includes('Thom post'))!);
    expect(stored()).toEqual([]);
  });
  it('Enter still saves the words', () => {
    openWith('Thom');
    fireEvent.keyDown(document.querySelector('input')!, { key: 'Enter' });
    expect(stored().some((i) => i.query === 'Thom' && !i.entity)).toBe(true);
  });
  it('commit mode still saves words', () => {
    const onCommit = vi.fn();
    openWith('putts', { mode: 'commit', onCommit });
    fireEvent.click(screen.getByText(/Search “putts”/).closest('button')!);
    expect(onCommit).toHaveBeenCalledWith('putts');
    expect(stored()[0]).toMatchObject({ query: 'putts' });
    expect(stored()[0].entity).toBeUndefined();
  });
});

const ent = (i: number, kind: string): RecentItem => ({
  id: `r${i}`, query: `T${i}`, ts: i,
  entity: { kind: kind as never, hit: { id: `h${i}`, username: `u${i}`, name: `T${i}`, full_name: `T${i}` }, title: `T${i}`, sub: `S${i}`, image: null },
});

describe('(b)(c) RecentsList', () => {
  it('entity rows carry ×, word rows the clock; at most 6; old word-only item is a word row', () => {
    const items = [ent(1, 'person'), { id: 'w', query: 'coach', ts: 2 }, ent(3, 'course'), ent(4, 'club'), ent(5, 'player'), ent(6, 'pro'), ent(7, 'person'), ent(8, 'person')];
    const onPick = vi.fn(); const onOpen = vi.fn(); const onRemove = vi.fn();
    wrap(<RecentsList items={items} onPick={onPick} onOpen={onOpen} onRemove={onRemove} onClear={() => {}} />);
    const rows = document.querySelectorAll('[data-recent]');
    expect(rows).toHaveLength(6);
    const word = document.querySelector('[data-recent="words"]')!;
    expect(word.querySelector('[data-recent-clock]')).toBeTruthy();
    expect(document.querySelector('[data-recent="person"] [data-recent-remove]')).toBeTruthy();
    expect(document.querySelector('[data-recent="person"] [data-recent-clock]')).toBeNull();
    fireEvent.click(document.querySelector('[data-recent="person"] [data-recent-remove]')!);
    expect(onRemove).toHaveBeenCalledWith('r1');
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(word.querySelector('button')!);
    expect(onPick).toHaveBeenCalledWith('coach');
  });
  it.each([
    ['person', '/profile/u1'], ['course', '/courses/h1'], ['club', '/business/h1'], ['player', '/tourhub/player/h1'],
  ])('tapping a %s recent navigates and closes', (kind, path) => {
    localStorage.setItem(KEY, JSON.stringify([ent(1, kind)]));
    const onClose = vi.fn();
    wrap(<SearchOverlayV2 isOpen onClose={onClose} />);
    fireEvent.click(document.querySelector(`[data-recent="${kind}"] button`)!);
    expect(screen.getByTestId('loc').textContent).toBe(path);
    expect(onClose).toHaveBeenCalled();
  });
});

describe('(d) live heading', () => {
  it('live: no LiveChip, eyebrow carries the TOUR_DISPLAY name, event name as untruncated title', () => {
    es.data = { event: { id: 'e', name: 'AfrAsia Bank Mauritius Open', is_live: true, tour_slug: 'EURO' }, players: [{ id: 'x', full_name: 'Casey Jarvis', abbr_name: 'C.Jarvis', country: 'South Africa', country_code: 'ZA', headshot_override: null, world_rank: 1 }], suggested_people: [], popular_courses: [] };
    wrap(<SearchEmptyState onSelect={() => {}} />);
    expect(screen.queryByText('LIVE')).toBeNull();
    expect(document.querySelector('.animate-pulse')).toBeNull();
    expect(document.querySelector('[data-live-eyebrow]')!.textContent).toBe('Live now · DP World Tour');
    const title = document.querySelector('[data-live-title]') as HTMLElement;
    expect(title.textContent).toBe('AfrAsia Bank Mauritius Open');
    expect(title.className).not.toMatch(/truncate/);
    expect(title.style.whiteSpace).toBe('normal');
  });
  it('not live: "Tour players", no title', () => {
    es.data = { event: { id: 'e', name: 'X', is_live: false, tour_slug: 'pga' }, players: [{ id: 'x', full_name: 'A B', abbr_name: null, country: null, country_code: null, headshot_override: null, world_rank: 1 }], suggested_people: [], popular_courses: [] };
    wrap(<SearchEmptyState onSelect={() => {}} />);
    expect(screen.getByText('Tour players')).toBeTruthy();
    expect(document.querySelector('[data-live-title]')).toBeNull();
  });
});

describe('(e) CourseRow', () => {
  const course = { id: 'k', name: 'Sundridge Park (East Course)', sub_country: 'Kent', country: 'England', avg_rating: 8.4 };
  it('photo when supplied, fallback when null; no MapPin; two-line name; rating in the row column', () => {
    const { rerender } = wrap(<CourseRow course={course} query="" onSelect={() => {}} thumbUrl="https://img/k.jpg" />);
    expect(document.querySelector('[data-course-tile="photo"] img')).toBeTruthy();
    expect(document.querySelector('.lucide-map-pin')).toBeNull();
    expect(document.querySelector('[data-course-name]')!.className).toMatch(/line-clamp-2/);
    expect(document.querySelector('[data-rating-size="row"]')).toBeTruthy();
    rerender(<QueryClientProvider client={qc()}><MemoryRouter><CourseRow course={course} query="" onSelect={() => {}} thumbUrl={null} /></MemoryRouter></QueryClientProvider>);
    expect(document.querySelector('[data-course-tile="fallback"]')).toBeTruthy();
  });
  it('rounds subline "{n} rounds · location", no amber, no glyph', () => {
    rounds.map = new Map([['k', 12]]);
    render(<CourseRow course={course} query="" onSelect={() => {}} />);
    const sub = document.querySelector('[data-course-sub]') as HTMLElement;
    expect(sub.textContent).toBe('12 rounds · Kent, England');
    expect(sub.innerHTML.toLowerCase()).not.toContain('#f7931e');
    expect(Array.from(document.querySelectorAll('svg')).every((g) => g.closest('[data-course-tile]'))).toBe(true);
  });
});

describe('(f) useCourseThumbnails', () => {
  const w = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc()}>{children}</QueryClientProvider>;
  it('one read per list, none for an empty list', async () => {
    const { result } = renderHook(() => useCourseThumbnails(['b', 'a', 'b']), { wrapper: w });
    await waitFor(() => expect(result.current).not.toBeNull());
    expect(sb.fromCalls).toEqual([['a', 'b']]);
    sb.fromCalls = [];
    renderHook(() => useCourseThumbnails([]), { wrapper: w });
    await act(async () => {});
    expect(sb.fromCalls).toEqual([]);
  });
});

describe('(g) Your courses line', () => {
  const now = new Date('2026-12-10T12:00:00Z');
  const line = (c: Parameters<typeof yourCoursesParts>[0]) => { const p = yourCoursesParts(c, now); return [p.rounds, ...p.rest].filter(Boolean).join(' · '); };
  it('formats sign, true minus, level, singular, year rule and drops missing pieces', () => {
    expect(line({ rounds_count: 12, avg_to_par: 3.14, last_played: '2026-12-03' })).toBe('12 rounds · avg +3.1 · last 3 Dec');
    expect(line({ rounds_count: 1, avg_to_par: -0.4, last_played: '2025-09-14' })).toBe('1 round · avg \u22120.4 · last 14 Sep 2025');
    expect(line({ rounds_count: 4, avg_to_par: 0, last_played: null })).toBe('4 rounds · avg level');
    expect(line({ rounds_count: 4, avg_to_par: null, last_played: null })).toBe('4 rounds');
  });
});

describe('(h) PersonRow handicap', () => {
  const p = { id: 'p', display_name: 'Thomas Holmes', username: 'ThomasHolmes' };
  it('number → PersonLine HCP + @username; null → @username only; undefined → plain subline', () => {
    const { rerender } = render(<PersonRow person={p} query="" onSelect={() => {}} hcp={4.2} />);
    let line = document.querySelector('[data-person-line]')!;
    expect(line.textContent).toContain('HCP');
    expect(line.textContent).toContain('@ThomasHolmes');
    rerender(<PersonRow person={p} query="" onSelect={() => {}} hcp={null} />);
    line = document.querySelector('[data-person-line]')!;
    expect(line.textContent).toBe('@ThomasHolmes');
    rerender(<PersonRow person={p} query="" onSelect={() => {}} />);
    expect(document.querySelector('[data-person-line]')).toBeNull();
    expect(screen.getByText('@ThomasHolmes').tagName).toBe('P');
  });
  it('overlay asks get_visible_handicaps once for the people found', async () => {
    sb.hcpRows = [{ user_id: 'p1', handicap_index: 4.2 }];
    openWith('Thom');
    await waitFor(() => expect(document.querySelector('[data-person-line]')!.textContent).toContain('HCP'));
    expect(sb.rpcCalls).toEqual([{ name: 'get_visible_handicaps', args: { p_ids: ['p1'] } }]);
  });
});

describe('(i) PlayerRow country', () => {
  it('title-cases caps countries, keeps short caps, lower-cases joiners', () => {
    expect(countryCase('SOUTH KOREA')).toBe('South Korea');
    expect(countryCase('UNITED STATES')).toBe('United States');
    expect(countryCase('USA')).toBe('USA');
    expect(countryCase('REPUBLIC OF KOREA')).toBe('Republic of Korea');
    expect(countryCase('Republic of Korea')).toBe('Republic of Korea');
  });
  it('renders the flag before the country; null → Tour player', () => {
    const { rerender } = render(<PlayerRow player={{ id: 'a', full_name: 'Tom Kim', country: 'SOUTH KOREA', country_code: 'KR' }} query="" onSelect={() => {}} />);
    expect(document.querySelector('[data-player-flag]')).toBeTruthy();
    expect(screen.getByText('South Korea')).toBeTruthy();
    rerender(<PlayerRow player={{ id: 'a', full_name: 'Tom Kim', country: null }} query="" onSelect={() => {}} />);
    expect(screen.getByText('Tour player')).toBeTruthy();
    expect(document.querySelector('[data-player-flag]')).toBeNull();
  });
});
