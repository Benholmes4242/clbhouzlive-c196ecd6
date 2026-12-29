/** Brief 265 — USA collection, Hawaii projection and shared entrypoints. */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import { HonoursSection } from '@/features/honours/HonoursSection';
import { listDisplayName, isCollectionTop100Honour, projectUsaPoint, type CollectionPayload } from '@/features/top100-collection/collectionRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('@/features/honours/useHonours', () => ({ useMemberHonours: () => ({ isPending: false, data: { visible: true, own: true, connected: true, honours: [{ kind: 'top100', scope_key: 'usa', label: 'USA Top 100', value: 30, tier: 'bronze', bronze: 25, silver: 50, gold: 75, next_tier: null, next_at: null, holders: 4, rarity_pct: 10 }] } }) }));
vi.mock('@/features/honours/useTitles', () => ({ useMemberTitles: () => ({ isPending: false, data: { visible: true, own: true, year: 2026, first_year: 2026, racing: true, awarded_on: null, minimum_county: null, minimum_top100: null, held: [], races: [], top100_progress: [{ scope_key: 'usa', label: 'USA Top 100', value: 30, tier: 'bronze', bronze: 25 }] } }) }));
vi.mock('@/features/honours/HonourSheet', () => ({ HonourSheet: () => <div data-honour-sheet /> }));
vi.mock('@/features/titles/TitlesBlock', () => ({ TitlesBlock: () => null, TitlesShell: () => null, Top100Lists: ({ onOpen }: { onOpen: (row: { scope_key: string; label: string; value: number; tier: string; bronze: number }) => void }) => <button data-testid="list-usa" onClick={() => onOpen({ scope_key: 'usa', label: 'USA Top 100', value: 30, tier: 'bronze', bronze: 25 })}>USA list</button> }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => Promise.resolve() } }));

