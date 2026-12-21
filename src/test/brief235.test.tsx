/** Brief 235 — Honours Phase 4: yearly titles and Top 100 progress. Every
 *  state in the signed-off mock, against fixture reads. */
import React from 'react';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({ rpc: vi.fn(), answers: {} as Record<string, unknown>, track: vi.fn(), user: { id: 'me' } as { id: string } | null }));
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
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.user }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));

import { HonoursSection } from '@/features/honours/HonoursSection';
import { HonourEarnedGate } from '@/features/honours/HonourEarnedGate';
import { HonourMedal } from '@/features/honours/HonourMedal';
import { TitleSheet } from '@/features/titles/TitleSheet';
import { parseTitleParam, titleProfileLink, ordinal, numberWord, raceLine, enteringLine, titlesPlan } from '@/features/titles/titleRules';
import type { HonourRow, MemberHonours } from '@/features/honours/honourTypes';
import type { MemberTitles, TitleDetail, TitleRace, TitleStanding, UnseenTitle } from '@/features/honours/titleTypes';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { resolveKind, TITLE_NOTIF_TYPES } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';

/* Minimums and thresholds here stand in for what the server sends. */
const BRONZE = 5 * 5;
const hrow = (kind: string, value: number, tier: HonourRow['tier'], extra: Partial<HonourRow> = {}): HonourRow => ({
  kind, scope_key: '', label: kind, value, tier, bronze: 10, silver: 20, gold: 30, next_tier: tier ? 'silver' : 'bronze', next_at: tier ? 20 : 10, holders: 40, rarity_pct: 6, ...extra,
});
const HONOURS: MemberHonours = { visible: true, own: true, connected: true, honours: [
  hrow('courses_played', 58, 'silver', { label: 'Courses played' }),
  hrow('top100', 27, 'bronze', { label: 'Top 100 · GB&I', scope_key: 'gb-i' }),
] };
const race = (over: Partial<TitleRace>): TitleRace => ({
  kind: 'county', scope_key: 'kent', label: 'Kent', position: 1, courses: 6, qualified: true, minimum: 3, leader_courses: 6, gap: null, lead_by: 1, second_courses: 5, to_qualify: 0, anyone_qualified: true, ...over,
});
const KENT = race({});
const GBI = race({ kind: 'top100', scope_key: 'gb-i', label: 'GB&I Top 100', position: 2, courses: 7, minimum: 5, leader_courses: 9, gap: 2 });
const SURREY = race({ scope_key: 'surrey', label: 'Surrey', position: 4, courses: 2, qualified: false, leader_courses: 2, gap: 0, to_qualify: 1, anyone_qualified: false });
const titles = (over: Partial<MemberTitles> = {}): MemberTitles => ({
  visible: true, own: true, year: 2027, first_year: 2027, racing: true, awarded_on: '2027-12-31', minimum_county: 3, minimum_top100: 5,
  held: [], races: [KENT, GBI, SURREY],
  top100_progress: [
    { scope_key: 'global', label: 'Worldwide', value: 8, tier: null, bronze: BRONZE },
    { scope_key: 'gb-i', label: 'GB&I', value: 27, tier: 'bronze', bronze: BRONZE },
    { scope_key: 'europe', label: 'Continental Europe', value: 4, tier: null, bronze: BRONZE },
    { scope_key: 'usa', label: 'USA', value: 0, tier: null, bronze: BRONZE },
  ], ...over,
});
const stand = (position: number, name: string, courses: number, over: Partial<TitleStanding> = {}): TitleStanding => ({ position, courses, helpful: 0, is_you: false, user_id: `u${position}`, name, level_above: false, ...over });
const detail = (over: Partial<TitleDetail> = {}): TitleDetail => ({
  found: true, kind: 'top100', scope_key: 'gb-i', label: 'GB&I Top 100', year: 2027, awarded: false, awarded_on: '2027-12-31', minimum: 5, qualified_count: 5, leader_courses: 9,
  standings: [stand(1, 'Harriet W', 9), stand(2, 'Ben H', 7, { is_you: true, user_id: 'me' }), stand(3, 'Owen P', 7, { level_above: true }), stand(4, 'A member', 5, { user_id: null }), stand(5, 'Callum D', 5)],
  you: { position: 2, courses: 7, qualified: true, gap: 2, to_qualify: 0 }, ...over,
});

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const Where: React.FC = () => { const l = useLocation(); return <span data-testid="where">{l.pathname + l.search}</span>; };
function mount(node: React.ReactNode, path = '/profile') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}>{node}<Where /></MemoryRouter></QueryClientProvider>);
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const text = (sel: string) => q(sel)?.textContent ?? null;
const lines = () => qa('[data-title-row]').map((r) => [r.querySelector('b')!.textContent, r.querySelector('.tt-line')!.textContent]);

beforeEach(() => {
  h.answers = {};
  h.user = { id: 'me' };
  h.track.mockClear();
  h.rpc.mockReset();
  h.rpc.mockImplementation((name: string) => {
    const value = h.answers[name];
    if (value instanceof Promise) return value;
    return Promise.resolve({ data: value ?? null, error: null });
  });
});
afterEach(() => { cleanup(); });

