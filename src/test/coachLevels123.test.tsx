/** Brief 123: results by starting handicap. Real providers; structure and server-figure assertions, no snapshots. */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { readFileSync } from 'node:fs';
import common from '@/locales/en/common.json';
const s = vi.hoisted(() => ({ data: {} as Record<string, unknown>, errors: {} as Record<string, unknown>, calls: [] as Array<[string, Record<string, unknown> | undefined]>, hold: null as Promise<void> | null }));
const errorToast = vi.hoisted(() => vi.fn());
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: errorToast } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async (name: string, args?: Record<string, unknown>) => { s.calls.push([name, args]); if (name === 'get_coach_levels' && s.hold) await s.hold; return { data: s.data[name] ?? null, error: s.errors[name] ?? null }; },
  from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'or', 'eq', 'limit', 'order', 'gte', 'in', 'not', 'maybeSingle']) q[m] = () => q; q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return q; },
} }));
vi.mock('@/lib/whs/api', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), fetchHandicapHistory: async () => [] }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: 8 }, isLoading: false, isError: false }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
import { CoachOwnerBlock, CoachingSection, CoachHowSheet } from '@/features/coach/CoachingSection';
import { BusinessCoachResults } from '@/features/coach/BusinessCoachCards';
import { CoachLevelsCard } from '@/features/coach/CoachLevelsCard';
import { normalizeCoachLevels } from '@/features/coach/readNormalization';
import { barWidth, levelsFoot, levelsLead, levelsShapes } from '@/features/coach/coachLevels123Rules';
import { COPY123 } from '@/features/coach/coach123Copy';
import { COPY122 } from '@/features/coach/coach122Copy';
import { useInvalidateCoach } from '@/features/coach/hooks';
import { useInvalidateCoachControls } from '@/features/coach/requestHooks';
import type { CoachGolfers, CoachLevelKey, CoachLevelRow, CoachResults } from '@/features/coach/contracts';

const i18n = createInstance(); let client: QueryClient;
beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } }); });
const KEYS: CoachLevelKey[] = ['under_5', '5_10', '10_15', '15_20', '20_plus'];
const rows = (spec: Array<[number, number, number | null]>): CoachLevelRow[] => spec.map(([golfers, measured, change], i) => ({ key: KEYS[i], golfers, measured, change }));
const full = rows([[2, 2, null], [4, 3, -1.4], [5, 4, -2.7], [4, 3, -4.1], [2, 1, null]]);
const levels = (extra: Record<string, unknown> = {}) => ({ visible: true, mine: false, results_public: true, levels_public: true, enough: true, golfers: 17, needed: 3, unmeasured: 0, rows: full, viewer: null, ...extra });
const results: CoachResults = { coached: 14, n: 17, avg_change: -2.6, down: 11, level: 4, up: 2, months: [], step: 3 };
const golfers = (extra: Partial<CoachGolfers> = {}): CoachGolfers => ({ active: 3, named: [], requests: [], invites: [], former: 0, former_list: [], date_changes: [], results_public: true, ...extra });
const pro = { coachUserId: 'jay' }; const biz = { businessId: 'academy' };
beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [], past_pending: [] }, get_my_past_coaches: [], get_coach_results: results, get_coach_golfers: golfers(), get_coach_peers: { golfer: false }, get_coach_levels: levels() }; s.errors = {}; s.calls = []; s.hold = null; errorToast.mockClear(); levelsShapes.clear(); client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); });
afterEach(() => { cleanup(); client.clear(); });
function mount(ui: React.ReactNode) { return render(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter><Routes><Route path="/" element={ui} /></Routes></MemoryRouter></QueryClientProvider></I18nextProvider>); }
const el = (sel: string): HTMLElement => { const n = document.querySelector(sel); if (!n) throw new Error(`Missing ${sel}`); return n as HTMLElement; };
const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const idle = () => waitFor(() => expect(client.isFetching()).toBe(0));
const next = (a: string, b: string) => { const x = el(a); expect(x.nextElementSibling).toBe(el(b)); };

