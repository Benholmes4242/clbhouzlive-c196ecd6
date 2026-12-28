/** Brief 262: Worldwide collection and retained GB&I behaviour; no live reads. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import { listDisplayName, isCollectionTop100Honour, projectWorldPoint, type CollectionPayload } from '@/features/top100-collection/collectionRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('@/features/honours/useHonours', () => ({ useMemberHonours: () => ({ isPending: false, data: { visible: true, own: true, connected: true, honours: [{ kind: 'top100', scope_key: 'global', label: 'Worldwide Top 100', value: 30, tier: 'bronze', bronze: 25, silver: 50, gold: 75, next_tier: null, next_at: null, holders: 4, rarity_pct: 10 }] } }) }));
vi.mock('@/features/honours/useTitles', () => ({ useMemberTitles: () => ({ isPending: false, data: null }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => Promise.resolve() } }));
const q = (selector: string) => document.querySelector<HTMLElement>(selector);
const qa = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const press = (element: Element) => act(() => {
  for (const type of ['pointerdown', 'pointerup']) element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }));
});
function payload(over: Partial<CollectionPayload> = {}): CollectionPayload {
  return {
    visible: true, own: true, list: { slug: 'global', name: 'Ignored server name' }, holder: { name: 'Owner', avatar_url: null }, total: 100, collected: 2, since: '2026-01-02',
    latest: { course_id: 'course-33', short_name: 'Course 33', date: '2026-12-28' }, tier: 'bronze', bronze: 25, silver: 50, gold: 75,
    nations: ['USA', 'GB&I', 'Australasia', 'Asia', 'Elsewhere'].map((nation, index) => ({ nation, total: [44, 27, 21, 4, 4][index], collected: index < 2 ? 1 : 0 })),
    courses: [1, 33, 40].map((rank, index) => ({ course_id: `course-${rank}`, rank, name: `Course ${rank}`, short_name: `Course ${rank}`, logo_url: null, lat: [40, 55, -36.9][index], lng: [-74, -4, 174.8][index], nation: ['USA', 'GB&I', 'Australasia'][index], collected: index < 2, date: index < 2 ? '2026-12-28' : null, how: 'played' })), intro_seen: true, new_course_ids: [], ...over,
  };
}
function mount(data = payload(), own = true, slug = 'global', pending = false) {
  rpc.mockImplementation((name: string) => pending ? new Promise(() => {}) : Promise.resolve({ data: name === 'get_top100_collection' ? data : {}, error: null }));
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Top100CollectionPage userId="owner" own={own} slug={slug} onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
}
const ready = () => waitFor(() => expect(q('[data-collection-content]')).not.toBeNull());
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });

describe('Brief 262', () => {
  it('T1 resolves list display names and the GB&I fallback', () => {
    expect(listDisplayName('gb-i')).toBe('GB&I Top 100'); expect(listDisplayName('global')).toBe('Worldwide Top 100'); expect(listDisplayName('europe')).toBe('Europe Top 100'); expect(listDisplayName('usa')).toBe('USA Top 100'); expect(listDisplayName('unknown-list')).toBe('GB&I Top 100');
  });
  it('T2 routes exactly the two collection honour scopes', () => {
    expect(isCollectionTop100Honour('top100', 'gb-i')).toBe(true); expect(isCollectionTop100Honour('top100', 'global')).toBe(true);
    expect(isCollectionTop100Honour('top100', 'europe')).toBe(true);
    for (const scope of ['unknown-list']) expect(isCollectionTop100Honour('top100', scope)).toBe(false);
    expect(isCollectionTop100Honour('courses_played', '')).toBe(false);
  });
  it('T3 projects worldwide coordinates and rejects missing coordinates', () => {
    expect(projectWorldPoint(40, -74)).toEqual({ x: 96, y: 32 }); const point = projectWorldPoint(-36.9, 174.8)!;
    expect(point.x).toBeCloseTo(344.8); expect(point.y).toBeCloseTo(108.9); expect(projectWorldPoint(null, 1)).toBeNull(); expect(projectWorldPoint(1, null)).toBeNull();
  });
  it('T4 renders the Worldwide own header map and ordered regions without progress', async () => {
    mount(); await ready(); expect(q('.tp100-title')?.textContent).toBe('Worldwide Top 100'); expect(q('[data-top100-collection]')?.getAttribute('aria-label')).toBe('Worldwide Top 100');
    expect(q('[data-collection-wrow]')?.textContent).toContain('Collected'); expect(q('[data-collection-wrow]')?.textContent).toContain('Latest'); expect(q('.tp100-mid')).toBeNull();
    expect(q('[data-collection-map] svg')?.getAttribute('viewBox')).toBe('0 0 350 120'); expect(q('[data-collection-map] image')?.getAttribute('href')).toMatch(/\/maps\/world.svg$/);
    expect(qa('.tp100-dot-on').map((el) => el.getAttribute('r'))).toEqual(['1.9', '1.9']); expect(q('.tp100-dot-off')?.getAttribute('r')).toBe('1.25');
    expect(qa('[data-collection-nations] label').map((el) => el.textContent)).toEqual(['All', 'USA', 'GB&I', 'Australasia', 'Asia', 'Elsewhere']); /* Brief 268: All leads the rail. */  expect(q('[data-collection-progress]')).toBeNull();
  });
  it('T5 keeps Worldwide visitors collected-only and never marks seen', async () => {
    mount(payload({ own: false, intro_seen: false, new_course_ids: ['course-33'] }), false); await ready(); expect(qa('.tp100-dot-on')).toHaveLength(2); expect(q('.tp100-dot-off')).toBeNull(); expect(q('[data-ghost="true"]')).toBeNull(); expect(screen.queryByRole('tablist', { name: 'Collection view' })).toBeNull(); expect(rpc.mock.calls.filter(([name]) => name === 'mark_top100_seen')).toHaveLength(0);
  });
  it('T6 renders the Worldwide title lines and marks the global intro', async () => {
    mount(payload({ intro_seen: false })); await waitFor(() => expect(q('.tp100-intro-title')).not.toBeNull()); expect(q('.tp100-intro-title')?.textContent).toBe('WorldwideTop 100'); expect(q('.tp100-intro-title br')).not.toBeNull();
    press(screen.getByRole('button', { name: 'Start collecting' })); await waitFor(() => expect(rpc).toHaveBeenCalledWith('mark_top100_seen', { p_list_slug: 'global', p_course_ids: [], p_intro: true }));
  });
  it('T7 uses the Worldwide name in Spotlight and the logo sheet', async () => {
    mount(payload({ new_course_ids: ['course-33'] })); await waitFor(() => expect(q('.tp100-spot-sub')).not.toBeNull()); expect(q('.tp100-spot-sub')?.textContent).toBe('No. 33 · Worldwide Top 100 · 28 Dec 2026');
    press(screen.getByRole('button', { name: 'Continue' })); await waitFor(() => expect(q('[data-collection-spotlight]')).toBeNull()); press(screen.getByRole('button', { name: /^Course 33$/ })); await waitFor(() => expect(q('.tp100-sheet-sub')?.textContent).toBe('No. 33 · Worldwide Top 100'));
  });
  it('T8 reads with the global slug and target member', async () => {
    mount(); await ready(); expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'global' });
  });
  it('T9 retains the GB&I header map and count span without a track', async () => {
    mount(payload(), true, 'gb-i'); await ready(); expect(q('.tp100-mid')).not.toBeNull(); expect(q('[data-collection-map] svg')?.getAttribute('viewBox')).toBe('-1 -1 76.3 91'); expect(q('[data-collection-progress]')).toBeNull(); expect(q('.tp100-track')).toBeNull(); expect(q('.tp100-field-value.big span')).not.toBeNull();
  });
  it('T10 renders list-specific skeletons and no six-pixel bar', () => {
    mount(payload(), true, 'global', true); expect(q('[data-collection-skeleton]')?.getAttribute('data-collection-skeleton-layout')).toBe('world'); expect(q('[data-collection-skeleton-map]')?.style.aspectRatio).toBe('350 / 120'); expect(qa('[data-collection-skeleton] span').some((el) => el.style.height === '6px')).toBe(false);
    cleanup(); mount(payload(), true, 'gb-i', true); expect(q('[data-collection-skeleton]')?.getAttribute('data-collection-skeleton-layout')).toBe('gbi'); expect(qa('[data-collection-skeleton] span').some((el) => el.style.height === '6px')).toBe(false);
  });
  it('T11 removes progress CSS while keeping count animation', () => {
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8'); expect(css).not.toContain('.tp100-progress'); expect(css).not.toContain('.tp100-track'); expect(css).not.toContain('.tp100-tick{'); expect(css).toContain('@keyframes tp100-count-tick');
  });
  it('T12 opens the global tile and deep link as a collection and consumes once', async () => {
    vi.doMock('@/features/top100-collection/Top100CollectionPage', () => ({ default: ({ slug }: { slug: string }) => <div data-collection-page data-slug={slug} /> }));
    const { HonoursSection } = await import('@/features/honours/HonoursSection');
    const consumed = vi.fn();
    const section = (intent: { kind: string; scope: string } | null) => <MemoryRouter><HonoursSection userId="owner" isSelf onConnect={vi.fn()} intent={intent} onIntentConsumed={consumed} /></MemoryRouter>;
    render(section(null)); press(q('[data-honour-tile="top100:global"]')!); expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('global'); cleanup();
    const view = render(section({ kind: 'top100', scope: 'global' })); await waitFor(() => expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('global')); expect(consumed).toHaveBeenCalledTimes(1); view.rerender(section({ kind: 'top100', scope: 'global' })); expect(consumed).toHaveBeenCalledTimes(1); vi.doUnmock('@/features/top100-collection/Top100CollectionPage');
  });
});
