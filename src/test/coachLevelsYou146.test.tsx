/** Brief 146: the levels card marks the viewer only when this coach coached them (kind 'start'). */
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

describe('Brief 146: viewer mark only when coached by this coach', () => {
  it("(a) a 'now' viewer gets no you row and the general lead", async () => {
    s.data.get_coach_levels = levels({ viewer: { kind: 'now', key: '10_15', index: 12.1 } });
    mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" />);
    await waitFor(() => el('[data-coach-levels-lead]')); await idle();
    expect(document.querySelector('[data-coach-level-you]')).toBeNull();
    expect(document.querySelector('[data-coach-level-mark]')).toBeNull();
    expect(el('[data-coach-levels-lead]').textContent).not.toContain('where you are now');
    expect(levelsLead({ rows: full, viewer: { kind: 'now', key: '10_15', index: 12.1 }, mine: false, own: false, first: 'Thomas' })).toBe(levelsLead({ rows: full, viewer: null, mine: false, own: false, first: 'Thomas' }));
  });
  it("(b) a 'start' viewer keeps the Your start mark on its row", async () => {
    s.data.get_coach_levels = levels({ viewer: { kind: 'start', key: '10_15', index: 12.1 } });
    mount(<CoachLevelsCard target={pro} viewerId="me" results={results} name="Thomas" />);
    await waitFor(() => el('[data-coach-level-you]'));
    expect(el('[data-coach-level-you]').dataset.coachLevel).toBe('10_15');
    expect(el('[data-coach-level-mark]').textContent).toBe('Your start · 12.1');
  });
  it('(c) the coach own view is unchanged', async () => {
    s.data.get_coach_levels = levels({ mine: true, viewer: { kind: 'now', key: '10_15', index: 12.1 } });
    mount(<CoachLevelsCard target={pro} viewerId="jay" results={results} name="Thomas" />);
    await waitFor(() => el('[data-coach-levels-lead]')); await idle();
    expect(document.querySelector('[data-coach-level-you]')).toBeNull();
    expect(el('[data-coach-levels-lead]').textContent).not.toContain('where you are now');
  });
});
