/** Brief 259 — only the GB&I honour entrypoint changes destination. */
import React from 'react';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HonoursSection } from '@/features/honours/HonoursSection';
import type { HonourRow, MemberHonours } from '@/features/honours/honourTypes';
import type { MemberTitles, Top100Progress } from '@/features/honours/titleTypes';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({
  honours: null as MemberHonours | null,
  titles: null as MemberTitles | null,
  track: vi.fn(),
}));
vi.mock('@/features/honours/useHonours', () => ({ useMemberHonours: () => ({ data: h.honours, isPending: false }) }));
vi.mock('@/features/honours/useTitles', () => ({ useMemberTitles: () => ({ data: h.titles, isPending: false }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...args: unknown[]) => { h.track(...args); return Promise.resolve(); } } }));
vi.mock('@/features/top100-collection/Top100CollectionPage', () => ({ default: ({ own, slug }: { own: boolean; slug?: string }) => <div data-collection-page data-own={own} data-slug={slug} /> }));
vi.mock('@/features/honours/HonourSheet', () => ({ HonourSheet: ({ kind, scope }: { kind: string; scope: string }) => <div data-honour-sheet data-kind={kind} data-scope={scope} /> }));
vi.mock('@/features/titles/TitleSheet', () => ({ TitleSheet: () => null }));
vi.mock('@/features/titles/TitlesBlock', () => ({
  TitlesBlock: () => null,
  TitlesShell: () => null,
  Top100Lists: ({ rows, onOpen }: { rows: Top100Progress[]; onOpen: (row: Top100Progress) => void }) => <div>{rows.map((row) => <button key={row.scope_key} data-testid={`list-${row.scope_key}`} onClick={() => onOpen(row)}>{row.label}</button>)}</div>,
}));

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const q = (selector: string) => document.querySelector<HTMLElement>(selector);

function row(kind: string, scope = ''): HonourRow {
  return { kind, scope_key: scope, label: kind === 'top100' ? `Top 100 · ${scope}` : 'Courses played', value: 5, tier: 'bronze', bronze: 25, silver: 50, gold: 75, next_tier: null, next_at: null, holders: 4, rarity_pct: 10 };
}
function honours(rows: HonourRow[]): MemberHonours {
  return { visible: true, own: true, connected: true, honours: rows };
}
function titles(rows: Top100Progress[]): MemberTitles {
  return { visible: true, own: true, year: 2026, first_year: 2026, racing: true, awarded_on: null, minimum_county: null, minimum_top100: null, held: [], races: [], top100_progress: rows };
}
function list(scope: string): Top100Progress {
  return { scope_key: scope, label: `Top 100 · ${scope}`, value: 5, tier: 'bronze', bronze: 25 };
}
function mount(intent: { kind: string; scope: string } | null = null) {
  const consumed = vi.fn();
  const view = render(<MemoryRouter><HonoursSection userId="member-1" isSelf onConnect={vi.fn()} intent={intent} onIntentConsumed={consumed} /></MemoryRouter>);
  return { ...view, consumed };
}

beforeEach(() => {
  h.honours = honours([row('top100', 'gb-i'), row('top100', 'global'), row('top100', 'europe'), row('top100', 'usa'), row('courses_played')]);
  h.titles = titles([list('gb-i'), list('global'), list('europe'), list('usa')]);
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Brief 259 honour entry routing', () => {
  it('opens the GB&I earned tile as the full-screen page', () => {
    mount();
    press(q('[data-honour-tile="top100:gb-i"]')!);
    expect(q('[data-collection-page]')).not.toBeNull();
    expect(q('[data-honour-sheet]')).toBeNull();
  });
  it.each(['usa'])('opens the %s earned tile as the full-screen page', (scope) => {
    mount();
    press(q(`[data-honour-tile="top100:${scope}"]`)!);
    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('usa');
    expect(q('[data-honour-sheet]')).toBeNull();
  });
  it('keeps other honour kinds in HonourSheet', () => {
    mount();
    press(q('[data-honour-tile="courses_played"]')!);
    expect(q('[data-collection-page]')).toBeNull();
    expect(q('[data-honour-sheet]')?.getAttribute('data-kind')).toBe('courses_played');
  });
  it('routes the GB&I, global, europe and usa list rows to the page', () => {
    mount();
    fireEvent.click(document.querySelector('[data-testid="list-gb-i"]')!);
    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('gb-i');
    cleanup();
    mount();
    fireEvent.click(document.querySelector('[data-testid="list-global"]')!);
    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('global');
    expect(q('[data-honour-sheet]')).toBeNull();
    cleanup();
    mount();
    fireEvent.click(document.querySelector('[data-testid="list-europe"]')!);
    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('europe');
    expect(q('[data-honour-sheet]')).toBeNull();
    cleanup();
    mount();
    fireEvent.click(document.querySelector('[data-testid="list-usa"]')!);
    expect(q('[data-collection-page]')?.getAttribute('data-slug')).toBe('usa');
    expect(q('[data-honour-sheet]')).toBeNull();
  });
  it('opens ?honour=top100:gb-i as the page and consumes the intent', async () => {
    const { consumed } = mount({ kind: 'top100', scope: 'gb-i' });
    await waitFor(() => expect(q('[data-collection-page]')).not.toBeNull());
    expect(consumed).toHaveBeenCalledTimes(1);
    expect(q('[data-honour-sheet]')).toBeNull();
  });
  it('opens ?honour=top100:usa as the page and consumes the intent', async () => {
    const { consumed } = mount({ kind: 'top100', scope: 'usa' });
    await waitFor(() => expect(q('[data-collection-page]')).not.toBeNull());
    expect(consumed).toHaveBeenCalledTimes(1);
    expect(q('[data-honour-sheet]')).toBeNull();
  });
});
