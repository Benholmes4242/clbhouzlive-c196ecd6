/** Brief 267 — the stamp sheet's new parts, the leather covers with their "New"
 *  label, and the subtler shine on every glass mark. No live reads. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100CollectionPage } from '@/features/top100-collection/Top100CollectionPage';
import { Top100Courses, Top100CoursesLive, COVER_LEATHER, top100CourseTiles } from '@/features/top100-collection/Top100Courses';
import { membersLine, namesLine, playedWithSub, statValue, wentLabel, whenLabel } from '@/features/top100-collection/stampCardRules';
import type { CollectionPayload } from '@/features/top100-collection/collectionRules';
import type { Top100CourseCard, CardPerson } from '@/features/top100-collection/useTop100Card';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const rpc = vi.hoisted(() => vi.fn());
const navigate = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => navigate }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(() => Promise.resolve()) } }));

const q = (s: string) => document.querySelector<HTMLElement>(s);
const qa = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const press = (el: Element) => act(() => { for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const NOW = new Date('2026-12-28T12:00:00Z');
const person = (id: string, name: string, how: CardPerson['how'] = 'played', date = '2026-12-14'): CardPerson => ({ user_id: id, name, avatar_url: null, how, date });
const FRIENDS = ['Alfie Plant', 'Mark Day', 'Rob Lane', 'Dan Ellis', 'Sam Ford', 'Chris Hay', 'Pete Ross', 'Tom Wade', 'Jack Moss', 'Will Ash'].map((n, i) => person(`f${i}`, n, i % 3 === 1 ? 'rated' : 'played'));
function card(over: Partial<Top100CourseCard> = {}): Top100CourseCard {
  return {
    visible: true, own: true,
    played_with: { people: [person('p1', 'James Cole'), person('p2', 'Harry Long'), person('p3', 'Oliver Holmes')], source: 'review', date: '2024-08-14' },
    friends: { total: 10, people: FRIENDS },
    members: 412, list_collectors: 1236, share_pct: 33.3, rare: false,
    you: { rounds: 3, best: 74, rating: 9.7 },
    ...over,
  };
}
function payload(collected = true): CollectionPayload {
  return {
    visible: true, own: true, list: { slug: 'gb-i', name: 'x' }, holder: { name: 'Alex Stone', avatar_url: null }, total: 100, collected: collected ? 1 : 0, since: '2024-08-14',
    latest: null, tier: null, bronze: 25, silver: 50, gold: 75, nations: [],
    courses: [{ course_id: 'c3', rank: 3, name: 'Turnberry Ailsa', short_name: 'Turnberry', logo_url: null, lat: 55.3, lng: -4.8, nation: 'Scotland', collected, date: collected ? '2024-08-14' : null, how: 'played' }],
    intro_seen: true, new_course_ids: [],
  };
}
function mount(c: Top100CourseCard | 'pending' | 'error', own = true, collected = true) {
  rpc.mockImplementation((name: string) => {
    if (name === 'get_top100_collection') return Promise.resolve({ data: { ...payload(collected), own }, error: null });
    if (name === 'get_top100_course_card') return c === 'pending' ? new Promise(() => {}) : Promise.resolve(c === 'error' ? { data: null, error: { message: 'x' } } : { data: c, error: null });
    return Promise.resolve({ data: {}, error: null });
  });
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Top100CollectionPage userId="owner" own={own} slug="gb-i" onClose={vi.fn()} /></MemoryRouter></QueryClientProvider>);
}
async function openStamp() {
  await screen.findByText('GB&I Top 100');
  press(q('[data-collection-course="c3"]')!);
  await waitFor(() => expect(q('[data-collection-sheet]')).not.toBeNull());
}

describe('Brief 267 wording', () => {
  it('T1 names: one, two, three, then two and N more; faces overflow past three', () => {
    expect(namesLine(FRIENDS.slice(0, 1), 1)).toBe('Alfie');
    expect(namesLine(FRIENDS.slice(0, 2), 2)).toBe('Alfie and Mark');
    expect(namesLine(FRIENDS.slice(0, 3), 3)).toBe('Alfie, Mark and Rob');
    expect(namesLine(FRIENDS, 10)).toBe('Alfie, Mark and 8 more');
  });
  it('T2 when: days and weeks inside eight weeks, then the month', () => {
    expect(whenLabel('2026-12-28', NOW)).toBe('today');
    expect(whenLabel('2026-12-27', NOW)).toBe('yesterday');
    expect(whenLabel('2026-12-24', NOW)).toBe('4 days ago');
    expect(whenLabel('2026-12-14', NOW)).toBe('2 weeks ago');
    expect(whenLabel('2026-03-02', NOW)).toBe('Mar 2026');
    expect(wentLabel('2026-12-14', NOW)).toBe('went 2 weeks ago');
    expect(wentLabel('2026-03-02', NOW)).toBe('went in Mar 2026');
    expect(whenLabel(null, NOW)).toBeNull();
  });
  it('T3 members line: 1 in N, rare, every collector, and nobody yet', () => {
    expect(membersLine({ members: 412, list_collectors: 1236, share_pct: 33.3, rare: false }, 'gb-i')).toEqual({ title: '412 members have this stamp', sub: '1 in 3 GB&I collectors', rare: false });
    expect(membersLine({ members: 38, list_collectors: 640, share_pct: 5.9, rare: true }, 'gb-i')).toEqual({ title: '38 members have this stamp', sub: 'Only 6% of GB&I collectors', rare: true });
    expect(membersLine({ members: 1, list_collectors: 1, share_pct: 100, rare: false }, 'global')).toEqual({ title: '1 member has this stamp', sub: 'Every Worldwide collector', rare: false });
    expect(membersLine({ members: 0, list_collectors: 64, share_pct: 0, rare: false }, 'gb-i')).toEqual({ title: 'No member has this stamp yet', sub: 'Be the first on clbhouz', rare: false });
    expect(membersLine({ members: 7, list_collectors: 64, share_pct: 10.9, rare: false }, 'gb-i').sub).toBe('1 in 9 GB&I collectors');
  });
  it('T4 played-with sub and stat values', () => {
    expect(playedWithSub('review', '2024-08-14', true, 'Alex Stone')).toBe('From your review · Aug 2024');
    expect(playedWithSub('post', '2024-08-14', false, 'Alex Stone')).toBe("From Alex's post · Aug 2024");
    expect([statValue(3), statValue(0), statValue(null), statValue(74), statValue(9.7, 1), statValue(null, 1)]).toEqual(['3', '—', '—', '74', '9.7', '—']);
  });
});

describe('Brief 267 stamp sheet', () => {
  it('T5 own and collected: the strip, Played with, friends with faces and +7, and the members line, in order above Open course', async () => {
    mount(card());
    await openStamp();
    await waitFor(() => expect(q('[data-stamp-extras="own"]')).not.toBeNull());
    expect(qa('[data-stamp-stats] b').map((b) => b.textContent)).toEqual(['3', '74', '9.7']);
    expect(qa('[data-stamp-stats] span').map((s) => s.textContent)).toEqual(['Rounds', 'Best', 'Your rating']);
    expect(qa('.ts-k').map((k) => k.textContent)).toEqual(['Played with', 'Friends who have played it']);
    expect(q('[data-stamp-played-with] .ts-txt b')!.textContent).toBe('James, Harry and Oliver');
    expect(q('[data-stamp-played-with] .ts-txt > span')!.textContent).toBe('From your review · Aug 2024');
    expect(q('[data-stamp-friends] .ts-txt b')!.textContent).toBe('Alfie, Mark and 8 more');
    expect(q('[data-stamp-friends] .ts-txt > span')!.textContent).toMatch(/^Alfie went /);
    expect(qa('[data-stamp-friends] .ts-face')).toHaveLength(4);
    expect(q('[data-stamp-friends] .ts-face.more')!.textContent).toBe('+7');
    expect(q('[data-stamp-members]')!.textContent).toBe('412 members have this stamp1 in 3 GB&I collectors');
    expect(q('.ts-rare')).toBeNull();
    const sheet = q('[data-collection-sheet]')!;
    expect(sheet.lastElementChild!.textContent).toBe('Open course');
    expect(rpc).toHaveBeenCalledWith('get_top100_course_card', { p_user_id: 'owner', p_course_id: 'c3', p_list_slug: 'gb-i' });
  });
  it('T6 a rare stamp carries the chip; nobody tagged hides Played with', async () => {
    mount(card({ members: 38, list_collectors: 640, share_pct: 5.9, rare: true, played_with: null }));
    await openStamp();
    await waitFor(() => expect(q('[data-stamp-members="rare"]')).not.toBeNull());
    expect(q('.ts-rare')!.textContent).toBe('Rare stamp');
    expect(q('[data-stamp-played-with]')).toBeNull();
  });
  it('T7 not collected: no strip, no Played with; nobody holds it reads as an invitation with no friends row', async () => {
    mount(card({ friends: { total: 0, people: [] }, members: 0, rare: false, you: null }), true, false);
    await openStamp();
    await waitFor(() => expect(q('[data-stamp-members]')).not.toBeNull());
    expect(q('[data-stamp-stats]')).toBeNull();
    expect(q('[data-stamp-played-with]')).toBeNull();
    expect(q('[data-stamp-friends]')).toBeNull();
    expect(q('[data-stamp-members]')!.textContent).toBe('No member has this stamp yetBe the first on clbhouz');
  });
  it('T8 someone else\'s: their Played with, your friends, never their scores', async () => {
    mount(card({ own: false, you: { rounds: 3, best: 74, rating: 9.7 } }), false);
    await openStamp();
    await waitFor(() => expect(q('[data-stamp-extras="visitor"]')).not.toBeNull());
    expect(qa('.ts-k').map((k) => k.textContent)).toEqual(['Alex played with', 'Your friends who have played it']);
    expect(q('[data-stamp-played-with] .ts-txt > span')!.textContent).toBe("From Alex's review · Aug 2024");
    expect(q('[data-stamp-stats]')).toBeNull();
  });
  it('T9 loading holds shells; a failed read leaves the sheet as it was', async () => {
    mount('pending');
    await openStamp();
    expect(q('[data-stamp-extras="loading"]')).not.toBeNull();
    expect(qa('[data-stamp-extras="loading"] .ts-sk').length).toBeGreaterThan(0);
    cleanup();
    mount('error');
    await openStamp();
    await waitFor(() => expect(q('[data-stamp-extras="loading"]')).toBeNull());
    expect(q('[data-stamp-extras]')).toBeNull();
    expect(q('[data-collection-sheet] .tp100-sheet-tile')).not.toBeNull();
  });
  it('T10 a people tile stacks the list over the page; a row opens that profile; back closes only the list', async () => {
    mount(card());
    await openStamp();
    await waitFor(() => expect(q('[data-stamp-friends]')).not.toBeNull());
    press(q('[data-stamp-friends]')!);
    const list = await waitFor(() => { const el = q('[data-stamp-people-sheet]'); expect(el).not.toBeNull(); return el!; });
    expect(list.parentElement!.hasAttribute('data-top100-collection')).toBe(true);
    expect(list.querySelector('.tl-title')!.textContent).toBe('Friends who have played it');
    expect(list.querySelector('.tl-sub')!.textContent).toBe('Turnberry Ailsa · 10 friends');
    expect(qa('[data-stamp-person]')).toHaveLength(10);
    expect(qa('[data-stamp-person]')[1].querySelector('.ts-txt > span')!.textContent).toMatch(/^Reviewed · /);
    await act(async () => { await new Promise<void>((r) => queueMicrotask(r)); });
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    await waitFor(() => expect(q('[data-stamp-people-sheet]')).toBeNull());
    expect(q('[data-collection-sheet]')).not.toBeNull();
    press(q('[data-stamp-played-with]')!);
    await waitFor(() => expect(q('[data-stamp-people-sheet]')).not.toBeNull());
    expect(q('.tl-sub')!.textContent).toBe('Turnberry Ailsa · 3 golfers');
    press(q('[data-stamp-person="p3"]')!);
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/profile/p3'));
  });
});

describe('Brief 267 covers', () => {
  const prog = (scope: string, label: string, value: number) => ({ scope_key: scope, label, value, tier: null, bronze: 25 });
  const tiles = top100CourseTiles([], [prog('gb-i', 'GB&I', 25), prog('global', 'Worldwide', 8), prog('europe', 'Europe', 3), prog('usa', 'USA', 0)], true);
  it('T11 each list is a leather cover: crest, name, Top 100, n/100, its own leather, no tier', () => {
    render(<Top100Courses tiles={tiles} own onOpen={vi.fn()} />);
    const covers = qa('[data-top100-course-tile]');
    expect(covers.map((c) => c.querySelector('.t100c-name')!.textContent)).toEqual(['GB&I', 'Worldwide', 'Europe', 'USA']);
    expect(covers.map((c) => c.querySelector('.t100c-n')!.textContent)).toEqual(['25/100', '8/100', '3/100', '0/100']);
    expect(covers.every((c) => c.querySelector('.t100c-crest') && c.querySelector('.t100c-sub')!.textContent === 'Top 100')).toBe(true);
    expect(covers.map((c) => c.style.getPropertyValue('--t100c-leather'))).toEqual(['#4A1E27', '#1B2740', '#1D3427', '#2A2E3A']);
    expect(document.querySelector('[data-honour-medal]')).toBeNull();
    expect(COVER_LEATHER).toEqual({ 'gb-i': '#4A1E27', global: '#1B2740', europe: '#1D3427', usa: '#2A2E3A' });
    expect(q('[data-top100-courses-note]')!.textContent).toBe('A stamp for every Top 100 course you play, review or tick. Tap a passport to open it.'); /* Brief 268 */
  });
  it('T12 the New label shows on your own row only until a collection is opened', () => {
    render(<Top100Courses tiles={tiles} own isNew onOpen={vi.fn()} />);
    expect(q('[data-top100-courses-new]')!.textContent).toBe('New');
    expect(q('.ov48-kicker')!.textContent).toBe('Top 100 coursesNew');
    cleanup();
    render(<Top100Courses tiles={tiles} own isNew={false} onOpen={vi.fn()} />);
    expect(q('[data-top100-courses-new]')).toBeNull();
    cleanup();
    render(<Top100Courses tiles={tiles} own={false} isNew onOpen={vi.fn()} />);
    expect(q('[data-top100-courses-new]')).toBeNull();
    expect(q('[data-top100-courses-note]')).toBeNull();
  });
  it('T12b the live row reads the opened flag once, only with covers to show, and shows New while it is false', async () => {
    rpc.mockImplementation((name: string) => Promise.resolve({ data: name === 'get_top100_collections_opened' ? false : null, error: null }));
    const wrap = (ui: React.ReactElement) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>;
    render(wrap(<Top100CoursesLive userId="owner" tiles={tiles} own onOpen={vi.fn()} />));
    await waitFor(() => expect(q('[data-top100-courses-new]')).not.toBeNull());
    expect(rpc.mock.calls.filter((c) => c[0] === 'get_top100_collections_opened')).toHaveLength(1);
    cleanup(); rpc.mockClear();
    rpc.mockImplementation(() => Promise.resolve({ data: true, error: null }));
    render(wrap(<Top100CoursesLive userId="owner" tiles={tiles} own onOpen={vi.fn()} />));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('get_top100_collections_opened'));
    expect(q('[data-top100-courses-new]')).toBeNull();
    cleanup(); rpc.mockClear();
    render(wrap(<Top100CoursesLive userId="owner" tiles={[]} own onOpen={vi.fn()} />));
    await act(async () => { await Promise.resolve(); });
    expect(rpc).not.toHaveBeenCalled();
  });
  it('T13 the cover CSS: H1 aspect, cream foil, weights 400-700, no press scale and no amber', () => {
    const css = readFileSync('src/features/top100-collection/top100Courses.css', 'utf8');
    expect(css).toContain('aspect-ratio:.76');
    expect(css).toContain('color:#E9DFC6');
    for (const w of css.match(/font-weight:\s*(\d+)/g) ?? []) expect(['400', '500', '600', '700']).toContain(w.replace(/\D/g, ''));
    expect(css).not.toMatch(/:active|scale\(|(^|[;{\s])transform:/);
    expect(css.toLowerCase()).not.toMatch(/#f5a623|#f59e0b|amber/);
  });
});

describe('Brief 267 shine', () => {
  const FILES = ['src/features/honours/honours.css', 'src/features/honours/statusPlate.css', 'src/components/shared/glassTag.css', 'src/features/top-coach/topCoach.css', 'src/features/pro-verification/pro-label.css', 'src/features/member-badge/member-badge.css'];
  it('T14 one shine setting, B · Subtle, read by every glass mark; the old heavy values are gone', () => {
    const index = readFileSync('src/index.css', 'utf8');
    expect(index).toContain(':root { --lg-shine-medal: .08; --lg-shine: .10; --lg-rim-hi: .36; --lg-rim-lo: .28; --lg-inset-hi: .20; }');
    for (const f of FILES) {
      const css = readFileSync(f, 'utf8');
      expect(css, f).toContain('var(--lg-inset-hi)');
      expect(css, f).not.toMatch(/rgba\(255,255,255,\.95\) 0%|rgba\(255,255,255,\.76\) 100%|rgba\(255,255,255,\.52\), (inset|rgba)|rgba\(255,255,255,\.42\), rgba/);
    }
    expect(readFileSync('src/features/honours/honours.css', 'utf8')).toContain('var(--lg-shine-medal)');
  });
});
