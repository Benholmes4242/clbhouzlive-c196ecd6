/** Brief 105 — golfer profile Rounds tab page conversion (mock101). */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import type { ProfileRound } from '@/components/profile/rounds/useProfileRounds';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const s = vi.hoisted(() => ({ rounds: [] as unknown[], loading: false, error: false, refetch: vi.fn(), visibility: 'public', chip: { settled: true, linked: false, noHandicap: false, connection: { provider: 'england_golf' } } }));
vi.mock('@/components/profile/rounds/useProfileRounds', async (original) => ({ ...(await original<object>()), useProfileRounds: () => ({ data: s.rounds, isLoading: s.loading, isError: s.error, refetch: s.refetch }), useOwnHandicapVisibility: () => ({ data: s.visibility }) }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => s.chip }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({ useProfileClubs: () => ({ homeClub: null }) }));
vi.mock('@/components/profile/clubs/useClubsCourses', () => ({ useClubsCourses: () => ({ data: {} }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: ({ scoreId }: { scoreId: string | null }) => <output data-sheet>{scoreId ?? ''}</output> }));
import ProfileRoundsTab from '@/components/profile/rounds/ProfileRoundsTab';
import * as R from '@/components/profile/rounds/roundsTab101Rules';

const Y = new Date().getFullYear();
let n = 0;
const rd = (date: string, gross: number | null, o: Partial<ProfileRound> = {}): ProfileRound => ({
  whs_score_id: `r${n++}`, play_date: date, course_id: 'east', course_name: 'Sundridge Park Golf Club (East Course)', course_par: 70, gross_score: gross,
  hcp_at_time: 2, nett_score: gross != null ? gross - 2 : null, delta_index: null, eagles: 0, albatrosses: 0, holes_in_one: 0, clean_card: false,
  is_nine_hole: false, total_holes: 18, handicap_differential: 3, handicap_index_at_time: 2, whs_joined: true, ...o,
} as ProfileRound);
const own = { own: true, name: null };
const mount = (p: Partial<React.ComponentProps<typeof ProfileRoundsTab>> = {}) => render(<MemoryRouter><ProfileRoundsTab userId="u" isOwnProfile {...p} /></MemoryRouter>);
const q = (c: HTMLElement, sel: string) => c.querySelector(sel) as HTMLElement | null;
beforeEach(() => { n = 0; Object.assign(s, { rounds: [], loading: false, error: false, visibility: 'public', chip: { settled: true, linked: false, noHandicap: false, connection: { provider: 'england_golf' } } }); s.refetch.mockClear(); });
afterEach(() => cleanup());

describe('Brief 105 rules', () => {
  it('head sentences: better, worse, level, no previous year, All, empty current year', () => {
    const better = [rd('2026-03-01', 76), rd('2026-04-01', 78), rd('2025-05-01', 80)];
    expect(R.headSentence(better, 2026, 2026, own)).toBe('2 18-hole rounds in 2026, averaging 77.0: 3.0 better than 2025');
    const worse = [rd('2026-03-01', 82), rd('2025-05-01', 80)];
    expect(R.headSentence(worse, 2026, 2026, own)).toBe('1 18-hole round in 2026, averaging 82.0: 2.0 worse than 2025');
    expect(R.headSentence([rd('2026-03-01', 80), rd('2025-05-01', 80)], 2026, 2026, own)).toBe('1 18-hole round in 2026, averaging 80.0: level with 2025');
    expect(R.headSentence([rd('2026-03-01', 80)], 2026, 2026, own)).toBe('1 18-hole round in 2026, averaging 80.0');
    expect(R.headSentence([rd('2026-03-01', 80, { total_holes: 9, is_nine_hole: true })], 2026, 2026, own)).toBe('1 nine-hole round in 2026');
    expect(R.headSentence(better, 'all', 2026, own)).toBe('3 18-hole rounds since 2025, averaging 78.0');
    expect(R.headSentence(better, 2027, 2027, own)).toBe('No rounds yet in 2027. Last year you averaged 77.0');
    expect(R.headSentence(better, 2027, 2027, { own: false, name: 'Billy' })).toBe('No rounds yet in 2027. Last year Billy averaged 77.0');
    expect(R.headSentence(better, 2027, 2027, { own: false, name: null })).toBe('No rounds yet in 2027. Last year they averaged 77.0');
  });
  it('year chips: only with 2+ years or an empty current year; default selection', () => {
    expect(R.chipYears([rd('2026-03-01', 80)], 2026)).toBeNull();
    expect(R.chipYears([rd('2026-03-01', 80), rd('2024-03-01', 80)], 2026)).toEqual([2026, 2024]);
    expect(R.chipYears([rd('2026-03-01', 80)], 2027)).toEqual([2027, 2026]);
    expect(R.defaultPeriod([rd('2026-03-01', 80), rd('2024-03-01', 80)], 2026)).toBe(2026);
    expect(R.defaultPeriod([rd('2026-03-01', 80), rd('2024-03-01', 80)], 2027)).toBe(2026);
  });
  it('tiles: average, best captions for a year and All, vs handicap signed incl. Level, dash when absent', () => {
    const rows = [rd('2026-10-09', 70), rd('2026-03-01', 74, { nett_score: 69 })];
    const t = R.periodTiles(rows, 2026);
    expect(t.average).toEqual({ value: '72.0', caption: '2 full rounds' });
    expect(t.best).toEqual({ value: '70', caption: 'Sundridge Park (East) · 9 Oct' });
    expect(t.vs.value).toBe('−1.5');
    expect(R.periodTiles(rows, 'all').best.caption).toBe('Sundridge Park (East) · 2026');
    expect(R.periodTiles([rd('2026-03-01', 72)], 2026).vs.value).toBe('Level');
    expect(R.periodTiles([rd('2026-03-01', 76)], 2026).vs).toEqual({ value: '+4.0', caption: 'Net, on average' });
    expect(R.periodTiles([rd('2026-03-01', 76)], 2026).average.caption).toBe('1 full round');
    const none = R.periodTiles([rd('2026-03-01', null, { nett_score: null })], 2026);
    expect(none.average).toEqual({ value: '—', caption: null }); expect(none.best.caption).toBeNull(); expect(none.vs.value).toBe('—');
  });
  it('chart titles for All: Down, Up, Level, none under two years', () => {
    expect(R.yearsChartTitle([rd('2022-03-01', 80), rd('2026-03-01', 77)])).toBe('Down 3.0 shots a round since 2022');
    expect(R.yearsChartTitle([rd('2022-03-01', 77), rd('2026-03-01', 80)])).toBe('Up 3.0 shots a round since 2022');
    expect(R.yearsChartTitle([rd('2022-03-01', 77), rd('2026-03-01', 77)])).toBe('Level since 2022');
    expect(R.yearsChartTitle([rd('2026-03-01', 77)])).toBeNull();
  });
  it('records: hidden under 5 full rounds, row presence and Most under vs Best against', () => {
    const four = [1, 2, 3, 4].map((i) => rd(`2026-0${i}-01`, 80));
    expect(R.records(four, 2026)).toBeNull();
    const five = [...four, rd('2026-06-04', 68, { nett_score: 66 })];
    const recs = R.records(five, 2026)!;
    expect(recs.map((r) => r.key)).toEqual(['lowest', 'handicap']);
    expect(recs[0]).toMatchObject({ value: '68', caption: 'Sundridge Park (East) · 4 Jun 2026' });
    expect(recs[1]).toMatchObject({ value: '−4', label: 'Most under handicap', caption: 'Net 66 at Sundridge Park (East) · 4 Jun 2026' });
    const level = [1, 2, 3, 4, 5].map((i) => rd(`2026-0${i}-01`, 80, { nett_score: 70 }));
    expect(R.records(level, 2026)![1]).toMatchObject({ value: 'Level', label: 'Best against handicap' });
    const feats = [...four, rd('2025-09-03', 75, { eagles: 2, holes_in_one: 1, medals_gold: 1, medals_bronze: 2, course_name: 'Centurion Club' }), rd('2026-09-03', 75, { eagles: 1 })];
    const fr = R.records(feats, 2026)!;
    expect(fr.find((r) => r.key === 'eagles')).toMatchObject({ value: '3', label: 'Eagles', caption: '1 this year · last at Sundridge Park (East), 3 Sep' });
    expect(fr.find((r) => r.key === 'albatross')).toBeUndefined();
    expect(fr.find((r) => r.key === 'ace')).toMatchObject({ value: '1', label: 'Hole in one', caption: 'Centurion Club · 3 Sep 2025' });
    expect(fr.find((r) => r.key === 'medals')).toMatchObject({ value: '3', roundId: null, medals: { gold: 1, silver: 0, bronze: 2 } });
    const lastYear = R.records([...four, rd('2025-09-03', 75, { eagles: 1 })], 2026)!;
    expect(lastYear.find((r) => r.key === 'eagles')!.caption).toBe('last at Sundridge Park (East), 3 Sep');
  });
  it('roundsCourseLabel examples', () => {
    expect(R.roundsCourseLabel('Sundridge Park Golf Club (East Course)')).toBe('Sundridge Park (East)');
    expect(R.roundsCourseLabel('The London Club (Heritage)')).toBe('The London Club (Heritage)');
    expect(R.roundsCourseLabel('Woking Golf Club')).toBe('Woking Golf Club');
  });
  it('where you play: 2+ full rounds, at most five, pct title', () => {
    const rows = ['a', 'a', 'a', 'b', 'b', 'c', 'd', 'd', 'e', 'e', 'f', 'f', 'g', 'g'].map((c) => rd('2026-03-01', 80, { course_id: c, course_name: `Course ${c}` }));
    const w = R.wherePlay(rows)!;
    expect(w.rows).toHaveLength(5);
    expect(w.rows.map((r) => r.key)).not.toContain('c');
    expect(w.pct).toBe(21);
    expect(R.whereTitle(w.lead, w.pct!, own)).toBe('Course a is 21% of your 18-hole rounds');
    expect(R.whereTitle('X', 10, { own: false, name: 'Billy' })).toBe("X is 10% of Billy's 18-hole rounds");
    expect(R.wherePlay([rd('2026-03-01', 80)])).toBeNull();
  });
  it('BEST once per calendar year, most recent on a tie', () => {
    const a = rd('2026-03-01', 70); const b = rd('2026-05-01', 70); const c = rd('2025-05-01', 72);
    expect([...R.bestIdsByYear([a, b, c, rd('2025-06-01', 80)])].sort()).toEqual([b.whs_score_id, c.whs_score_id].sort());
  });
});

describe('Brief 105 tab', () => {
  const many = () => [
    rd(`${Y}-01-05`, 74, { is_counter: true, medals_gold: 1, medals_bronze: 1 }), rd(`${Y}-01-12`, 72, { eagles: 1 }), rd(`${Y - 1}-02-01`, 80), rd(`${Y - 1}-03-01`, 78), rd(`${Y - 1}-04-01`, 76, { course_id: 'w', course_name: 'Woking Golf Club' }), rd(`${Y - 1}-05-01`, 77, { course_id: 'w', course_name: 'Woking Golf Club' }),
  ];
  it('renders head, chips, tiles, records, where you play and log in order without amber', () => {
    s.rounds = many();
    const { container } = mount();
    expect(q(container, '[data-ov48-head]')!.textContent).toContain('Rounds');
    expect([...container.querySelectorAll('[data-pr101-chip]')].map((e) => e.textContent)).toEqual([String(Y), String(Y - 1), 'All']);
    expect(q(container, `[data-pr101-chip="${Y}"]`)!.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('[data-pr101-tile]')).toHaveLength(3);
    expect(q(container, '[data-pr101-records]')).not.toBeNull();
    expect(q(container, '[data-pr101-where]')).not.toBeNull();
    expect(q(container, '[data-pr101-record="medals"] .pr101-chev')).toBeNull();
    expect(q(container, '[data-pr101-record="lowest"] .pr101-chev')).not.toBeNull();
    const html = container.innerHTML.toUpperCase();
    for (const amber of ['#F7931E', 'RGB(247, 147, 30)', '#FBBC2E']) expect(html).not.toContain(amber);
    const css = readFileSync('src/components/profile/rounds/profileRounds101.css', 'utf8').toUpperCase();
    expect(css).not.toContain('#F7931E');
    const src = readFileSync('src/components/profile/rounds/ProfileRoundsTab.tsx', 'utf8') + readFileSync('src/components/profile/rounds/sections/YearSection.tsx', 'utf8') + readFileSync('src/components/profile/rounds/sections/SeasonSection.tsx', 'utf8') + readFileSync('src/components/profile/rounds/sections/CoursesPlayedSection.tsx', 'utf8');
    expect(src).not.toMatch(/CHART\.AMBER|A\.AMBER|RT\.AMBER/);
  });
  it('All swaps the chart to The years', () => {
    s.rounds = many();
    const { container } = mount();
    fireEvent.click(q(container, '[data-pr101-chip="all"]')!);
    expect(q(container, '[data-pr101-year]')!.textContent).toContain('The years');
    expect(q(container, '[data-pr101-year]')!.querySelectorAll('[data-pr101-bar]')).toHaveLength(2);
  });
  it('null month highlights show the fill-in note in the right voice', () => {
    s.rounds = [rd(`${Y}-01-05`, 80)];
    const { container, unmount } = mount();
    expect(q(container, '[data-pr101-year-note]')!.textContent).toContain('once you have scores in three');
    expect(container.querySelectorAll('[data-pr101-chip]')).toHaveLength(0);
    expect(q(container, '[data-pr101-records]')).toBeNull();
    expect(q(container, '[data-pr101-where]')).toBeNull();
    unmount();
    const v = mount({ isOwnProfile: false, ownerFirstName: 'Billy' });
    expect(q(v.container, '[data-pr101-year-note]')!.textContent).toContain('once there are scores in three');
  });
  it('log: BEST once per year, counting dot from is_counter, medal chip, white feat chips, By-course groups', () => {
    s.rounds = many();
    const { container } = mount();
    expect(container.querySelectorAll('[data-pr101-best]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-pr101-counting]')).toHaveLength(1);
    expect(q(container, '[data-pr101-medal-chip]')!.textContent).toBe('2');
    const feat = q(container, '[data-pr101-feat]')!;
    expect(feat.className).toBe('pr101-ochip');
    fireEvent.click(q(container, '[data-pr101-sort="course"]')!);
    expect(q(container, '[data-pr101-log]')!.textContent).toContain('Every round, by course, most played first');
    const g = q(container, '[data-pr101-group]')!;
    expect(g.textContent).toBe('Sundridge Park (East) · 4 rounds · avg 76.0');
    expect(q(container, '[data-pr101-round] .pr101-rname')!.textContent).toMatch(/^\d{1,2} [A-Z][a-z]{2} \d{4}$/);
    fireEvent.click(q(container, '[data-pr101-sort="lowest"]')!);
    expect(container.querySelectorAll('[data-pr101-group]')).toHaveLength(0);
  });
  it('a record row opens its round sheet', () => {
    s.rounds = many();
    const { container } = mount();
    fireEvent.click(q(container, '[data-pr101-record="lowest"]')!);
    expect(q(container, '[data-sheet]')!.textContent).toBe(s.rounds[1] && (s.rounds[1] as ProfileRound).whs_score_id);
  });
  it('visitor voice with a name and without', () => {
    s.rounds = many();
    const a = mount({ isOwnProfile: false, ownerFirstName: 'Billy' });
    expect(q(a.container, '[data-pr101-records]')!.textContent).toContain("Billy's best, all time");
    expect(q(a.container, '[data-pr101-where]')!.textContent).toContain('Where Billy plays');
    a.unmount();
    const b = mount({ isOwnProfile: false, ownerFirstName: null });
    expect(q(b.container, '[data-pr101-records]')!.textContent).toContain('Their best, all time');
    expect(b.container.textContent).not.toContain('Member');
  });
  it('private own notice stays first', () => {
    s.rounds = many(); s.visibility = 'private';
    const { container } = mount();
    const first = q(container, '.pr101')!.firstElementChild as HTMLElement;
    expect(first.hasAttribute('data-pr101-private')).toBe(true);
    expect(first.textContent).toContain('Your handicap is set to private, so your rounds are hidden from everyone else.');
  });
  it('empty states: connect card, linked notice kept, unsettled renders nothing, visitor nothing', () => {
    const a = mount();
    expect(q(a.container, '[data-pr101-connect]')!.textContent).toContain('No rounds yet');
    a.unmount();
    s.chip = { ...s.chip, linked: true };
    const b = mount();
    expect(q(b.container, '[data-pr101-linked]')!.textContent).toContain('Your rounds are on their way');
    expect(q(b.container, '[data-linked-handicap-notice]')).not.toBeNull();
    b.unmount();
    s.chip = { ...s.chip, settled: false };
    expect(mount().container.childElementCount).toBe(0);
    cleanup();
    expect(mount({ isOwnProfile: false }).container.childElementCount).toBe(0);
  });
  it('loading skeleton and error with Retry', () => {
    s.loading = true;
    const a = mount();
    expect(q(a.container, '[data-pr101-loading]')).not.toBeNull();
    expect(a.container.querySelectorAll('.pr101-tiles .pr101-bone')).toHaveLength(3);
    a.unmount();
    s.loading = false; s.error = true;
    const b = mount();
    expect(q(b.container, '[data-pr101-error]')!.textContent).toContain("Couldn't load rounds");
    fireEvent.click(b.getByText('Retry'));
    expect(s.refetch).toHaveBeenCalledTimes(1);
  });
  it('empty current year: note and nothing else from the year-scoped part', () => {
    s.rounds = [rd(`${Y - 1}-03-01`, 80)];
    const { container } = mount();
    fireEvent.click(q(container, `[data-pr101-chip="${Y}"]`)!);
    expect(q(container, '[data-pr101-empty-year]')!.textContent).toBe(`${Y} opens with your first round. Until then the tab shows ${Y - 1}.`);
    expect(q(container, '[data-pr101-tiles]')).toBeNull();
    expect(q(container, '[data-pr101-year]')).toBeNull();
  });
  it('own profile: the rendered Where you play title reads "of your rounds" (addendum A revised, point A)', () => {
    s.rounds = ['a', 'a', 'a', 'b'].map((c, i) => rd(`${Y}-03-0${i + 1}`, 80, { course_id: c, course_name: `Course ${c}` }));
    const { container } = mount();
    const head = q(container, '[data-pr101-where] [data-ov48-head]');
    expect(head).not.toBeNull();
    expect(head!.textContent).toContain('Course a is 75% of your 18-hole rounds');
  });
  it('addendum B: rows share the title denominator, carry the same rounded pct, and bars floor at 2px', () => {
    const mk = (cs: string[]) => cs.map((c, i) => rd(`${Y}-03-01`, 80, { whs_score_id: `b${i}`, course_id: c, course_name: `Course ${c}` }));
    const w = R.wherePlay(mk(['a', 'a', 'a', 'b', 'b', 'c', 'd']))!;
    expect(w.total).toBe(7);
    expect(w.rows.map((r) => r.pct)).toEqual([43, 29]);
    expect(w.pct).toBe(w.rows[0].pct);
    s.rounds = mk(['a', 'a', 'a', 'b', 'b', 'c', 'd']);
    const { container } = mount();
    expect([...container.querySelectorAll('[data-pr101-pct]')].map((e) => e.textContent)).toEqual(['43%', '29%']);
    const bars = [...container.querySelectorAll('.pr101-bar i')].map((e) => (e as HTMLElement).getAttribute('style'));
    expect(bars[0]).toContain(`width: ${(3 / 7) * 100}%`);
    expect(bars[1]).toContain(`width: ${(2 / 7) * 100}%`);
    expect(readFileSync('src/components/profile/rounds/profileRounds101.css', 'utf8')).toMatch(/\.pr101-bar i \{[^}]*min-width:2px/);
  });
  it('addendum A/C: early-data chip below ten full-18 rounds, not at exactly ten; title byte-identical; own and visitor', () => {
    const set = (n: number) => Array.from({ length: n }, (_, i) => rd(`${Y}-03-01`, 80, { whs_score_id: `e${i}`, course_id: 'a', course_name: 'Course a' }));
    for (const p of [{}, { isOwnProfile: false, ownerFirstName: 'Billy' }, { isOwnProfile: false, ownerFirstName: null }]) {
      s.rounds = set(9);
      const nine = mount(p);
      const t9 = q(nine.container, '[data-pr101-where] [data-ov48-head]')!.textContent;
      const chip = q(nine.container, '[data-pr101-where] [data-pr101-early]');
      expect(chip).not.toBeNull();
      expect(chip!.className).toBe('pr101-ochip pr101-early');
      nine.unmount();
      s.rounds = set(10);
      const ten = mount(p);
      expect(q(ten.container, '[data-pr101-where] [data-ov48-head]')).not.toBeNull();
      expect(q(ten.container, '[data-pr101-early]')).toBeNull();
      expect(q(ten.container, '[data-pr101-where] [data-ov48-head]')!.textContent).toBe(t9);
      ten.unmount();
    }
  });
  it('addendum D revised: 18-hole head, separate nine-hole line, nine-only head, singulars, own and visitor', () => {
    const f = (d: string, o = {}) => rd(`${Y}-${d}`, 80, o);
    const n9 = (d: string) => f(d, { total_holes: 9, is_nine_hole: true });
    const head = (c: HTMLElement) => q(c, '[data-pr101-season] [data-ov48-head]')!.textContent;
    const voices = [
      { p: {}, who: 'You also played' },
      { p: { isOwnProfile: false, ownerFirstName: 'Billy' }, who: 'Billy also played' },
      { p: { isOwnProfile: false, ownerFirstName: null }, who: 'They also played' },
    ];
    for (const { p, who } of voices) {
      // 18-hole only: no second line; singular n18.
      s.rounds = [f('03-01')];
      let m = mount(p);
      expect(head(m.container)).toContain(`1 18-hole round in ${Y}, averaging 80.0`);
      expect(q(m.container, '[data-pr101-nine]')).toBeNull();
      m.unmount();
      // Both: head plus the line; singular n9, then plural.
      s.rounds = [f('03-01'), f('03-02'), n9('03-03')];
      m = mount(p);
      expect(head(m.container)).toContain(`2 18-hole rounds in ${Y}, averaging 80.0`);
      expect(q(m.container, '[data-pr101-nine]')!.textContent).toBe(`${who} 1 nine-hole round`);
      if (p.isOwnProfile === false) expect(`${head(m.container)} ${q(m.container, '[data-pr101-nine]')!.textContent}`).not.toMatch(/\b(?:you|your)\b/i);
      m.unmount();
      s.rounds = [f('03-01'), n9('03-03'), n9('03-04')];
      m = mount(p);
      expect(q(m.container, '[data-pr101-nine]')!.textContent).toBe(`${who} 2 nine-hole rounds`);
      m.unmount();
      // Nine-hole only: the V3 head, no average, no line, never "0 18-hole".
      s.rounds = [n9('03-03'), n9('03-04')];
      m = mount(p);
      expect(head(m.container)).toContain(`2 nine-hole rounds in ${Y}`);
      expect(head(m.container)).not.toContain('averaging');
      expect(head(m.container)).not.toContain('0 18-hole');
      expect(q(m.container, '[data-pr101-nine]')).toBeNull();
      m.unmount();
    }
    expect(R.headSentence([n9('03-03')], Y, Y, own)).toBe(`1 nine-hole round in ${Y}`);
  });
});

describe('Brief 105 addendum E', () => {
  it('AA: Where you play counts only scored full-18 rounds; an unscored 18 counts nowhere', () => {
    const rows = [rd(`${Y}-03-01`, 80), rd(`${Y}-03-02`, 81), rd(`${Y}-03-03`, null), rd(`${Y}-03-04`, 79, { course_id: 'west', course_name: 'West' }), rd(`${Y}-03-05`, 78, { course_id: 'west', course_name: 'West' })];
    const w = R.wherePlay(rows)!;
    expect(w.total).toBe(4);
    expect(w.rows.map((r) => r.rounds)).toEqual([2, 2]);
    expect(w.rows.map((r) => r.pct)).toEqual([50, 50]);
  });
  it('AE: a period with no scored full 18 hides the three tiles and the year chart; head and chips stay', () => {
    s.rounds = [rd(`${Y}-03-01`, 40, { is_nine_hole: true, total_holes: 9 }), rd(`${Y - 1}-03-01`, 41, { is_nine_hole: true, total_holes: 9 })];
    const { container } = mount();
    expect(q(container, '[data-pr101-season]')).not.toBeNull();
    expect(container.querySelectorAll('[data-pr101-tile]')).toHaveLength(0);
    expect(q(container, '[data-pr101-year]')).toBeNull();
    expect(container.querySelectorAll('[data-pr101-chip]').length).toBeGreaterThan(0);
  });
});