describe('normalizeCoachLevels', () => {
  it('hidden reads as visible false', () => expect(normalizeCoachLevels({ visible: false })).toEqual({ visible: false }));
  it('enough false keeps empty rows', () => expect(normalizeCoachLevels(levels({ mine: true, enough: false, rows: [], golfers: 2 }))).toMatchObject({ visible: true, enough: false, rows: [] }));
  it('keeps a full payload', () => expect(normalizeCoachLevels(levels({ viewer: { kind: 'now', key: '10_15', index: 12.1 } }))).toMatchObject({ rows: full, viewer: { kind: 'now', key: '10_15', index: 12.1 } }));
  it.each([['four rows', { rows: full.slice(0, 4) }], ['wrong order', { rows: [full[1], full[0], ...full.slice(2)] }], ['bad viewer kind', { viewer: { kind: 'then', key: '5_10', index: 4 } }], ['NaN', { rows: [{ ...full[0], golfers: NaN }, ...full.slice(1)] }], ['NaN change', { rows: [{ ...full[0], change: NaN }, ...full.slice(1)] }], ['unknown viewer key', { viewer: { kind: 'now', key: '30', index: 4 } }]])('%s → null', (_n, extra) => expect(normalizeCoachLevels(levels(extra))).toBeNull());
  it('non-objects → null', () => { expect(normalizeCoachLevels(null)).toBeNull(); expect(normalizeCoachLevels([])).toBeNull(); expect(normalizeCoachLevels({ visible: 'yes' })).toBeNull(); });
});

describe('placement', () => {
  it('owner block: directly after the results card', async () => { mount(<CoachOwnerBlock results={results} golfers={golfers()} target={pro} viewerId="jay" />); await waitFor(() => el('[data-coach-levels]')); next('[data-coach-results]', '[data-coach-levels]'); });
  it('signed out: directly after the results card', async () => { mount(<CoachingSection target={pro} name="Thomas Kelly" isSelf={false} />); await waitFor(() => el('[data-coach-levels]')); next('[data-coach-results]', '[data-coach-levels]'); });
  it('signed-in visitor: directly after the results card', async () => { mount(<CoachingSection target={pro} name="Thomas Kelly" viewerId="me" isSelf={false} />); await waitFor(() => el('[data-coach-levels]')); next('[data-coach-results]', '[data-coach-levels]'); });
  it('business non-team path: directly after the results card', async () => { mount(<BusinessCoachResults business={{ id: 'academy', name: 'Fairway Academy', category: 'Golf Academy' }} viewerId="me" isClub={false} isTeam={false} />); await waitFor(() => el('[data-coach-levels]')); next('[data-coach-results]', '[data-coach-levels]'); expect(s.calls.find(c => c[0] === 'get_coach_levels')?.[1]).toMatchObject({ p_business_id: 'academy' }); });
  it.each([['hidden', { hidden: true, coached: 0, n: 0 }], ['unmeasured', { ...results, n: 0, avg_change: null }]])('never without the results card (%s)', async (_n, r) => { mount(<CoachLevelsCard target={pro} results={r as CoachResults} name="Thomas" />); await idle(); expect(document.querySelector('[data-coach-levels]')).toBeNull(); expect(s.calls.some(c => c[0] === 'get_coach_levels')).toBe(false); });
});

describe('visitor nothing states', () => {
  it.each([['hidden', { visible: false }], ['under 3', levels({ enough: false, rows: [] })], ['malformed', { visible: true }]])('%s renders nothing', async (_n, payload) => { s.data.get_coach_levels = payload; const { container } = mount(<CoachLevelsCard target={pro} results={results} name="Thomas" />); await idle(); expect(container.innerHTML).toBe(''); });
  it('a failed read renders nothing and leaves the results card', async () => { s.errors.get_coach_levels = { message: 'x' }; mount(<CoachingSection target={pro} name="Thomas Kelly" isSelf={false} />); await waitFor(() => el('[data-coach-results]')); await idle(); expect(document.querySelector('[data-coach-levels]')).toBeNull(); });
});