async function section(t: MemberTitles | null, props: Partial<React.ComponentProps<typeof HonoursSection>> = {}, honours: MemberHonours | null = HONOURS) {
  h.answers.get_member_honours = honours;
  h.answers.get_member_titles = t;
  const view = mount(<HonoursSection userId="owner" isSelf onConnect={vi.fn()} {...props} />);
  await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('get_member_titles', { p_user_id: 'owner' }));
  await waitFor(() => expect(q('[data-honours="loading"]')).toBeNull());
  return view;
}
async function sheet(d: TitleDetail | null) {
  h.answers.get_title_detail = d;
  const onClose = vi.fn();
  mount(<TitleSheet kind={d?.kind ?? 'county'} scope={d?.scope_key ?? 'kent'} year={d?.year ?? 2027} onClose={onClose} />);
  if (d) await waitFor(() => expect(q('[data-title-rule]')).not.toBeNull());
  return onClose;
}

describe('Brief 235 §5 the title medal', () => {
  it('draws the rosette exactly as the mock', () => {
    render(<HonourMedal kind="title" tier="gold" size={34} />);
    const svg = q('[data-honour-medal="title"] svg')!;
    expect(svg.querySelector('circle')!.getAttribute('cx')).toBe('12');
    expect(svg.querySelector('circle')!.getAttribute('cy')).toBe('9');
    expect(svg.querySelector('circle')!.getAttribute('r')).toBe('5.5');
    expect(Array.from(svg.querySelectorAll('path')).map((p) => p.getAttribute('d'))).toEqual([
      'M8.6 13.4L7 21l5-2.6 5 2.6-1.6-7.6',
      'M12 6.6l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z',
    ]);
    expect(svg.getAttribute('stroke')).toBe(MEDAL_GOLD);
  });
  it('text draws the figure in the tone instead of the glyph, locked without the padlock', () => {
    for (const [size, px, figure] of [[34, '10px', '2'], [40, '12px', '2'], [64, '19px', '2nd']] as const) {
      const view = render(<HonourMedal kind="title" tier="gold" size={size} locked text={figure} />);
      const medal = q('[data-honour-medal="title"]')!;
      expect(medal.classList.contains('is-locked')).toBe(true);
      expect(medal.querySelector('svg')).toBeNull();
      expect(medal.querySelector('.hon-mlock')).toBeNull();
      const t = medal.querySelector<HTMLElement>('[data-honour-medal-text]')!;
      expect(t.textContent).toBe(figure);
      expect(t.style.fontSize).toBe(px);
      expect(t.style.color).not.toBe('');
      view.unmount();
    }
  });
  it('an existing medal is unchanged: glyph, and the padlock when locked', () => {
    render(<HonourMedal kind="eagles" tier="silver" size={34} locked />);
    expect(q('[data-honour-medal="eagles"] svg')).not.toBeNull();
    expect(q('.hon-mlock')).not.toBeNull();
    expect(q('[data-honour-medal-text]')).toBeNull();
  });
});

