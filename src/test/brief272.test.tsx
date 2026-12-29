/** Brief 272 — someone else's Top 100 lists show from one stamp, and ?top100=1 scrolls to the row. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  rpc: vi.fn(),
  answers: {} as Record<string, unknown>,
  track: vi.fn(),
  share: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'in', 'eq', 'neq', 'not', 'or', 'lte', 'order', 'limit', 'update', 'insert']) chain[k] = () => chain;
  chain.maybeSingle = () => Promise.resolve({ data: null, error: null });
  chain.single = () => Promise.resolve({ data: null, error: null });
  chain.then = (r: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(r);
  return {
    SUPABASE_URL: 'https://example.supabase.co',
    supabase: {
      from: () => chain,
      rpc: (...a: unknown[]) => h.rpc(...a),
      auth: { getSession: () => Promise.resolve({ data: { session: null }, error: null }), getUser: () => Promise.resolve({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      channel: () => ({ on() { return this; }, subscribe() { return this; } }),
      removeChannel: () => Promise.resolve(),
    },
  };
});
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: (...a: unknown[]) => { h.track(...a); return Promise.resolve(); }, notifications: { clicked: vi.fn() } } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));

import { HonoursSection } from '@/features/honours/HonoursSection';
import type { HonourRow, MemberHonours } from '@/features/honours/honourTypes';

const top = (scope: string, value: number, tier: HonourRow['tier']): HonourRow => ({ kind: 'top100', scope_key: scope, label: `Top 100 · ${scope}`, value, tier, bronze: 25, silver: 50, gold: 75, next_tier: null, next_at: null, holders: 4, rarity_pct: 10 });
const visitor = (rows: HonourRow[]): MemberHonours => ({ visible: true, own: false, connected: true, honours: rows });
const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={['/u/friend']}>{node}</MemoryRouter></QueryClientProvider>);
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
beforeEach(() => {
  h.answers = {};
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => { const v = h.answers[name]; return v instanceof Promise ? v : Promise.resolve({ data: v ?? null, error: null }); });
});
afterEach(cleanup);

describe('Brief 272 visitors', () => {
  it('T1 someone else\'s lists show from one stamp, even with no honours at all', async () => {
    h.answers.get_member_honours = visitor([]);
    h.answers.get_top100_list_counts = [{ scope_key: 'gb-i', label: 'GB&I Top 100', value: 3 }, { scope_key: 'europe', label: 'Europe Top 100', value: 1 }];
    mount(<HonoursSection userId="friend" isSelf={false} onConnect={vi.fn()} />);
    await waitFor(() => expect(q('[data-top100-courses="visitor"]')).not.toBeNull());
    expect(qa('[data-top100-course-tile]').map((t) => [t.getAttribute('data-top100-course-tile'), t.querySelector('.t100c-name')!.textContent, t.querySelector('.t100c-n')!.textContent]))
      .toEqual([['gb-i', 'GB&I', '3/100'], ['europe', 'Europe', '1/100']]);
    expect(h.rpc).toHaveBeenCalledWith('get_top100_list_counts', { p_user_id: 'friend' });
    expect(q('[data-top100-waiting]')).toBeNull();
    expect(q('[data-top100-courses-note]')).toBeNull();
  });
  it('T2 a tap opens that list\'s collection, though no honour row exists for it', async () => {
    h.answers.get_member_honours = visitor([]);
    h.answers.get_top100_list_counts = [{ scope_key: 'gb-i', label: 'GB&I Top 100', value: 3 }];
    h.answers.get_top100_collection = new Promise(() => {});
    mount(<HonoursSection userId="friend" isSelf={false} onConnect={vi.fn()} />);
    await waitFor(() => expect(q('[data-top100-course-tile="gb-i"]')).not.toBeNull());
    press(q('[data-top100-course-tile="gb-i"]')!);
    await waitFor(() => expect(q('[data-top100-collection]')).not.toBeNull());
  });
  it('T3 with no stamps anywhere and nothing else, no section', async () => {
    h.answers.get_member_honours = visitor([]);
    h.answers.get_top100_list_counts = [];
    mount(<HonoursSection userId="friend" isSelf={false} onConnect={vi.fn()} />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_top100_list_counts', { p_user_id: 'friend' }));
    await act(async () => { await Promise.resolve(); });
    expect(q('[data-top100-courses]')).toBeNull();
  });
  it('T4 if the counts read fails, the earned lists still show from honours', async () => {
    h.answers.get_member_honours = visitor([top('gb-i', 27, 'bronze')]);
    h.answers.get_top100_list_counts = null;
    mount(<HonoursSection userId="friend" isSelf={false} onConnect={vi.fn()} />);
    await waitFor(() => expect(q('[data-top100-course-tile="gb-i"]')).not.toBeNull());
    expect(q('[data-top100-course-tile="gb-i"] .t100c-n')!.textContent).toBe('27/100');
  });
  it('T5 your own profile never reads the visitor counts', async () => {
    h.answers.get_member_honours = { visible: true, own: true, connected: true, honours: [] };
    mount(<HonoursSection userId="me" isSelf onConnect={vi.fn()} />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_member_honours', expect.anything()));
    await act(async () => { await Promise.resolve(); });
    expect(h.rpc.mock.calls.some((c) => c[0] === 'get_top100_list_counts')).toBe(false);
  });
});

describe('Brief 272 link', () => {
  it('T6 ?top100=1 scrolls the Top 100 courses row into view once it has drawn, then drops the param', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8');
    expect(page).toContain("if (searchParams.get('top100') !== '1') return;");
    expect(page).toContain(`document.querySelector('[data-top100-courses="own"], [data-top100-courses="visitor"]')`);
    expect(page).toContain("row.scrollIntoView?.({ block: 'center', behavior: 'smooth' });");
    expect(page).toContain("next.delete('top100');");
  });
});