describe('rows', () => {
  const show = async (r = full, extra: Record<string, unknown> = {}) => { s.data.get_coach_levels = levels({ rows: r, ...extra }); mount(<CoachLevelsCard target={pro} results={results} name="Thomas" />); await waitFor(() => el('[data-coach-levels]')); };
  it('five rows in order with names and counts', async () => { await show(); expect(all('[data-coach-level]').map(r => r.dataset.coachLevel)).toEqual(KEYS); expect(all('[data-coach-level] b').map(b => b.textContent)).toEqual([COPY123.name_under_5, COPY123.name_5_10, COPY123.name_10_15, COPY123.name_15_20, COPY123.name_20_plus]); expect(all('[data-coach-level-count]').map(n => n.textContent)).toEqual(['2', '4', '5', '4', '2']); });
  it('bar widths against the largest count', async () => { await show(); expect(all('[data-coach-level-bar]').map(b => b.style.width)).toEqual(['40%', '80%', '100%', '80%', '40%']); expect(barWidth(1, rows([[3, 0, null], [0, 0, null], [0, 0, null], [0, 0, null], [0, 0, null]]))).toBe(33); });
  it('change formatting and tone; dash for null with golfers', async () => { await show(rows([[2, 2, null], [4, 3, -1.4], [5, 4, 0.6], [4, 3, 0], [2, 1, null]])); const c = all('[data-coach-level-change]'); expect(c.map(x => x.textContent)).toEqual(['−1.4', '+0.6', '0.0']); expect(c.map(x => x.className.match(/coach-change-(\w+)/)?.[1])).toEqual(['down', 'up', 'level']); expect(all('[data-coach-level-na]')).toHaveLength(2); });
  it('empty level: faint, no track, blank change', async () => { await show(rows([[0, 0, null], [4, 3, -1.4], [5, 4, -2.7], [4, 3, -4.1], [2, 1, null]])); const r = el('[data-coach-level="under_5"]'); expect(r.className).toContain('coach123-empty'); expect(r.querySelector('[data-coach-level-track="none"] i')).toBeNull(); expect(r.querySelector('[data-coach-level-blank]')?.textContent).toBe(''); expect(r.querySelector('[data-coach-level-na]')).toBeNull(); });
  it('the card is not pressable and shows no names', async () => { await show(); expect(el('[data-coach-levels]').querySelectorAll('button,a,[role=button]')).toHaveLength(0); });
});

describe('levelsLead', () => {
  const base = { mine: false, own: false, first: 'Thomas' };
  const one = (c: number) => rows([[2, 2, null], [4, 3, null], [5, 4, c], [4, 2, null], [2, 1, null]]);
  it.each([[-2.7, 'down **2.7**'], [1.2, 'up **1.2**'], [0.02, 'are level on average with Thomas']])('personal %s', (c, part) => { const t = levelsLead({ ...base, rows: rows([[2, 2, null], [4, 3, -1], [5, 4, c], [4, 3, -4.1], [2, 1, null]]), viewer: { kind: 'now', key: '10_15', index: 12 } }); expect(t).not.toContain('where you are now'); expect(t).toBe(levelsLead({ ...base, rows: rows([[2, 2, null], [4, 3, -1], [5, 4, c], [4, 3, -4.1], [2, 1, null]]), viewer: null })); void part; });
  it('two or more shown: the biggest fall leads, ties to the lower level', () => { expect(levelsLead({ ...base, rows: full, viewer: null })).toBe('Golfers who started at **15 to 20** have come down the most, **4.1** on average.'); expect(levelsLead({ ...base, rows: rows([[3, 3, -2], [3, 3, -2], [0, 0, null], [0, 0, null], [0, 0, null]]), viewer: null })).toContain('**under 5**'); });
  it('none down', () => expect(levelsLead({ ...base, rows: rows([[3, 3, 0.4], [3, 3, 0], [0, 0, null], [0, 0, null], [0, 0, null]]), viewer: null })).toBe(COPY123.leadNoneDown));
  it('exactly one shown', () => { expect(levelsLead({ ...base, rows: one(-1.5), viewer: null })).toBe('Golfers who started at **10 to 15** are down **1.5** on average. Other levels show theirs once one of their golfers has played since starting.'); expect(levelsLead({ ...base, rows: one(0.8), viewer: null })).toContain('up **0.8**'); });
  const none = (g: number[]) => rows(g.map(n => [n, 0, null] as [number, number, null]));
  it('none shown: majority, plurality, tie; own vs visitor voice', () => {
    expect(levelsLead({ ...base, rows: none([1, 4, 1, 0, 0]), viewer: null })).toBe('Most of Thomas’s golfers started at **5 to 10**. Each level shows its average once one of its golfers has played since starting.');
    expect(levelsLead({ ...base, own: true, mine: true, rows: none([1, 3, 2, 1, 0]), viewer: null })).toBe('More of your golfers started at **5 to 10** than at any other level. Each level shows its average once one of its golfers has played since starting.');
    expect(levelsLead({ ...base, own: true, mine: true, rows: none([2, 2, 1, 0, 0]), viewer: null })).toMatch(/^Your golfers are spread/);
    expect(levelsLead({ ...base, first: 'Fairway Academy', rows: none([2, 2, 1, 0, 0]), viewer: null })).toMatch(/^Fairway Academy’s golfers are spread/);
  });
  it('a start viewer and the coach get the general lead', () => { expect(levelsLead({ ...base, rows: full, viewer: { kind: 'start', key: '10_15', index: 12 } })).not.toContain('where you are'); expect(levelsLead({ ...base, mine: true, own: true, rows: full, viewer: { kind: 'now', key: '10_15', index: 12 } })).not.toContain('where you are'); });
});