describe('Brief 235 §1 the Honours section', () => {
  it('(part 1) own during the year: Top 100 lists not yet earned, then every race with your place', async () => {
    await section(titles());
    const lists = qa('[data-honour-top100-list]');
    expect(lists.map((r) => r.getAttribute('data-honour-top100-list'))).toEqual(['global', 'europe', 'usa']);
    expect(lists.map((r) => r.querySelector('.hon-nline')!.textContent)).toEqual(['8 of 25 · 17 to bronze', '4 of 25 · 21 to bronze', '0 of 25 · none yet']);
    expect(lists.map((r) => r.querySelector('b')!.textContent)).toEqual(['Worldwide', 'Continental Europe', 'USA']);
    expect(lists[0].querySelector('.hon-bar i')!.getAttribute('style')).toContain('32%');
    const medal = lists[0].querySelector('[data-honour-medal="top100"]')!;
    expect(medal.getAttribute('data-tier')).toBe('bronze');
    expect(medal.getAttribute('data-locked')).toBe('true');
    expect(text('[data-honours-top100-lists] .ov48-kicker')).toBe('Top 100 lists');

    expect(text('[data-titles-kicker]')).toBe('Titles · 2027');
    expect(text('[data-titles-right]')).toBe('Awarded 31 Dec');
    expect(lines()).toEqual([
      ['Top reviewer · Kent', 'Leading · 6 Kent courses · 1 ahead'],
      ['Top reviewer · GB&I Top 100', '2nd · 7 courses · 2 behind the leader'],
      ['Top reviewer · Surrey', '4th · 2 courses · needs 3 to qualify'],
    ]);
    const rows = qa('[data-title-row]');
    expect(rows.map((r) => r.getAttribute('data-title-state'))).toEqual(['leading', 'racing', 'racing']);
    expect(rows[0].querySelector('[data-honour-medal="title"]')!.getAttribute('data-locked')).toBeNull();
    expect(rows[0].querySelector('[data-honour-medal="title"] svg')).not.toBeNull();
    expect(rows[1].querySelector('[data-honour-medal-text]')!.textContent).toBe('2');
    expect(rows[2].querySelector('[data-honour-medal-text]')!.textContent).toBe('4');
    expect(rows[1].querySelector('[data-honour-medal="title"]')!.getAttribute('data-locked')).toBe('true');
    /* Order: grid, lists, titles, all inside the one section. */
    const order = qa('[data-honours] .hon-sec > *').map((n) => (n.hasAttribute('data-honours-grid') ? 'grid' : n.hasAttribute('data-honours-top100-lists') ? 'lists' : n.hasAttribute('data-titles') ? 'titles' : 'other'));
    expect(order.filter((x) => x !== 'other')).toEqual(['grid', 'lists', 'titles']);
  });
  it('leading and level reads "level, ahead on helpful votes"; a lone course is singular', () => {
    expect(raceLine(race({ lead_by: 0 }))).toBe('Leading · 6 Kent courses · level, ahead on helpful votes');
    expect(raceLine(race({ kind: 'top100', label: 'GB&I Top 100', courses: 9, lead_by: 3 }))).toBe('Leading · 9 courses · 3 ahead');
    /* Follow-up: the lead is lead_by alone; gap is never read for a leader, and an empty lead_by prints no tail. */
    expect(raceLine(race({ lead_by: null, gap: 4 }))).toBe('Leading · 6 Kent courses');
    expect(raceLine(race({ lead_by: undefined, gap: 0 }))).toBe('Leading · 6 Kent courses');
    expect(raceLine(race({ position: 3, courses: 1, gap: 1 }))).toBe('3rd · 1 course · 1 behind the leader');
    expect(raceLine(race({ position: null, qualified: false, courses: 2 }))).toBe('— · 2 courses · needs 3 to qualify');
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 103].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '103rd']);
  });
  it('the Top 100 lists block is hidden when every list is earned', async () => {
    await section(titles({ top100_progress: titles().top100_progress.map((p) => ({ ...p, tier: 'bronze' })) }));
    expect(q('[data-honours-top100-lists]')).toBeNull();
    expect(q('[data-titles]')).not.toBeNull();
  });
  it('(part 2) own after a win: Titles, "1 held", the held row with its year, then "{year} · So far" above the races', async () => {
    await section(titles({ year: 2028, held: [{ year: 2027, kind: 'county', scope_key: 'kent', label: 'Kent', courses: 14 }], races: [race({ position: 3, courses: 1, gap: 1 })] }));
    expect(text('[data-titles-kicker]')).toBe('Titles');
    expect(text('[data-titles-right]')).toBe('1 held');
    expect(lines()).toEqual([['Top reviewer · Kent', '2027'], ['Top reviewer · Kent', '3rd · 1 course · 1 behind the leader']]);
    expect(qa('[data-title-row]').map((r) => r.getAttribute('data-title-row'))).toEqual(['county:kent:2027', 'county:kent:2028']);
    expect(text('[data-titles-so-far] .ov48-kicker')).toBe('2028 · So far');
    expect(q('[data-titles-so-far] [data-title-row="county:kent:2028"]')).not.toBeNull();
    expect(q('[data-title-row="county:kent:2027"] [data-honour-medal="title"]')!.getAttribute('data-locked')).toBeNull();
  });
  it('(part 3) someone else: held titles and a race only while they lead it; no places, no Top 100 progress', async () => {
    await section(titles({ own: false, year: 2028, held: [{ year: 2027, kind: 'county', scope_key: 'kent', label: 'Kent', courses: 14 }],
      races: [race({ kind: 'top100', scope_key: 'gb-i', label: 'GB&I Top 100' }), race({ scope_key: 'surrey', label: 'Surrey', position: 2, gap: 1 })] }),
    { isSelf: false }, { ...HONOURS, own: false });
    expect(q('[data-titles]')!.getAttribute('data-titles')).toBe('visitor');
    expect(lines()).toEqual([['Top reviewer · Kent', '2027'], ['Top reviewer · GB&I Top 100', 'Leading 2028 so far']]);
    expect(q('[data-honours-top100-lists]')).toBeNull();
    expect(q('[data-titles-so-far]')).toBeNull();
    expect(q('[data-honour-medal-text]')).toBeNull();
    expect(q('[data-titles-note]')).toBeNull();
  });
  it('someone else who holds and leads nothing: no Titles block', async () => {
    await section(titles({ own: false, races: [race({ position: 2 })] }), { isSelf: false }, { ...HONOURS, own: false });
    expect(q('[data-honours]')).not.toBeNull();
    expect(q('[data-titles]')).toBeNull();
  });
  it('(part 4) own, not in a race: the one race closest to its minimum, its bar and the note', async () => {
    await section(titles({ races: [
      race({ kind: 'top100', scope_key: 'gb-i', label: 'GB&I Top 100', position: null, courses: 1, qualified: false, minimum: 5, anyone_qualified: true }),
      race({ position: null, courses: 1, qualified: false, anyone_qualified: false }),
    ] }));
    expect(lines()).toEqual([['Top reviewer · Kent', '1 of 3 to enter · nobody has qualified yet']]);
    const row = q('[data-title-row]')!;
    expect(row.getAttribute('data-title-state')).toBe('entering');
    expect(row.querySelector('.hon-bar i')!.getAttribute('style')).toContain('33%');
    expect(row.querySelector('[data-honour-medal="title"] svg')).not.toBeNull();
    expect(row.querySelector('.hon-mlock')).not.toBeNull();
    expect(text('[data-titles-note]')).toBe('Review 3 different courses in one county this year, or 5 on a Top 100 list, and you are in its race.');
    expect(text('[data-titles-right]')).toBe('Awarded 31 Dec');
  });
  it('(part 4) the entering row names how many are in the race when the read sends it', () => {
    const plan = titlesPlan(titles({ races: [race({ position: null, courses: 2, qualified: false, anyone_qualified: true, qualified_count: 4 })] }), true)!;
    expect(plan.races).toHaveLength(1);
    expect(plan.races[0].state).toBe('entering');
    expect(enteringLine(plan.races[0].race)).toBe('2 of 3 to enter · 4 in the race');
    /* Follow-up: a count of 0 keeps "nobody has qualified yet", whatever anyone_qualified says. */
    expect(enteringLine(race({ position: null, courses: 2, qualified: false, anyone_qualified: true, qualified_count: 0 }))).toBe('2 of 3 to enter · nobody has qualified yet');
  });
  it('(part 4) no reviews this year: the note alone', async () => {
    await section(titles({ races: [] }));
    expect(q('[data-titles]')).not.toBeNull();
    expect(qa('[data-title-row]')).toHaveLength(0);
    expect(text('[data-titles-note]')).toBe('Review 3 different courses in one county this year, or 5 on a Top 100 list, and you are in its race.');
  });
  it('before 2027 (racing false) with nothing held: no Titles block, and the Top 100 lists still show', async () => {
    await section(titles({ year: 2026, racing: false, races: [] }));
    expect(q('[data-titles]')).toBeNull();
    expect(q('[data-honours-top100-lists]')).not.toBeNull();
  });
  it('a failed titles read hides the titles surfaces and leaves Honours standing', async () => {
    await section(null);
    expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('earned');
    expect(q('[data-titles]')).toBeNull();
    expect(q('[data-honours-top100-lists]')).toBeNull();
  });
  it('(part 5) loading: both reads start together and the shell stays until both settle; two title row shells', async () => {
    let release: (v: unknown) => void = () => {};
    h.answers.get_member_honours = HONOURS;
    h.answers.get_member_titles = new Promise((r) => { release = r; });
    mount(<HonoursSection userId="owner" isSelf onConnect={vi.fn()} />);
    expect(h.rpc.mock.calls.map((c) => c[0]).sort()).toEqual(['get_member_honours', 'get_member_titles']);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('loading');
    expect(qa('[data-titles="loading"] [data-title-shell]')).toHaveLength(2);
    expect(qa('[data-honour-shell]')).toHaveLength(8);
    await act(async () => { release({ data: titles(), error: null }); });
    await waitFor(() => expect(q('[data-honours]')!.getAttribute('data-honours')).toBe('earned'));
    expect(qa('[data-title-row]')).toHaveLength(3);
  });
  it('every row opens the title sheet and tracks title_row_tap with its state', async () => {
    await section(titles());
    h.answers.get_title_detail = detail();
    press(q('[data-title-row="top100:gb-i:2027"]')!);
    expect(h.track).toHaveBeenCalledWith('title_row_tap', { kind: 'top100', scope: 'gb-i', year: 2027, state: 'racing', own: true });
    await waitFor(() => expect(q('[data-title-sheet="top100:gb-i:2027"]')).not.toBeNull());
    expect(h.rpc).toHaveBeenCalledWith('get_title_detail', { p_kind: 'top100', p_scope_key: 'gb-i', p_year: 2027 });
  });
  it('a pro keeps no Honours section: the existing !proMember rule still guards it', () => {
    const tab = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
    expect(tab).toContain('{showHonours && !proMember && <HonoursSection');
  });
});