const MAP_URL = 'https://ybxkehyomcakqjvuhnna.supabase.co/storage/v1/object/public/course-logos/maps/usa.svg';
const q = (selector: string) => document.querySelector<HTMLElement>(selector);
const qa = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const press = (element: Element) => act(() => {
  for (const type of ['pointerdown', 'pointerup']) element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }));
});
function payload(over: Partial<CollectionPayload> = {}): CollectionPayload {
  return {
    visible: true, own: true, list: { slug: 'usa', name: 'Ignored' }, holder: { name: 'Owner', avatar_url: null }, total: 100, collected: 2, since: '2026-01-02',
    latest: { course_id: 'nanea', short_name: 'Nanea', date: '2026-12-28' }, tier: null, bronze: 25, silver: 50, gold: 75,
    nations: [{ nation: 'New York', total: 15, collected: 0 }, { nation: 'Massachusetts', total: 5, collected: 0 }, { nation: 'Hawaii', total: 1, collected: 1 }],
    courses: [
      { course_id: 'pine', rank: 1, name: 'Pine Valley Golf Club', short_name: 'Pine Valley', logo_url: null, lat: 39.79198, lng: -74.9721565, nation: 'New Jersey', collected: true, date: '2026-01-02', how: 'played' },
      { course_id: 'nanea', rank: 33, name: 'Nanea Golf Club', short_name: 'Nanea', logo_url: null, lat: 19.785204, lng: -155.9620138, nation: 'Hawaii', collected: true, date: '2026-12-28', how: 'played' },
      { course_id: 'seminole', rank: 11, name: 'Seminole Golf Club', short_name: 'Seminole', logo_url: null, lat: 26.8628065, lng: -80.0513119, nation: 'Florida', collected: false, date: null, how: null },
    ], intro_seen: true, new_course_ids: [], ...over,
  };
}
function provider(node: React.ReactNode) {
  return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>;
}
function mockRead(data = payload(), pending = false) {
  rpc.mockImplementation((name: string) => pending ? new Promise(() => {}) : Promise.resolve({ data: name === 'get_top100_collection' ? data : {}, error: null }));
}
function mount(slug = 'usa', data = payload(), pending = false) {
  mockRead(data, pending);
  return render(provider(<Top100CollectionPage userId="owner" own slug={slug} onClose={vi.fn()} />));
}
const ready = (slug = 'usa') => screen.findByRole('heading', { name: new RegExp(`^${listDisplayName(slug)}$`) });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Brief 265', () => {
  it('T1 resolves USA and routes all four collection scopes, not unknown lists', () => {
    expect(listDisplayName('usa')).toBe('USA Top 100');
    for (const scope of ['gb-i', 'global', 'europe', 'usa']) expect(isCollectionTop100Honour('top100', scope)).toBe(true);
    expect(isCollectionTop100Honour('top100', 'unknown-list')).toBe(false);
  });
  it('T2 projects mainland and Hawaii points and rejects missing coordinates', () => {
    const pine = projectUsaPoint(39.79198, -74.9721565)!;
    expect(pine.x).toBeCloseTo(300.00, 2); expect(pine.y).toBeCloseTo(73.84, 2);
    const nanea = projectUsaPoint(19.785204, -155.9620138)!;
    expect(nanea.x).toBeCloseTo(42.68, 2); expect(nanea.y).toBeCloseTo(180.17, 2);
    const seminole = projectUsaPoint(26.8628065, -80.0513119)!;
    expect(seminole.x).toBeCloseTo(269.66, 2); expect(seminole.y).toBeCloseTo(171.18, 2);
    expect(projectUsaPoint(null, 1)).toBeNull(); expect(projectUsaPoint(1, null)).toBeNull();
  });
  it('T3 renders the world header, USA map geometry, dot sizes and title page', async () => {
    mount(); await ready();
    expect(q('.tp100-wrow')).not.toBeNull(); expect(qa('[data-collection-map]')).toHaveLength(1);
    expect(q('[data-collection-map]')).toHaveClass('tp100-wmap', 'tp100-wmap-usa');
    expect(q('[data-collection-map] svg')).toHaveAttribute('viewBox', '0 0 350 190.5');
    expect(q('[data-collection-map] image')).toHaveAttribute('href', MAP_URL);
    expect(q('[data-collection-map] image')).toHaveAttribute('width', '350'); expect(q('[data-collection-map] image')).toHaveAttribute('height', '190.5');
    expect(q('[data-collection-map] image')).toHaveAttribute('x', '0'); expect(q('[data-collection-map] image')).toHaveAttribute('y', '0');
    expect(q('.tp100-dot-on')).toHaveAttribute('r', '3'); expect(q('.tp100-dot-off')).toHaveAttribute('r', '2.1');
    expect(q('.tp100-title')?.textContent).toBe('USA Top 100');
    cleanup(); mount('usa', payload({ intro_seen: false }));
    await screen.findByRole('button', { name: /^Start collecting$/ }); expect(q('.tp100-intro-title')?.textContent).toBe('USATop 100');
  });
  it('T4 renders states unchanged and in payload order', async () => {
    mount(); await ready();
    expect(qa('[data-collection-nations] .tp100-nation')).toHaveLength(4); /* Brief 268: All leads the rail. */ 
    expect(qa('[data-collection-nations] label').map(el => el.textContent)).toEqual(['All', 'New York', 'Massachusetts', 'Hawaii']);
  });
  it('T5 uses the USA skeleton aspect while preserving the global skeleton', () => {
    mount('usa', payload(), true);
    expect(q('[data-collection-skeleton]')).toHaveAttribute('data-collection-skeleton-layout', 'world');
    expect(q('[data-collection-skeleton-map]')?.style.aspectRatio).toBe('350 / 190.5');
    cleanup(); mount('global', payload(), true);
    expect(q('[data-collection-skeleton-map]')?.style.aspectRatio).toBe('350 / 120');
  });
  it('T6 opens the USA tile, list row and one-shot intent as the real collection', async () => {
    const props = { userId: 'owner', isSelf: true, onConnect: vi.fn() };
    mockRead(); render(provider(<HonoursSection {...props} />)); press(q('[data-honour-tile="top100:usa"]')!); await ready();
    expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'usa' }); expect(q('[data-honour-sheet]')).toBeNull();
    cleanup(); vi.clearAllMocks(); mockRead(); render(provider(<HonoursSection {...props} />)); press(q('[data-top100-course-tile="usa"]')!); await ready();
    expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'usa' }); expect(q('[data-honour-sheet]')).toBeNull();
    cleanup(); vi.clearAllMocks(); mockRead(); const consumed = vi.fn();
    const section = () => provider(<HonoursSection {...props} intent={{ kind: 'top100', scope: 'usa' }} onIntentConsumed={consumed} />);
    const view = render(section()); await ready();
    expect(rpc).toHaveBeenCalledWith('get_top100_collection', { p_user_id: 'owner', p_list_slug: 'usa' }); expect(q('[data-honour-sheet]')).toBeNull();
    await waitFor(() => expect(consumed).toHaveBeenCalledTimes(1)); view.rerender(section()); expect(consumed).toHaveBeenCalledTimes(1);
  });
  it('T7 preserves Worldwide, Europe and GB&I map geometry and dot sizes', async () => {
    for (const [slug, viewBox, width, height, on, off] of [
      ['global', '0 0 350 120', '350', '120', '1.9', '1.25'],
      ['europe', '0 0 100 77.8', '100', '77.8', '1.25', '0.75'], /* Brief 274: the soft-edged Europe outline */
      ['gb-i', '-1 -1 76.3 91', '76.3', '91', '1.25', '0.75'],
    ]) {
      mount(slug); await ready(slug);
      expect(q('[data-collection-map] svg')).toHaveAttribute('viewBox', viewBox);
      expect(q('[data-collection-map] image')).toHaveAttribute('width', width); expect(q('[data-collection-map] image')).toHaveAttribute('height', height);
      expect(q('.tp100-dot-on')).toHaveAttribute('r', on); expect(q('.tp100-dot-off')).toHaveAttribute('r', off);
      expect(q('[data-collection-map]')).not.toHaveClass('tp100-wmap-usa'); cleanup();
    }
  });
});