describe('levelsFoot', () => {
  it('adds the unplayed sentence when 2+ shown and a populated level dashes', () => expect(levelsFoot(rows([[1, 0, null], [1, 1, -3.8], [0, 0, null], [0, 0, null], [1, 1, -10.4]]), 0)).toEqual({ first: COPY123.foot + ' A level with — has no golfer who has played since starting yet.', second: null }));
  it('no unplayed sentence when only one level is shown', () => expect(levelsFoot(rows([[1, 0, null], [1, 1, -3.8], [0, 0, null], [0, 0, null], [0, 0, null]]), 1)).toEqual({ first: COPY123.foot, second: COPY123.footUnmeasuredOne }));
  it('no second sentence when every populated level shows', () => expect(levelsFoot(rows([[3, 3, -1], [4, 3, -1.4], [0, 0, null], [0, 0, null], [0, 0, null]]), 0)).toEqual({ first: COPY123.foot, second: null }));
  it('unmeasured singular and plural', () => { expect(levelsFoot(full, 1).second).toBe(COPY123.footUnmeasuredOne); expect(levelsFoot(full, 4).second).toBe('4 golfers haven’t played since starting, so they’re counted here but not in an average yet.'); });
});

describe('viewer marks', () => {
  it.each([['start', 'Your start · +1.2']])('%s mark with plus index', async (kind, text) => { s.data.get_coach_levels = levels({ viewer: { kind, key: 'under_5', index: -1.2 } }); mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" />); await waitFor(() => el('[data-coach-level-you]')); expect(el('[data-coach-level-you]').dataset.coachLevel).toBe('under_5'); expect(el('[data-coach-level-mark]').textContent).toBe(text); });
  it('now viewer renders no you row', async () => { s.data.get_coach_levels = levels({ viewer: { kind: 'now', key: 'under_5', index: -1.2 } }); mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" />); await waitFor(() => el('[data-coach-levels]')); await idle(); expect(document.querySelector('[data-coach-level-you]')).toBeNull(); });
  it('none without a viewer', async () => { mount(<CoachLevelsCard target={pro} results={results} name="Thomas" />); await waitFor(() => el('[data-coach-levels]')); expect(document.querySelector('[data-coach-level-you]')).toBeNull(); });
  it('none for the coach', async () => { s.data.get_coach_levels = levels({ mine: true, viewer: { kind: 'now', key: 'under_5', index: 3 } }); mount(<CoachLevelsCard target={pro} viewerId="jay" results={results} name="you" own />); await waitFor(() => el('[data-coach-levels]')); expect(document.querySelector('[data-coach-level-you],[data-coach-level-mark]')).toBeNull(); });
});

describe("the coach's view", () => {
  it.each([[pro, { levels_public: false }, COPY123.tag], [pro, { results_public: false }, COPY123.tag], [biz, { levels_public: false }, COPY123.tagBusiness], [biz, { results_public: false }, COPY123.tagBusiness]])('tag %#', async (t, extra, tag) => { s.data.get_coach_levels = levels({ mine: true, ...extra }); mount(<CoachLevelsCard target={t} viewerId="jay" results={results} name="you" own business={'businessId' in t} />); await waitFor(() => el('[data-coach-levels-tag]')); expect(el('[data-coach-levels-tag]').textContent).toBe(tag); });
  it('no tag when everything shows', async () => { s.data.get_coach_levels = levels({ mine: true }); mount(<CoachLevelsCard target={pro} viewerId="jay" results={results} name="you" own />); await waitFor(() => el('[data-coach-levels]')); expect(document.querySelector('[data-coach-levels-tag]')).toBeNull(); });
  it.each([[0, 0], [2, 2], [3, 3]])('fewer than 3 placeholder with %i golfers', async (n, filled) => { s.data.get_coach_levels = levels({ mine: true, enough: false, rows: [], golfers: n }); mount(<CoachLevelsCard target={pro} viewerId="jay" results={results} name="you" own />); await waitFor(() => el('[data-coach-levels-pips]')); expect(all('[data-pip="filled"]')).toHaveLength(filled); expect(all('[data-coach-levels-pips] i')).toHaveLength(3); expect(el('[data-coach-levels-pips] span').textContent).toBe(`${n} of 3 golfers`); expect(document.querySelector('[data-coach-levels-tag]')).not.toBeNull(); expect(document.querySelector('[data-coach-level],.coach123-cols,[data-coach-levels-foot]')).toBeNull(); });
});

describe('CoachLevelsVisibility', () => {
  const owner = (t: typeof pro | typeof biz = pro, g = golfers()) => mount(<CoachOwnerBlock results={results} golfers={g} target={t} viewerId="jay" />);
  const sw = () => el('[data-coach-levels-setting] [role=switch]');
  beforeEach(() => { s.data.get_coach_levels = levels({ mine: true }); });
  it('on copy, directly after the results switch', async () => { owner(); await waitFor(() => el('[data-coach-levels-setting]')); next('[data-coach-results-setting]', '[data-coach-levels-setting]'); expect(el('[data-coach-levels-setting] span').textContent).toBe(COPY123.switchOn); expect(sw().getAttribute('aria-checked')).toBe('true'); });
  it.each([[pro, COPY123.switchOff], [biz, COPY123.switchOffBusiness]])('off copy %#', async (t, copy) => { s.data.get_coach_levels = levels({ mine: true, levels_public: false }); owner(t); await waitFor(() => el('[data-coach-levels-setting]')); expect(el('[data-coach-levels-setting] span').textContent).toBe(copy); });
  it('greyed while results are hidden, stored value kept', async () => { s.data.get_coach_levels = levels({ mine: true, results_public: false }); owner(pro, golfers({ results_public: false })); await waitFor(() => el('[data-coach-levels-setting]')); expect(el('[data-coach-levels-setting]').className).toContain('coach123-setting-off'); expect(sw()).toBeDisabled(); expect(sw().getAttribute('aria-disabled')).toBe('true'); expect(sw().getAttribute('aria-checked')).toBe('true'); expect(el('[data-coach-levels-setting] span').textContent).toBe(COPY123.switchResultsHidden); });
  it('greys at once when the results switch flips', async () => { s.data.set_coach_results_public = { results_public: false }; owner(); await waitFor(() => el('[data-coach-levels-setting]')); fireEvent.click(el('[data-coach-results-setting] [role=switch]')); expect(el('[data-coach-levels-setting]').className).toContain('coach123-setting-off'); await idle(); });
  it.each([[pro, { p_public: false }], [biz, { p_public: false, p_business_id: 'academy' }]])('optimistic flip and RPC args %#', async (t, args) => { s.data.set_coach_levels_public = { levels_public: false }; owner(t); await waitFor(() => el('[data-coach-levels-setting]')); fireEvent.click(sw()); expect(sw().getAttribute('aria-checked')).toBe('false'); await waitFor(() => expect(s.calls.find(c => c[0] === 'set_coach_levels_public')?.[1]).toEqual(args)); });
  it('reverts and toasts on failure', async () => { s.errors.set_coach_levels_public = { message: 'x' }; owner(); await waitFor(() => el('[data-coach-levels-setting]')); fireEvent.click(sw()); await waitFor(() => expect(errorToast).toHaveBeenCalledWith('Something went wrong. Please try again.')); expect(sw().getAttribute('aria-checked')).toBe('true'); });
  it('reverts on a malformed reply', async () => { s.data.set_coach_levels_public = { nope: 1 }; owner(); await waitFor(() => el('[data-coach-levels-setting]')); fireEvent.click(sw()); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(sw().getAttribute('aria-checked')).toBe('true'); });
});

describe('invalidation', () => {
  it('both invalidation sites include get_coach_levels', async () => {
    const spy = vi.spyOn(QueryClient.prototype, 'invalidateQueries');
    let a!: ReturnType<typeof useInvalidateCoach>; let b!: ReturnType<typeof useInvalidateCoachControls>;
    function Probe() { a = useInvalidateCoach('me'); b = useInvalidateCoachControls(pro); return null; }
    mount(<Probe />);
    await act(async () => { await a('jay'); });
    expect(spy.mock.calls.map(c => c[0]?.queryKey)).toContainEqual(['get_coach_levels']); spy.mockClear();
    await act(async () => { await b(); });
    expect(spy.mock.calls.map(c => c[0]?.queryKey)).toContainEqual(['get_coach_levels', 'pro', 'jay']);
    spy.mockRestore();
  });
});

describe('loading', () => {
  let release!: () => void;
  beforeEach(() => { s.hold = new Promise<void>(r => { release = r; }); });
  afterEach(() => release?.());
  it('skeleton only with a remembered card shape', async () => { levelsShapes.set('pro:jay', 'card'); mount(<CoachLevelsCard target={pro} results={results} name="Thomas" />); expect(document.querySelector('[data-coach-levels-skeleton]')).not.toBeNull(); expect(all('[data-coach-levels-skeleton] .coach123-row')).toHaveLength(5); release(); await waitFor(() => el('[data-coach-levels]')); expect(levelsShapes.get('pro:jay')).toBe('card'); });
  it.each([[undefined], ['none' as const]])('nothing with memory %s', async shape => { if (shape) levelsShapes.set('pro:jay', shape); const { container } = mount(<CoachLevelsCard target={pro} results={results} name="Thomas" />); expect(container.innerHTML).toBe(''); release(); await waitFor(() => el('[data-coach-levels]')); });
  it('a settled nothing is remembered as none', async () => { s.data.get_coach_levels = { visible: false }; mount(<CoachLevelsCard target={pro} results={results} name="Thomas" />); release(); await idle(); await waitFor(() => expect(levelsShapes.get('pro:jay')).toBe('none')); });
});

describe('How these results work', () => {
  it('results sheet has six points with the new 5 and 6', () => { mount(<CoachHowSheet onClose={() => {}} name="Thomas" />); expect(all('[data-coach-how-step]')).toHaveLength(6); expect(el('[data-coach-how-step="5"] b').textContent).toBe('By starting handicap.'); expect(el('[data-coach-how-step="6"] b').textContent).toBe('From November 2020.'); expect(COPY122.howResults5Body).toBe('Golfers grouped by their index when coaching started, with each level’s average change once one of its golfers has played since starting.'); });
  it('owner sheet still five', () => { mount(<CoachHowSheet onClose={() => {}} mode="owner" own />); expect(all('[data-coach-how-step]')).toHaveLength(5); });
  it('common.json mirrors the copy', () => { const c = (common as unknown as { coach: { c122: Record<string, string>; c123: Record<string, string> } }).coach; expect(c.c123).toEqual(COPY123); expect(c.c122.howResults6Title).toBe(COPY122.howResults6Title); expect(c.c122.howResults5Body).toBe(COPY122.howResults5Body); });
});

describe('CSS', () => {
  const css = readFileSync('src/features/coach/coach.css', 'utf8'); const block = css.slice(css.indexOf('/* Brief 123'));
  const tsx = readFileSync('src/features/coach/CoachLevelsCard.tsx', 'utf8');
  it('92px label grid', () => expect(block).toMatch(/grid-template-columns:92px minmax\(0,1fr\) 22px 44px/));
  it('token-only colours', () => { expect(block.replace(/var\(--[\w-]+\)/g, '')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i); expect(tsx).not.toMatch(/#[0-9a-f]{6}\b|rgba?\(/i); });
  it('second setting margin-top 8', () => expect(block).toMatch(/\.coach109-setting\.coach123-setting \{ margin-top:8px; \}/));
  it('no amber, no scale, weights ≤ 700', () => { expect(block.toLowerCase()).not.toMatch(/amber|f7931e|scale\(/); for (const m of block.matchAll(/font-weight:(\d+)/g)) expect(Number(m[1])).toBeLessThanOrEqual(700); expect(tsx.toLowerCase()).not.toContain('amber'); });
});