describe('Brief 235 §2 the title sheet', () => {
  it('(part 6) live, below first: your place on a locked medal, the gap sentence, top five, rule and button', async () => {
    await sheet(detail());
    expect(text('[data-title-sheet] h3')).toBe('Top reviewer · GB&I Top 100');
    expect(text('[data-title-sub]')).toBe('2027 · awarded 31 December');
    const medal = q('[data-title-sheet] .hon-dhead [data-honour-medal="title"]')!;
    expect(medal.style.width).toBe('64px');
    expect(medal.getAttribute('data-locked')).toBe('true');
    expect(medal.querySelector('[data-honour-medal-text]')!.textContent).toBe('2nd');
    expect(qa('[data-title-progress] .hon-dl > span').map((s) => s.textContent)).toEqual(['You · 7 courses', 'Leader · 9']);
    expect(q('[data-title-progress] .hon-bar.big i')!.getAttribute('style')).toContain('78%');
    expect(text('[data-title-sentence]')).toBe('Two more GB&I Top 100 courses and you draw level. On a tie, the most helpful votes wins.');
    expect(text('[data-title-sheet] .ov48-kicker')).toBe('Standings');
    expect(qa('[data-title-standing]').map((r) => r.querySelector('b')!.textContent)).toEqual(['Harriet W', 'You', 'Owen P', 'A member', 'Callum D']);
    expect(qa('[data-title-standing] .tt-av').map((a) => a.textContent)).toEqual(['H', 'B', 'O', 'A', 'C']);
    expect(text('[data-title-standing="3"] .tt-tie')).toBe('Level · fewer helpful votes');
    expect(qa('.tt-tie')).toHaveLength(1);
    expect(q('[data-title-standing="2"]')!.classList.contains('me')).toBe(true);
    expect(text('[data-title-rule] b')).toBe('How it is won');
    expect(text('[data-title-rule] span')).toBe('The most different GB&I Top 100 courses reviewed in 2027, with written words, not stars alone. At least 5 to qualify. A course counts once, however often you review it. Ties go to the most helpful votes on those reviews, then to whoever got there first.');
    expect(text('[data-title-courses-button]')).toBe('Courses to review');
  });
  it('your own figure is the only orange on the sheet', async () => {
    await sheet(detail());
    expect(qa('.tt-own')).toHaveLength(1);
    expect(q('[data-title-own-figure]')!.textContent).toBe('7');
    const css = readFileSync('src/features/titles/titles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect([...css.matchAll(/([^{}]+)\{[^}]*#F7931E[^}]*\}/gi)].map((m) => m[1].trim())).toEqual(['.tt-fig.tt-own']);
    for (const name of readdirSync('src/features/titles').filter((n) => /\.tsx?$/.test(n))) {
      expect(readFileSync(join('src/features/titles', name), 'utf8'), name).not.toMatch(/#F7931E|247,\s*147,\s*30/i);
    }
  });
  it('a hidden member reads "A member" and is not tappable; others open their profile', async () => {
    const onClose = await sheet(detail());
    expect(q('[data-title-standing="4"]')!.tagName).toBe('DIV');
    expect(q('[data-title-standing="2"]')!.tagName).toBe('DIV');
    expect(q('[data-title-standing="1"]')!.tagName).toBe('BUTTON');
    press(q('[data-title-standing="1"]')!);
    expect(onClose).toHaveBeenCalled();
    await waitFor(() => expect(q('[data-testid="where"]')!.textContent).toBe('/profile/u1'));
  });
  it('live, leading: the gold medal and "You lead by {n}."', async () => {
    await sheet(detail({ standings: [stand(1, 'Ben H', 9, { is_you: true, user_id: 'me' }), stand(2, 'Harriet W', 7)], you: { position: 1, courses: 9, qualified: true, gap: 2, to_qualify: 0 } }));
    const medal = q('[data-title-sheet] .hon-dhead [data-honour-medal="title"]')!;
    expect(medal.getAttribute('data-locked')).toBeNull();
    expect(medal.querySelector('svg')).not.toBeNull();
    expect(text('[data-title-sentence]')).toBe('You lead by 2.');
    expect(q('[data-title-own-figure]')!.textContent).toBe('9');
  });
  it('live, level on courses with first place', async () => {
    await sheet(detail({ leader_courses: 7, you: { position: 2, courses: 7, qualified: true, gap: 0, to_qualify: 0 } }));
    expect(text('[data-title-sentence]')).toBe('Level on courses with first place; the most helpful votes decides.');
  });
  it('(part 7) nobody qualified: locked glyph medal, bar to the minimum, no standings', async () => {
    await sheet(detail({ kind: 'county', scope_key: 'surrey', label: 'Surrey', minimum: 3, qualified_count: 0, leader_courses: 2, standings: [], you: { position: null, courses: 2, qualified: false, gap: 0, to_qualify: 1 } }));
    const medal = q('[data-title-sheet] .hon-dhead [data-honour-medal="title"]')!;
    expect(medal.getAttribute('data-locked')).toBe('true');
    expect(medal.querySelector('svg')).not.toBeNull();
    expect(medal.querySelector('.hon-mlock')).not.toBeNull();
    expect(qa('[data-title-progress] .hon-dl > span').map((s) => s.textContent)).toEqual(['You · 2 courses', '3 to qualify']);
    expect(q('[data-title-progress] .hon-bar.big i')!.getAttribute('style')).toContain('67%');
    expect(text('[data-title-sentence]')).toBe('Nobody has qualified yet. One more Surrey course puts you in first place.');
    expect(q('[data-title-standings]')).toBeNull();
    expect(text('[data-title-rule] span')).toBe('The most different Surrey courses reviewed in 2027, with written words. At least 3 to qualify. Ties go to the most helpful votes, then to whoever got there first. If nobody reaches 3 by 31 December, the title is not awarded that year.');
    expect(q('[data-title-courses-button]')).not.toBeNull();
  });
  it('live, not qualified while others are: "{n} more and you are in the race."', async () => {
    await sheet(detail({ you: { position: null, courses: 3, qualified: false, gap: 6, to_qualify: 2 } }));
    expect(text('[data-title-sentence]')).toBe('Two more and you are in the race.');
    expect(qa('[data-title-progress] .hon-dl > span')[1].textContent).toBe('5 to qualify');
    expect([1, 2, 10, 11].map(numberWord)).toEqual(['One', 'Two', 'Ten', '11']);
  });
  it('(part 8) a title held: gold medal, final top three, "How it was won", no button, no orange for a visitor', async () => {
    h.user = { id: 'visitor' };
    await sheet(detail({ kind: 'county', scope_key: 'kent', label: 'Kent', awarded: true, minimum: 3, qualified_count: 6, leader_courses: 14, you: null,
      standings: [stand(1, 'Ben H', 14), stand(2, 'Harriet W', 11), stand(3, 'Owen P', 8)] }));
    expect(text('[data-title-sub]')).toBe('2027 · held since 1 Jan 2028');
    expect(q('[data-title-sheet] .hon-dhead [data-honour-medal="title"]')!.getAttribute('data-locked')).toBeNull();
    expect(text('[data-title-sentence]')).toBe('14 different Kent courses reviewed in 2027, more than any other member.');
    expect(text('[data-title-sheet] .ov48-kicker')).toBe('Final standings');
    expect(qa('[data-title-standing]')).toHaveLength(3);
    expect(text('[data-title-rule] b')).toBe('How it was won');
    expect(text('[data-title-rule] span')).toBe('The most different Kent courses reviewed in 2027, with written words. At least 3 to qualify.');
    expect(q('[data-title-courses-button]')).toBeNull();
    expect(q('[data-title-progress]')).toBeNull();
    expect(qa('.tt-own')).toHaveLength(0);
  });
  it('a held title opened by its owner shows no button either', async () => {
    await sheet(detail({ awarded: true, you: { position: 1, courses: 9, qualified: true, gap: 0, to_qualify: 0 }, standings: [stand(1, 'Ben H', 9, { is_you: true, user_id: 'me' })] }));
    expect(q('[data-title-courses-button]')).toBeNull();
    expect(q('[data-title-progress]')).toBeNull();
  });
  it('signed out: a live race shows no "Courses to review"', async () => {
    h.user = null;
    await sheet(detail({ you: null }));
    expect(q('[data-title-courses-button]')).toBeNull();
    expect(q('[data-title-standings]')).not.toBeNull();
  });
  it('"Courses to review" opens the list; a row opens that course; the tap is tracked', async () => {
    h.answers.get_title_courses_to_review = [
      { course_id: 'c1', name: 'Royal St George\'s', region: 'Kent', thumbnail: null, list_rank: 12 },
      { course_id: 'c2', name: 'Littlestone', region: 'Kent', thumbnail: null, list_rank: null },
    ];
    await sheet(detail());
    press(q('[data-title-courses-button]')!);
    expect(h.track).toHaveBeenCalledWith('title_courses_to_review_tap', { kind: 'top100', scope: 'gb-i', year: 2027 });
    await waitFor(() => expect(qa('[data-title-course]')).toHaveLength(2));
    expect(h.rpc).toHaveBeenCalledWith('get_title_courses_to_review', { p_kind: 'top100', p_scope_key: 'gb-i', p_limit: 30 });
    expect(qa('[data-title-course] .hon-grow > span').map((s) => s.textContent)).toEqual(['#12 on the list', 'Kent']);
    press(q('[data-title-course="c2"]')!);
    await waitFor(() => expect(q('[data-testid="where"]')!.textContent).toBe('/courses/c2'));
  });
  it('an empty list reads "You have reviewed every {label} course this year."', async () => {
    h.answers.get_title_courses_to_review = [];
    await sheet(detail());
    press(q('[data-title-courses-button]')!);
    await waitFor(() => expect(text('[data-title-courses-empty]')).toBe('You have reviewed every GB&I Top 100 course this year.'));
  });
  it('a failed or not-found read closes the sheet', async () => {
    const onClose = await sheet(null);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(q('[data-title-sheet]')).toBeNull();
  });
});

describe('Brief 235 §3 the win moment', () => {
  const won: UnseenTitle = { id: 7, year: 2027, kind: 'county', scope_key: 'kent', label: 'Kent', courses: 14, created_at: '2028-01-01T00:05:00Z' };
  it('an unseen title shows first, with the mock wording, and is marked seen as it is shown', async () => {
    h.answers.get_unseen_titles = [won];
    h.answers.get_unseen_status = [{ id: 3, tier: 'top5', pct: '5%', index_text: '+3.1', rank_text: '3rd', pool_size: 82, pool_label: 'men' }];
    h.answers.get_unseen_honours = [{ id: 1, kind: 'eagles', scope_key: '', label: 'Eagles', tier: 'gold', value: 30, next_tier: null, next_at: null, holders: 3, rarity_pct: 1, created_at: '2028-01-01T00:00:00Z' }];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(q('[data-title-earned="7"]')).not.toBeNull());
    expect(q('[data-honour-earned]')).toBeNull();
    expect(q('[data-status-earned]')).toBeNull();
    expect(text('[data-title-earned] h3')).toBe('Top reviewer · Kent');
    expect(text('[data-title-earned-body]')).toBe('14 different Kent courses reviewed in 2027. More than any other member.');
    expect(text('[data-title-earned] .hon-rare')).toBe('One title per county, per year');
    const medal = q('[data-title-earned] [data-honour-medal="title"]')!;
    expect(medal.style.width).toBe('104px');
    expect(medal.getAttribute('data-tier')).toBe('gold');
    expect(text('[data-title-earned-share]')).toBe('Share');
    expect(text('[data-title-earned-see]')).toBe('See your honours');
    expect(h.rpc).toHaveBeenCalledWith('mark_titles_seen', { p_ids: [7] });
    expect(h.rpc.mock.calls.filter((c) => c[0] === 'mark_honours_seen')).toHaveLength(0);
    expect(readFileSync('src/features/titles/titles.css', 'utf8')).toMatch(/\.tt-earned \.hon-glow \{ background:radial-gradient\(closest-side,rgba\(214,168,75,\.24\),transparent\); \}/);
  });
  it('a list title reads "One title per list, per year"; Share sends the brief\'s text', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    h.answers.get_unseen_titles = [{ ...won, kind: 'top100', scope_key: 'gb-i', label: 'GB&I Top 100', courses: 9 }];
    mount(<HonourEarnedGate />);
    await waitFor(() => expect(q('[data-title-earned]')).not.toBeNull());
    expect(text('[data-title-earned] .hon-rare')).toBe('One title per list, per year');
    press(q('[data-title-earned-share]')!);
    await waitFor(() => expect(share).toHaveBeenCalled());
    expect(share.mock.calls[0][0].text).toBe('Top reviewer · GB&I Top 100 2027 on clbhouz');
    press(q('[data-title-earned-see]')!);
    await waitFor(() => expect(q('[data-testid="where"]')!.textContent).toBe('/profile?tab=overview&honours=1'));
    delete (navigator as unknown as { share?: unknown }).share;
  });
});

