/** Brief 264 — Europe collection and ordered country rails; no live reads. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import { HonoursSection } from '@/features/honours/HonoursSection';
import { listDisplayName, isCollectionTop100Honour, projectEuropePoint, type CollectionPayload } from '@/features/top100-collection/collectionRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('@/features/honours/useHonours', () => ({ useMemberHonours: () => ({ isPending: false, data: { visible: true, own: true, connected: true, honours: ['europe', 'usa'].map(scope => ({ kind: 'top100', scope_key: scope, label: scope, value: 30, tier: 'bronze', bronze: 25, silver: 50, gold: 75, next_tier: null, next_at: null, holders: 4, rarity_pct: 10 })) } }) }));
vi.mock('@/features/honours/useTitles', () => ({ useMemberTitles: () => ({ isPending: false, data: null }) }));
vi.mock('@/features/honours/HonourSheet', () => ({ HonourSheet: ({ scope }: { scope: string }) => <div data-honour-sheet data-scope={scope} /> }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => Promise.resolve() } }));

const names = ['France', 'Spain', 'Italy', 'Portugal', 'Netherlands', 'Sweden', 'Denmark', 'Germany', 'Belgium', 'Turkey', 'Austria', 'Bulgaria', 'Estonia', 'Finland', 'Greece', 'Iceland', 'Norway', 'Slovenia', 'Switzerland'];
const totals = [18, 15, 11, 11, 9, 8, 6, 6, 5, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const q = (selector: string) => document.querySelector<HTMLElement>(selector);
const qa = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const press = (element: Element) => act(() => {
  for (const type of ['pointerdown', 'pointerup']) element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }));
});
function payload(over: Partial<CollectionPayload> = {}): CollectionPayload {
  return {
    visible: true, own: true, list: { slug: 'europe', name: 'Ignored' }, holder: { name: 'Owner', avatar_url: null },
    total: 100, collected: 1, since: '2026-01-02', latest: { course_id: 'course-30', short_name: 'Bled', date: '2026-12-28' },
    tier: null, bronze: 25, silver: 50, gold: 75,
    nations: names.map((nation, index) => ({ nation, total: totals[index], collected: index === 17 ? 1 : 0 })),
    courses: [30, 40].map((rank, index) => ({ course_id: `course-${rank}`, rank, name: index === 0 ? 'Royal Bled' : 'Balaia', short_name: index === 0 ? 'Bled' : 'Balaia', logo_url: null, lat: index === 0 ? 46.3683 : 42.18, lng: index === 0 ? 14.1146 : -8.66, nation: index === 0 ? 'Slovenia' : 'Portugal', collected: index === 0, date: index === 0 ? '2026-12-28' : null, how: 'played' })),
    intro_seen: true, new_course_ids: [], ...over,
  };
}
function provider(node: React.ReactNode) {
  return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>;
}
function mount(data = payload(), pending = false) {
  rpc.mockImplementation((name: string) => pending ? new Promise(() => {}) : Promise.resolve({ data: name === 'get_top100_collection' ? data : {}, error: null }));
  return render(provider(<Top100CollectionPage userId="owner" own slug="europe" onClose={vi.fn()} />));
}
const ready = () => screen.findByRole('heading', { name: /^Europe Top 100$/ });
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });

describe('Brief 264', () => {
  it('T1 resolves Europe and routes only the three collection scopes', () => {
    expect(listDisplayName('europe')).toBe('Europe Top 100');
    for (const scope of ['gb-i', 'global', 'europe']) expect(isCollectionTop100Honour('top100', scope)).toBe(true);
    expect(isCollectionTop100Honour('top100', 'usa')).toBe(true); expect(isCollectionTop100Honour('top100', 'unknown-list')).toBe(false);
  });
  it('T2 projects Europe coordinates and rejects either null coordinate', () => {
    const bled = projectEuropePoint(46.3683, 14.1146)!;
    /* Brief 274: the soft-edged outline, 32°W to 62°E. */ expect(bled.x).toBeCloseTo(49.06); expect(bled.y).toBeCloseTo(46.02);
    const west = projectEuropePoint(42.18, -8.66)!;
    expect(west.x).toBeCloseTo(24.83); expect(west.y).toBeCloseTo(53.26);
    expect(projectEuropePoint(null, 1)).toBeNull(); expect(projectEuropePoint(1, null)).toBeNull();
  });
  it('T3 renders Europe in the stacked header with its map and dot sizes', async () => {
    mount(); await ready();
    expect(q('.tp100-mid')).not.toBeNull(); expect(q('[data-collection-map]')).toHaveClass('tp100-map-europe');
    expect(q('[data-collection-map] svg')).toHaveAttribute('viewBox', '0 0 100 77.8'); /* Brief 274 */
    expect(q('[data-collection-map] image')?.getAttribute('href')).toBe('/maps/top100-europe.svg');
    expect(q('.tp100-dot-on')).toHaveAttribute('r', '1.25'); expect(q('.tp100-dot-off')).toHaveAttribute('r', '0.75');
    expect(q('[data-collection-progress]')).toBeNull();
  });
  it('T4 renders every country in response order with centred count markup', async () => {
    mount(); await ready();
    expect(q('[data-collection-nations]')?.parentElement).toHaveClass('tp100-nrail');
    expect(qa('[data-collection-nations] .tp100-nation')).toHaveLength(20); /* Brief 268: All leads the rail. */ 
    expect(qa('[data-collection-nations] label').map(el => el.textContent)).toEqual(['All', ...names]);
    expect(qa('.tp100-nation-value').map(el => el.textContent).slice(1)).toEqual(totals.map((total, index) => `${index === 17 ? 1 : 0}/${total}`));
  });
  it('T5 retains horizontal no-wrap rail CSS and centred countries', () => {
    const css = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(css).toContain('.tp100-nrail');
    expect(css).toMatch(/\.tp100-nations\{[^}]*overflow-x:auto/); expect(css).toMatch(/\.tp100-nations\{[^}]*flex-wrap:nowrap/);
    expect(css).toMatch(/\.tp100-nation\{[^}]*align-items:center/); expect(css).not.toMatch(/\.tp100-nations\{[^}]*justify-content:space-between/);
  });
  it('T6 uses Europe in the title, intro seen call and new-course spotlight', async () => {
    mount(payload({ intro_seen: false }));
    await screen.findByRole('button', { name: /^Start collecting$/ });
    expect(q('.tp100-intro-title')?.textContent).toBe('EuropeTop 100');
    press(screen.getByRole('button', { name: /^Start collecting$/ }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('mark_top100_seen', { p_list_slug: 'europe', p_course_ids: [], p_intro: true }));
    cleanup(); mount(payload({ new_course_ids: ['course-30'] }));
    await waitFor(() => expect(q('.tp100-spot-sub')?.textContent).toBe('No. 30 · Europe Top 100 · 28 Dec 2026'));
  });
  it('T7 opens Europe earned and one-shot intent entrypoints and USA opens its page too', async () => {
    rpc.mockImplementation((name: string) => Promise.resolve({ data: name === 'get_top100_collection' ? payload() : {}, error: null }));
    const props = { userId: 'owner', isSelf: true, onConnect: vi.fn() };
    render(provider(<HonoursSection {...props} />));
    press(q('[data-honour-tile="top100:europe"]')!); await ready();
    expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'europe' });
    expect(q('[data-honour-sheet]')).toBeNull(); cleanup();
    const consumed = vi.fn();
    const view = render(provider(<HonoursSection {...props} intent={{ kind: 'top100', scope: 'europe' }} onIntentConsumed={consumed} />));
    await ready(); expect(consumed).toHaveBeenCalledTimes(1);
    view.rerender(provider(<HonoursSection {...props} intent={{ kind: 'top100', scope: 'europe' }} onIntentConsumed={consumed} />));
    expect(consumed).toHaveBeenCalledTimes(1); cleanup();
    render(provider(<HonoursSection {...props} />)); press(q('[data-honour-tile="top100:usa"]')!);
    await screen.findByRole('heading', { name: /^USA Top 100$/ });
    expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'usa' }); expect(q('[data-honour-sheet]')).toBeNull();
  });
  it('T8 keeps Europe skeleton gbi with a 220 by 171 map and wrapped countries', () => {
    mount(payload(), true);
    expect(q('[data-collection-skeleton]')).toHaveAttribute('data-collection-skeleton-layout', 'gbi');
    expect(q('[data-collection-skeleton-map]')?.style.width).toBe('220px'); expect(q('[data-collection-skeleton-map]')?.style.height).toBe('171px'); /* Brief 274 */
    expect(qa('.tp100-nrail .tp100-nations .tp100-nation')).toHaveLength(5);
  });
});