describe('Brief 235 §4 Activity', () => {
  const notif = (type: string, data: Record<string, unknown>, over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 => ({
    notif_id: 'n1', notif_type: type, created_at: new Date(Date.now() - 2 * 3_600_000).toISOString(), is_read: false,
    message: '2027 · 14 Kent courses', title: 'You won Top reviewer · Kent', entity_id: null, entity_type: null, data,
    actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null, ...over,
  } as ActivityFeedRowV2);
  const DATA = { kind: 'county', scope_key: 'kent', year: 2027, event: 'won', courses: 14, gap: 0, title_event_id: 9 };

  it('the five types are the title types', () => {
    expect([...TITLE_NOTIF_TYPES]).toEqual(['title_entered', 'title_lead', 'title_lost_lead', 'title_won', 'friend_title_won']);
  });
  it.each(['title_entered', 'title_lead', 'title_won', 'friend_title_won'])('%s: the gold title medal at 40px, title and message exactly as sent', (type) => {
    mount(<LedgerRow row={notif(type, DATA)} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    const medal = q('[data-honour-medal="title"]')!;
    expect(medal.style.width).toBe('40px');
    expect(medal.getAttribute('data-tier')).toBe('gold');
    expect(medal.getAttribute('data-locked')).toBeNull();
    expect(medal.querySelector('svg')).not.toBeNull();
    expect(text(`[data-title-activity="${type}"] b`)).toBe('You won Top reviewer · Kent');
    expect(text(`[data-title-activity="${type}"] span`)).toBe('2027 · 14 Kent courses');
    expect(resolveKind(notif(type, DATA))).toMatchObject({ left: 'honour', titled: true, honour: { kind: 'title', tier: 'gold' } });
  });
  it('title_lost_lead: the locked gold medal with the place the row carries', () => {
    mount(<LedgerRow row={notif('title_lost_lead', { ...DATA, position: 2 }, { title: 'Harriet W took the lead · Kent', message: 'You are 1 course behind · Top reviewer 2027' })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    const medal = q('[data-honour-medal="title"]')!;
    expect(medal.getAttribute('data-locked')).toBe('true');
    expect(medal.querySelector('[data-honour-medal-text]')!.textContent).toBe('2');
    expect(medal.querySelector('[data-honour-medal-text]')!.getAttribute('style')).toContain('12px');
    expect(text('[data-title-activity="title_lost_lead"] b')).toBe('Harriet W took the lead · Kent');
  });
  it('title_entered: the locked gold medal with its place when the row carries position (Ben, 21 Dec 2026); gold without one', () => {
    expect(resolveKind(notif('title_entered', { ...DATA, position: 5 })).honour).toEqual({ kind: 'title', tier: 'gold', locked: true, text: '5' });
    expect(resolveKind(notif('title_entered', DATA)).honour).toEqual({ kind: 'title', tier: 'gold' });
    expect(resolveKind(notif('title_lead', { ...DATA, position: 1 })).honour).toEqual({ kind: 'title', tier: 'gold' });
    /* Follow-up: lost lead reads the same place; won and lead stay gold; no place is ever invented. */
    expect(resolveKind(notif('title_lost_lead', { ...DATA, position: 3 })).honour).toEqual({ kind: 'title', tier: 'gold', locked: true, text: '3' });
    expect(resolveKind(notif('title_lost_lead', DATA)).honour).toEqual({ kind: 'title', tier: 'gold', locked: true });
    expect(resolveKind(notif('title_won', { ...DATA, position: 1 })).honour).toEqual({ kind: 'title', tier: 'gold' });
    expect(resolveKind(notif('friend_title_won', { ...DATA, position: 2 })).honour).toEqual({ kind: 'title', tier: 'gold' });
    mount(<LedgerRow row={notif('title_entered', { ...DATA, position: 5 })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(q('[data-honour-medal="title"]')!.getAttribute('data-locked')).toBe('true');
    expect(text('[data-honour-medal-text]')).toBe('5');
  });
  it('an own row opens your profile with the title sheet; a friend\'s win opens the friend\'s profile and that sheet', () => {
    for (const type of ['title_entered', 'title_lead', 'title_lost_lead', 'title_won']) {
      expect(getActivityLink(notif(type, DATA))).toBe('/profile?tab=overview&title=county%3Akent%3A2027');
    }
    expect(getActivityLink(notif('friend_title_won', { ...DATA, friend_id: 'f1' }))).toBe('/profile/f1?tab=overview&title=county%3Akent%3A2027');
    expect(getActivityLink(notif('friend_title_won', DATA))).toBe('');
    expect(getActivityLink(notif('title_won', {}))).toBe('/profile?tab=overview&honours=1');
  });
  it('the push router gives the same routes', () => {
    type In = Parameters<typeof routeForNotif>[0];
    for (const type of ['title_entered', 'title_lead', 'title_lost_lead', 'title_won']) {
      expect(routeForNotif({ notif_type: type, data: DATA } as In)).toBe(getActivityLink(notif(type, DATA)));
    }
    expect(routeForNotif({ notif_type: 'friend_title_won', data: { ...DATA, friend_id: 'f1' } } as In)).toBe('/profile/f1?tab=overview&title=county%3Akent%3A2027');
    expect(routeForNotif({ notif_type: 'friend_title_won', data: DATA } as In)).toBe('/notificationmessages');
  });
  it('an honour_earned row is unchanged', () => {
    mount(<LedgerRow row={notif('honour_earned', { kind: 'eagles', tier: 'silver' })} onMarkRead={vi.fn()} onLongPress={vi.fn()} />);
    expect(q('[data-honour-activity]')).not.toBeNull();
    expect(q('[data-title-activity]')).toBeNull();
  });
});

describe('Brief 235 §6 the deep link', () => {
  it('parses ?title={kind}:{scope_key}:{year} and refuses anything else', () => {
    expect(parseTitleParam('county:kent:2027')).toEqual({ kind: 'county', scope: 'kent', year: 2027 });
    expect(parseTitleParam('top100:gb-i:2028')).toEqual({ kind: 'top100', scope: 'gb-i', year: 2028 });
    for (const bad of [null, '', 'county:kent', 'crowns:kent:2027', 'county::2027', 'county:kent:27']) expect(parseTitleParam(bad)).toBeNull();
    expect(parseTitleParam(new URLSearchParams(titleProfileLink('county', 'kent', 2027).split('?')[1]).get('title'))).toEqual({ kind: 'county', scope: 'kent', year: 2027 });
    expect(titleProfileLink('top100', 'gb-i', 2027, 'f1')).toBe('/profile/f1?tab=overview&title=top100%3Agb-i%3A2027');
  });
  it('opens the title sheet once Honours is up, on anyone\'s profile, and is consumed once', async () => {
    const consumed = vi.fn();
    h.answers.get_title_detail = detail({ kind: 'county', scope_key: 'kent', label: 'Kent' });
    await section(titles({ own: false, held: [{ year: 2027, kind: 'county', scope_key: 'kent', label: 'Kent', courses: 14 }], races: [] }),
      { isSelf: false, titleIntent: { kind: 'county', scope: 'kent', year: 2027 }, onTitleIntentConsumed: consumed }, { ...HONOURS, own: false });
    await waitFor(() => expect(q('[data-title-sheet="county:kent:2027"]')).not.toBeNull());
    expect(consumed).toHaveBeenCalledTimes(1);
  });
  it('waits while something else is open', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const blocker = document.createElement('div');
      blocker.setAttribute('role', 'dialog');
      document.body.appendChild(blocker);
      const consumed = vi.fn();
      h.answers.get_title_detail = detail();
      await section(titles(), { titleIntent: { kind: 'top100', scope: 'gb-i', year: 2027 }, onTitleIntentConsumed: consumed });
      await act(async () => { vi.advanceTimersByTime(900); });
      expect(q('[data-title-sheet]')).toBeNull();
      expect(consumed).not.toHaveBeenCalled();
      blocker.remove();
      await act(async () => { vi.advanceTimersByTime(900); });
      await waitFor(() => expect(q('[data-title-sheet="top100:gb-i:2027"]')).not.toBeNull());
      expect(consumed).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
  it('the profile page parses the param and hands it to the section for anyone', () => {
    const page = readFileSync('src/pages/ProfilePageV2.tsx', 'utf8');
    expect(page).toContain("parseTitleParam(searchParams.get('title'))");
    expect(page).toContain('titleIntent={titleIntent}');
  });
});

describe('Brief 235 §7 and guards', () => {
  it('the championship hooks folder is gone and nothing imports it', () => {
    expect(existsSync('src/hooks/championship')).toBe(false);
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, name.name);
        if (name.isDirectory()) walk(path);
        else if (/\.tsx?$/.test(name.name) && !/\.test\.tsx?$/.test(name.name) && /hooks\/championship|useDivisionConfig|usePodiumAllTime|useSeasonCalendar|useChampionshipDispatches/.test(readFileSync(path, 'utf8'))) offenders.push(path);
      }
    };
    walk('src');
    expect(offenders).toEqual([]);
  });
  it('every tappable in the titles folder is a Pressable, nothing scales, and weights are 400 to 700', () => {
    const dir = 'src/features/titles';
    const css = readFileSync(join(dir, 'titles.css'), 'utf8');
    for (const name of readdirSync(dir).filter((n) => /\.tsx$/.test(n))) {
      const src = readFileSync(join(dir, name), 'utf8');
      expect(src, name).not.toMatch(/<button\b|onClick=|whileTap|active:scale/);
      if (/onPress=/.test(src)) expect(src, name).toContain("import Pressable from '@/components/ui/Pressable'");
    }
    expect(css).not.toMatch(/:active|scale\(|transform\s*:/);
    for (const m of css.matchAll(/font-weight:\s*(\d+)/g)) expect(['400', '500', '600', '700']).toContain(m[1]);
  });
  it('long county names stay on one line with an ellipsis, and every row can shrink', () => {
    const css = readFileSync('src/features/titles/titles.css', 'utf8');
    expect(css).toMatch(/\.tt-row \.tt-grow > b \{[^}]*white-space:nowrap; overflow:hidden; text-overflow:ellipsis/);
    expect(css).toMatch(/\.tt-srow \.tt-grow > b \{[^}]*white-space:nowrap; overflow:hidden; text-overflow:ellipsis/);
    for (const cls of ['tt-block', 'tt-head', 'tt-row', 'tt-row-in', 'tt-grow', 'tt-srow', 'tt-rule']) expect(css, cls).toMatch(new RegExp(`\\.${cls} \\{[^}]*min-width:0`));
  });
});
