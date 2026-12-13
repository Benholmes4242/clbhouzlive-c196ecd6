/** Brief 173 — Profile lockdown, phase 2: every app read of a locked
 * user_profiles column goes through get_my_profile, get_profile_private or
 * admin_get_user_profiles. Part one is the source guard (§3); part two proves
 * each moved read calls the function it was moved to (§4). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

/* ───────────────────────── §3 the guard ───────────────────────── */

const LOCKED_A = ['gender', 'notification_preferences', 'phone', 'suspension_reason', 'suspended_by', 'verification_notes', 'verified_business_notes', 'golfer_verified_by', 'verification_reviewed_by', 'eg_recent_rounds'];
const LOCKED_B = ['eg_handicap_index', 'manual_handicap_index', 'home_club', 'home_club_id', 'home_club_business_id', 'home_club_pending_name', 'home_club_pending_key', 'primary_club_id'];
const LOCKED = [...LOCKED_A, ...LOCKED_B];
const lockedIn = (text: string) => Array.from(new Set(text.match(new RegExp(`(?<![A-Za-z0-9_])(${LOCKED.join('|')})(?![A-Za-z0-9_])`, 'g')) ?? []));

/** Functions that read with the service-role key: the lock on members' and
 * guests' direct access does not apply to them. One line of reason each. */
const SERVICE_ROLE_EXCEPTIONS: Record<string, string> = {
  'supabase/functions/admin-role-manage/index.ts': 'list_admins reads home_club on `svc`, the service-role client; the caller client only resolves auth.getUser.',
  'supabase/functions/compute-golfer-eligibility-signals/index.ts': 'batch signal job; its only client is created with the service-role key.',
  'supabase/functions/gam-evaluator/index.ts': 'gamification evaluator; its only data client is created with the service-role key.',
  'supabase/functions/onboarding-nudges/index.ts': 'scheduled nudge job; its only client is created with the service-role key.',
};

const FILTERS = new Set(['eq', 'neq', 'in', 'is', 'not', 'or', 'order', 'ilike', 'like', 'gt', 'gte', 'lt', 'lte', 'filter', 'match', 'contains', 'overlaps', 'textSearch']);

/** The statement a `.from('user_profiles')` starts: the whole method chain. */
function chainFrom(src: string, start: number): string {
  let depth = 0; let quote: string | null = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') {
      depth--;
      if (depth < 0) return src.slice(start, i);
      if (depth === 0) {
        let j = i + 1;
        while (j < src.length && /\s/.test(src[j])) j++;
        while (src[j] === '/' && src[j + 1] === '/') { j = src.indexOf('\n', j); if (j < 0) return src.slice(start); while (j < src.length && /\s/.test(src[j])) j++; }
        if (src[j] === '.' || ((src[j] === '?' || src[j] === '!') && src[j + 1] === '.')) { i = j - 1; continue; }
        return src.slice(start, i + 1);
      }
    }
  }
  return src.slice(start);
}

function callsIn(chain: string): Array<{ method: string; arg: string }> {
  const out: Array<{ method: string; arg: string }> = [];
  const re = /\.\s*([a-zA-Z]+)\s*\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(chain))) {
    let i = m.index + m[0].length; let depth = 1; let quote: string | null = null; const from = i;
    for (; i < chain.length && depth > 0; i++) {
      const c = chain[i];
      if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
      if (c === "'" || c === '"' || c === '`') quote = c;
      else if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth--;
    }
    out.push({ method: m[1], arg: chain.slice(from, i - 1) });
    re.lastIndex = m.index + m[0].length;
  }
  return out;
}

/** Every forbidden read in one file's text, as "line N: what". */
function violations(src: string): string[] {
  const out: string[] = [];
  const lineOf = (index: number) => src.slice(0, index).split('\n').length;
  const from = /\.from\(\s*['"`]user_profiles['"`]\s*(?:as\s+\w+\s*)?\)/g;
  let m: RegExpExecArray | null;
  while ((m = from.exec(src))) {
    const calls = callsIn(chainFrom(src, m.index));
    for (const call of calls) {
      const arg = call.arg.trim();
      if (call.method === 'select') {
        if (arg === '') out.push(`line ${lineOf(m.index)}: bare .select()`);
        else if (!/^['"`]/.test(arg)) out.push(`line ${lineOf(m.index)}: select is not a literal (${arg.slice(0, 40)})`);
        else {
          if (arg.includes('*')) out.push(`line ${lineOf(m.index)}: select '*'`);
          for (const column of lockedIn(arg)) out.push(`line ${lineOf(m.index)}: select names ${column}`);
        }
      } else if (FILTERS.has(call.method)) {
        for (const column of lockedIn(arg)) out.push(`line ${lineOf(m.index)}: ${call.method} on ${column}`);
      }
    }
  }
  const embed = /user_profiles\s*(?:[!:][A-Za-z0-9_]+)*\s*\(/g;
  while ((m = embed.exec(src))) {
    if (/from\(\s*['"`]?$/.test(src.slice(Math.max(0, m.index - 8), m.index))) continue;
    const lineStart = src.lastIndexOf('\n', m.index) + 1;
    if (/^\s*(\/\/|\*|\/\*)/.test(src.slice(lineStart, m.index))) continue;
    let i = m.index + m[0].length; let depth = 1; const start = i;
    for (; i < src.length && depth > 0; i++) { if (src[i] === '(') depth++; else if (src[i] === ')') depth--; }
    const arg = src.slice(start, i - 1);
    if (arg.includes('*')) out.push(`line ${lineOf(m.index)}: embedded user_profiles(*)`);
    for (const column of lockedIn(arg)) out.push(`line ${lineOf(m.index)}: embedded user_profiles names ${column}`);
  }
  if (/table:\s*['"`]user_profiles['"`]/.test(src)) out.push('realtime subscription on user_profiles');
  return out;
}

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name === '__tests__' || name === 'node_modules' || path === join('src', 'test')) continue;
      sourceFiles(path, out);
    } else if (/\.tsx?$/.test(name) && !/[._]test\.tsx?$/.test(name) && path !== join('src', 'integrations', 'supabase', 'types.ts')) out.push(path);
  }
  return out;
}

const scanned = [...sourceFiles('src'), ...sourceFiles(join('supabase', 'functions'))];
const found = scanned.flatMap((file) => violations(readFileSync(file, 'utf8')).map((what) => ({ file: file.split('\\').join('/'), what })));
const outside = found.filter((v) => !(v.file in SERVICE_ROLE_EXCEPTIONS)).map((v) => `${v.file} ${v.what}`);

describe('Brief 173 guard: the scanner catches every forbidden shape', () => {
  const one = (src: string) => violations(src);
  it('flags select star, a bare select and a select that is not a literal', () => {
    expect(one("supabase.from('user_profiles').select('*').eq('id', id)")).toEqual(["line 1: select '*'"]);
    expect(one("supabase.from('user_profiles').update(p).eq('id', id).select()")).toEqual(['line 1: bare .select()']);
    expect(one("supabase.from('user_profiles').select(COLUMNS).eq('id', id)")).toEqual(['line 1: select is not a literal (COLUMNS)']);
  });
  it.each(LOCKED)('flags the locked column %s in a select list', (column) => {
    expect(one(`supabase\n  .from("user_profiles")\n  .select('id, ${column}')\n  .eq('id', id)`)).toEqual([`line 2: select names ${column}`]);
  });
  it('flags a filter or an order on a locked column, including inside an or() string', () => {
    expect(one("supabase.from('user_profiles').select('id').eq('primary_club_id', c)")).toEqual(['line 1: eq on primary_club_id']);
    expect(one("supabase.from('user_profiles' as any).select('id').order('eg_handicap_index')")).toEqual(['line 1: order on eg_handicap_index']);
    expect(one("supabase.from('user_profiles').select('id').or(`home_club.ilike.${q},username.ilike.${q}`)")).toEqual(['line 1: or on home_club']);
  });
  it('flags an embedded user_profiles select naming star or a locked column, and a realtime subscription', () => {
    expect(one("supabase.from('posts').select('id, user:user_profiles(*)')")).toEqual(['line 1: embedded user_profiles(*)']);
    expect(one("supabase.from('posts').select(`id, user_profiles!posts_fk ( id, gender )`)")).toEqual(['line 1: embedded user_profiles names gender']);
    expect(one("supabase.from('posts').select('id, user_profiles:user_id ( id, home_club )')")).toEqual(['line 1: embedded user_profiles names home_club']);
    expect(one("channel.on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'user_profiles' }, cb)")).toEqual(['realtime subscription on user_profiles']);
  });
  it('passes safe columns, lookalike names and reads that stop at the statement end', () => {
    expect(one("supabase.from('user_profiles').select('id, home_club_visibility, handicap_visibility, eg_app_connected, eg_visible, business_contact_phone').eq('id', id);\nconst gender = other.gender;")).toEqual([]);
    expect(one("supabase.from('user_profiles').update({ home_club: name }).eq('id', id).select('id')")).toEqual([]);
    expect(one("supabase.from('posts').select('id, user_profiles!inner( username, display_name )')")).toEqual([]);
  });
});

describe('Brief 173 guard: the codebase', () => {
  it('scans the app and the edge functions', () => {
    expect(scanned.length).toBeGreaterThan(1000);
    expect(scanned.some((f) => f.split('\\').join('/').startsWith('supabase/functions/'))).toBe(true);
    expect(scanned.some((f) => /[\\/]test[\\/]|__tests__|types\.ts$/.test(f) && f.includes('integrations'))).toBe(false);
  });
  it('has no direct read of a locked user_profiles column, star or bare select outside the service-role functions', () => {
    expect(outside).toEqual([]);
  });
  it.each(Object.keys(SERVICE_ROLE_EXCEPTIONS))('exception %s reads with the service-role key and still needs its exception', (file) => {
    const src = readFileSync(file, 'utf8');
    expect(src).toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(found.some((v) => v.file === file)).toBe(true);
    expect(SERVICE_ROLE_EXCEPTIONS[file].length).toBeGreaterThan(20);
  });
  it('join-request, which runs with the caller token, reads home clubs through the functions', () => {
    const src = readFileSync('supabase/functions/join-request/index.ts', 'utf8');
    expect(src).not.toContain('SERVICE_ROLE');
    expect(src).toContain("rpc('get_my_profile')");
    expect(src).toContain("rpc('get_profile_private', { p_ids: [game.host_user_id] })");
    expect(violations(src)).toEqual([]);
  });
});

/* ───────────────────────── §4 the moved reads ───────────────────────── */

type Reply = { data?: unknown; error?: unknown; count?: number | null };
type Op = { table: string; calls: Array<[string, unknown[]]> };
const h = vi.hoisted(() => ({
  ops: [] as Array<{ table: string; calls: Array<[string, unknown[]]> }>,
  rpc: vi.fn(),
  tables: {} as Record<string, unknown>,
  rpcs: {} as Record<string, (args: any) => { data?: unknown; error?: unknown }>,
  session: 'me' as string | null,
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => {
  const reply = (op: Op): Reply => {
    const configured = h.tables[op.table];
    const base: Reply = typeof configured === 'function' ? (configured as (o: Op) => Reply)(op) : { data: configured ?? [], error: null };
    const one = op.calls.some(([m]) => m === 'maybeSingle' || m === 'single');
    const data = one && Array.isArray(base.data) ? base.data[0] ?? null : base.data ?? null;
    return { count: Array.isArray(base.data) ? base.data.length : 0, error: null, ...base, data };
  };
  return { supabase: {
    auth: {
      getSession: async () => ({ data: { session: h.session ? { user: { id: h.session } } : null }, error: null }),
      getUser: async () => ({ data: { user: h.session ? { id: h.session } : null }, error: null }),
    },
    rpc: (name: string, args?: unknown) => {
      h.rpc(name, args);
      const answer = h.rpcs[name];
      return Promise.resolve(answer ? { error: null, ...answer(args) } : { data: null, error: null });
    },
    from: (table: string) => {
      const op: Op = { table, calls: [] };
      h.ops.push(op);
      const chain: any = new Proxy({}, { get: (_t, prop: string) => {
        if (prop === 'then') return (ok: (v: Reply) => unknown, no?: (e: unknown) => unknown) => Promise.resolve(reply(op)).then(ok, no);
        return (...args: unknown[]) => { op.calls.push([prop, args]); return chain; };
      } });
      return chain;
    },
  } };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.session ? { id: h.session, is_anonymous: false } : null, loading: false }) }));
vi.mock('@/lib/whs/hooks', async () => ({ ...(await vi.importActual<typeof import('@/lib/whs/hooks')>('@/lib/whs/hooks')), useWhsConnection: () => ({ data: null, isPending: false, isSuccess: true, isError: false, isLoading: false }) }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>
);
const profileOps = () => h.ops.filter((op) => op.table === 'user_profiles');
const selects = () => profileOps().flatMap((op) => op.calls.filter(([m]) => m === 'select').map(([, args]) => String(args[0] ?? '')));
const cleanSelects = () => { for (const s of selects()) { expect(s).not.toContain('*'); expect(lockedIn(s)).toEqual([]); expect(s.trim()).not.toBe(''); } };
const noLockedFilters = () => { for (const op of profileOps()) for (const [m, args] of op.calls) if (FILTERS.has(m)) expect(lockedIn(String(args[0]))).toEqual([]); };

const OWN = {
  id: 'me', username: 'ben', display_name: 'Ben Holmes', profile_photo_url: 'https://x/p.jpg', header_photo_url: null,
  home_club: 'Sundridge Park', primary_club_id: 'club-1', home_club_pending_name: null, home_club_visibility: 'friends',
  eg_handicap_index: 8.4, manual_handicap_index: 9, handicap_visibility: 'friends', gender: 'male', country: 'England',
  eg_app_connected: true, is_public: true, bio: 'Hello', user_type: 'personal', top_ten_visibility: 'public',
  is_verified_golfer: true, business_contact_email: 'ben@example.com', created_at: '2026-01-01T00:00:00Z', suspension_reason: 'Spam',
};
const PRIVATE = { id: 'them', home_club: 'Royal Blackheath', home_club_id: null, home_club_business_id: null, primary_club_id: 'club-2', home_club_visibility: 'public', home_club_pending_name: null, eg_handicap_index: 12.1, manual_handicap_index: 14, handicap_visibility: 'public', gender: null };
const HIDDEN = { ...PRIVATE, home_club: null, primary_club_id: null, eg_handicap_index: null, manual_handicap_index: null };

beforeEach(() => {
  h.ops.length = 0; h.rpc.mockClear(); h.tables = {}; h.session = 'me';
  h.rpcs = { get_my_profile: () => ({ data: [OWN] }), get_profile_private: () => ({ data: [PRIVATE] }), admin_get_user_profiles: () => ({ data: [{ ...OWN, id: 'them' }] }) };
});
afterEach(cleanup);

describe('Brief 173 useUserProfile', () => {
  it('reads your own row through get_my_profile and returns the same shape, field by field', async () => {
    const { useUserProfile } = await import('@/hooks/useUserProfile');
    const { result } = renderHook(() => useUserProfile('me'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(h.rpc).toHaveBeenCalledWith('get_my_profile', undefined);
    expect(h.rpc).not.toHaveBeenCalledWith('get_profile_private', expect.anything());
    expect(profileOps()).toEqual([]);
    for (const [field, value] of Object.entries(OWN)) expect((result.current.data as unknown as Record<string, unknown>)[field]).toEqual(value);
    expect(Object.keys(result.current.data ?? {}).sort()).toEqual(Object.keys(OWN).sort());
  });
  it('reads another member without star or a locked column, and takes home club and handicap from get_profile_private', async () => {
    h.tables.user_profiles = [{ id: 'them', username: 'jo', display_name: 'Jo', handicap_visibility: 'public', eg_app_connected: true }];
    const { useUserProfile } = await import('@/hooks/useUserProfile');
    const { result } = renderHook(() => useUserProfile('them'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(profileOps()).toHaveLength(1);
    cleanSelects();
    expect(h.rpc).not.toHaveBeenCalledWith('get_my_profile', undefined);
    expect(h.rpc).toHaveBeenCalledWith('get_profile_private', { p_ids: ['them'] });
    expect(result.current.data).toMatchObject({ id: 'them', username: 'jo', home_club: 'Royal Blackheath', primary_club_id: 'club-2', eg_handicap_index: 12.1, manual_handicap_index: 14, gender: null });
  });
  it('gives null, the same as no value, where the function hides or omits the member', async () => {
    h.tables.user_profiles = [{ id: 'them', username: 'jo', display_name: 'Jo' }];
    const { useUserProfile } = await import('@/hooks/useUserProfile');
    h.rpcs.get_profile_private = () => ({ data: [HIDDEN] });
    const hidden = renderHook(() => useUserProfile('them'), { wrapper });
    await waitFor(() => expect(hidden.result.current.isSuccess).toBe(true));
    expect(hidden.result.current.data).toMatchObject({ home_club: null, primary_club_id: null, eg_handicap_index: null, manual_handicap_index: null, gender: null });
    h.rpcs.get_profile_private = () => ({ data: [] });
    const omitted = renderHook(() => useUserProfile('them'), { wrapper });
    await waitFor(() => expect(omitted.result.current.isSuccess).toBe(true));
    expect(omitted.result.current.data).toMatchObject({ id: 'them', home_club: null, eg_handicap_index: null });
  });
  it('still falls back to public_profiles when the base table returns no row', async () => {
    h.tables.user_profiles = []; h.tables.public_profiles = [{ id: 'them', username: 'jo', home_club: 'Public Club' }];
    const { useUserProfile } = await import('@/hooks/useUserProfile');
    const { result } = renderHook(() => useUserProfile('them'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ id: 'them', username: 'jo', home_club: 'Public Club' });
    expect(h.rpc).not.toHaveBeenCalled();
  });
});

describe('Brief 173 admin screens', () => {
  it('useUserDetails reads through admin_get_user_profiles', async () => {
    const { useUserDetails } = await import('@/hooks/admin/useUserDetails');
    const { result } = renderHook(() => useUserDetails('them'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(h.rpc).toHaveBeenCalledWith('admin_get_user_profiles', { p_ids: ['them'] });
    expect(profileOps()).toEqual([]);
    expect(result.current.data).toMatchObject({ id: 'them', home_club: 'Sundridge Park', email: 'ben@example.com', is_verified: true });
  });
  it('useAdminUserDetail (useUsers) reads through admin_get_user_profiles', async () => {
    const { useAdminUserDetail } = await import('@/features/admin/hooks/useUsers');
    const { result } = renderHook(() => useAdminUserDetail('them'), { wrapper });
    await waitFor(() => expect(result.current.userDetail).toBeTruthy());
    expect(h.rpc).toHaveBeenCalledWith('admin_get_user_profiles', { p_ids: ['them'] });
    expect(profileOps()).toEqual([]);
    expect(result.current.userDetail).toMatchObject({ id: 'them', home_club: 'Sundridge Park', handicap_index: 8.4 });
  });
  it('fetchAppeals keeps its safe list read and takes the suspension reason from admin_get_user_profiles', async () => {
    h.tables.suspension_appeals = [{ id: 'a1', user_id: 'them', status: 'pending' }];
    h.tables.user_profiles = [{ id: 'them', display_name: 'Jo', is_suspended: true }];
    const { fetchAppeals } = await import('@/features/admin/hooks/useAppeals');
    const rows = await fetchAppeals('pending');
    cleanSelects();
    expect(h.rpc).toHaveBeenCalledWith('admin_get_user_profiles', { p_ids: ['them'] });
    expect(rows[0].appellant).toMatchObject({ id: 'them', display_name: 'Jo', suspension_reason: 'Spam' });
  });
});

describe('Brief 173 own-row reads move to get_my_profile', () => {
  const own = () => { expect(h.rpc).toHaveBeenCalledWith('get_my_profile', undefined); expect(profileOps()).toEqual([]); };
  it('useProfileData', async () => {
    const { useProfileData } = await import('@/hooks/useProfileData');
    const { result } = renderHook(() => useProfileData(), { wrapper });
    await waitFor(() => expect(result.current.profile).toBeTruthy());
    own();
    expect(result.current.profile).toEqual(OWN);
  });
  it('useViewerHandicapIndex and useViewerHomeClubId (useGolfThisWeek)', async () => {
    const { useViewerHandicapIndex, useViewerHomeClubId } = await import('@/components/explore-tab-new/courseled/hooks/useGolfThisWeek');
    const index = renderHook(() => useViewerHandicapIndex('me'), { wrapper });
    await waitFor(() => expect(index.result.current.index).toBe(9));
    const club = renderHook(() => useViewerHomeClubId('me'), { wrapper });
    await waitFor(() => expect(club.result.current.clubId).toBe('club-1'));
    own();
  });
  it('useOwnIntroProfile (EmptyStateScreen)', async () => {
    const { useOwnIntroProfile } = await import('@/components/profile/handicap/whs/connect/EmptyStateScreen');
    const { result } = renderHook(() => useOwnIntroProfile('me', true), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual({ eg_handicap_index: 8.4, manual_handicap_index: 9 }));
    own();
  });
  it('loadReviewSuggestions (useReviewSuggestions) reads the home club from get_my_profile', async () => {
    const { loadReviewSuggestions } = await import('@/features/composer-flow/hooks/useReviewSuggestions');
    await loadReviewSuggestions('me', ((key: string) => key) as never);
    own();
    const clubCourses = h.ops.find((op) => op.table === 'golf_courses' && op.calls.some(([m, a]) => m === 'eq' && a[0] === 'club_id'));
    expect(clubCourses?.calls.find(([m]) => m === 'eq')?.[1]).toEqual(['club_id', 'club-1']);
  });
  it('useViewerScoreScope', async () => {
    const { useViewerScoreScope } = await import('@/features/explore-magazine/useViewerScoreScope');
    renderHook(() => useViewerScoreScope('me'), { wrapper });
    await waitFor(() => expect(h.ops.some((op) => op.table === 'golf_courses' && op.calls.some(([m, a]) => m === 'eq' && a[0] === 'club_id' && a[1] === 'club-1'))).toBe(true));
    own();
  });
  it('useHomeClubStatus', async () => {
    const { useHomeClubStatus } = await import('@/features/home-club/useHomeClubStatus');
    const { result } = renderHook(() => useHomeClubStatus('me'), { wrapper });
    await waitFor(() => expect(result.current.state).toBe('set'));
    own();
    expect(result.current).toMatchObject({ clubId: 'club-1', clubName: 'Sundridge Park', pendingName: null });
  });
  it('useMyAskerLabel (useProAsk)', async () => {
    const { useMyAskerLabel } = await import('@/features/pro-profile/useProAsk');
    const { result } = renderHook(() => useMyAskerLabel('me', true), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual({ club: 'Sundridge Park', public: false }));
    own();
  });
  it('gives nothing when the id asked for is not the signed-in member', async () => {
    const { readMyProfileFor } = await import('@/lib/profiles/profileReads');
    expect(await readMyProfileFor('someone-else')).toBeNull();
    expect(await readMyProfileFor(undefined)).toBeNull();
    expect((await readMyProfileFor('me'))?.id).toBe('me');
  });
});

describe('Brief 173 other-member reads move to get_profile_private', () => {
  const priv = (ids: string[] = ['them']) => expect(h.rpc).toHaveBeenCalledWith('get_profile_private', { p_ids: ids });
  it('useUserCoursesData reads a named safe list for the other member', async () => {
    h.tables.user_profiles = [{ id: 'them', display_name: 'Jo', username: 'jo' }];
    const { useUserCoursesData } = await import('@/components/courses/user/useUserCoursesData');
    renderHook(() => useUserCoursesData('jo'), { wrapper });
    await waitFor(() => expect(profileOps().length).toBeGreaterThan(0));
    expect(selects()).toEqual(['id, display_name, username']);
    noLockedFilters();
  });
  it('searchMentionMembers with home clubs merges them by id; without, it makes no private read', async () => {
    h.tables.user_profiles = [{ id: 'them', display_name: 'Jo', username: 'jo', profile_photo_url: null, is_verified: false }];
    const { searchMentionMembers } = await import('@/components/mentions/MentionsComposerInput');
    const plain = await searchMentionMembers('%jo%');
    expect(h.rpc).not.toHaveBeenCalled();
    expect(plain.data).toEqual([{ id: 'them', display_name: 'Jo', username: 'jo', profile_photo_url: null, is_verified: false }]);
    const withClub = await searchMentionMembers('%jo%', 8, true);
    priv();
    cleanSelects(); noLockedFilters();
    expect(withClub.data).toEqual([{ id: 'them', display_name: 'Jo', username: 'jo', profile_photo_url: null, is_verified: false, home_club: 'Royal Blackheath' }]);
  });
  it('readWithCandidates and searchMembers (golfPostReads)', async () => {
    h.tables.user_profiles = [{ id: 'them', display_name: 'Jo', first_name: 'Jo', username: 'jo', profile_photo_url: null }];
    const { readWithCandidates, searchMembers } = await import('@/features/post-v2/lib/golfPostReads');
    expect(await readWithCandidates(['them'])).toEqual([expect.objectContaining({ id: 'them', name: 'Jo', homeClub: 'Royal Blackheath' })]);
    priv();
    h.rpcs.get_profile_private = () => ({ data: [HIDDEN] });
    expect(await searchMembers('jo', 'me')).toEqual([expect.objectContaining({ id: 'them', homeClub: null })]);
    cleanSelects();
  });
  it('useCircleClubs', async () => {
    const { useCircleClubs } = await import('@/components/profile/handicap/whs/sections/friends-leaderboard-v2/useCircleClubs');
    const entry = { friend_user_id: 'them', friend_home_club: 'England Golf Club' } as never;
    const { result } = renderHook(() => useCircleClubs([entry]), { wrapper });
    await waitFor(() => expect(result.current(entry)).toBe('Royal Blackheath'));
    priv();
    expect(profileOps()).toEqual([]);
  });
  it('useProfileClubs', async () => {
    h.tables.user_profiles = [{ home_club_visibility: 'public' }];
    h.tables.golf_clubs = [{ id: 'club-2', name: 'Royal Blackheath Golf Club' }];
    h.rpcs.get_home_clubs_for_user = () => ({ data: { user_id: 'them', primary_club: null, additional_count: 0, additional_preview: [], primary_visible: true } });
    const { useProfileClubs } = await import('@/components/profile/hooks/useProfileClubs');
    const { result } = renderHook(() => useProfileClubs('them', 'me'), { wrapper });
    await waitFor(() => expect(result.current.homeClub).toEqual({ id: 'club-2', name: 'Royal Blackheath Golf Club', isPrimary: true }));
    priv();
    expect(selects()).toEqual(['home_club_visibility']);
  });
  it('useCoachActorGender (coach hooks)', async () => {
    h.rpcs.get_profile_private = () => ({ data: [{ ...PRIVATE, gender: 'female' }] });
    const { useCoachActorGender } = await import('@/features/coach/hooks');
    const { result } = renderHook(() => useCoachActorGender('them', 'me'), { wrapper });
    await waitFor(() => expect(result.current.data).toBe('female'));
    priv();
    expect(profileOps()).toEqual([]);
  });
  it('useCircleLatestRounds merges each surfaced member through get_profile_private', async () => {
    h.tables.gam_round_stats = [{ user_id: 'them', whs_score_id: 's1', play_date: new Date().toISOString().slice(0, 10), gross_score: 80, course_par: 72, course_name: 'X', course_id: 'c1', holes_played: 18 }];
    h.tables.user_profiles = [{ id: 'them', display_name: 'Jo', profile_photo_url: null, handicap_visibility: 'public', eg_visible: true }];
    const { useCircleLatestRounds } = await import('@/hooks/gam/useCircleLatestRounds');
    renderHook(() => useCircleLatestRounds('me', { scope: 'everyone', windowDays: 7 } as never), { wrapper });
    await waitFor(() => priv());
    cleanSelects(); noLockedFilters();
  });
  it('useBusinessAccessRequests', async () => {
    h.tables.business_access_requests = [{ id: 'r1', business_id: 'b1', requester_user_profile_id: 'them', status: 'pending' }];
    h.tables.user_profiles = [{ id: 'them', display_name: 'Jo', username: 'jo', profile_photo_url: null, home_club_visibility: 'public' }];
    const { useBusinessAccessRequests } = await import('@/hooks/useBusinessAccessRequests');
    const { result } = renderHook(() => useBusinessAccessRequests('b1', true), { wrapper });
    await waitFor(() => expect(result.current.data?.[0]?.requester).toMatchObject({ id: 'them', primary_club_id: 'club-2', home_club_visibility: 'public' }));
    priv();
    cleanSelects();
  });
  it.each([
    ['fails', () => ({ data: null, error: { message: 'Connection failed' } })],
    ['answers no array', () => ({ data: null })],
  ] as const)('useBusinessAccessRequests still returns every request, club not available, when get_profile_private %s', async (_label, answer) => {
    h.rpcs.get_profile_private = answer;
    h.tables.business_access_requests = [
      { id: 'r1', business_id: 'b1', requester_user_profile_id: 'them', status: 'pending' },
      { id: 'r2', business_id: 'b1', requester_user_profile_id: 'other', status: 'pending' },
    ];
    h.tables.user_profiles = [
      { id: 'them', display_name: 'Jo', username: 'jo', profile_photo_url: null, home_club_visibility: 'public' },
      { id: 'other', display_name: 'Sam', username: 'sam', profile_photo_url: null, home_club_visibility: 'friends' },
    ];
    const { useBusinessAccessRequests } = await import('@/hooks/useBusinessAccessRequests');
    const { result } = renderHook(() => useBusinessAccessRequests('b1', true), { wrapper });
    await waitFor(() => expect(result.current.data).toHaveLength(2));
    expect(result.current.isError).toBe(false);
    expect(result.current.data?.map((r) => r.requester)).toEqual([
      expect.objectContaining({ id: 'them', display_name: 'Jo', username: 'jo', home_club_visibility: 'public', primary_club_id: null }),
      expect.objectContaining({ id: 'other', display_name: 'Sam', username: 'sam', home_club_visibility: 'friends', primary_club_id: null }),
    ]);
    priv(['them', 'other']);
  });
  it('useBusinessAccessRequests still fails when the request list read itself fails', async () => {
    h.tables.business_access_requests = () => ({ data: null, error: { message: 'Connection failed' } });
    const { useBusinessAccessRequests } = await import('@/hooks/useBusinessAccessRequests');
    const { result } = renderHook(() => useBusinessAccessRequests('b1', true), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
  });
  it('fetchSingleReviewContext (useSingleReviewContext)', async () => {
    h.tables.user_profiles = [{ eg_app_connected: false }];
    const { fetchSingleReviewContext } = await import('@/hooks/useSingleReviewContext');
    const context = await fetchSingleReviewContext('them', 'course-1');
    priv();
    expect(selects()).toEqual(['eg_app_connected']);
    expect(context).toMatchObject({ handicap: 14, gender: null });
  });
  it('useClubGolfers calls get_club_golfers with the club id and no longer reads user_profiles', async () => {
    h.rpcs.get_club_golfers = () => ({ data: [{ id: 'them', display_name: 'Jo', username: 'jo', profile_photo_url: null, created_at: '2020-01-01T00:00:00Z' }] });
    const { useClubGolfers } = await import('@/features/explore-magazine/useClubGolfers');
    renderHook(() => useClubGolfers('me', 'club-1', true), { wrapper });
    await waitFor(() => expect(h.ops.some((op) => op.table === 'golf_courses')).toBe(true));
    expect(h.rpc).toHaveBeenCalledWith('get_club_golfers', { p_club_id: 'club-1', p_limit: 40 });
    expect(profileOps()).toEqual([]);
    expect(h.ops.find((op) => op.table === 'golf_courses')?.calls).toContainEqual(['eq', ['club_id', 'club-1']]);
  });
  it('asks get_profile_private for at most 500 ids per call', async () => {
    const { readProfilePrivate, PROFILE_PRIVATE_BATCH } = await import('@/lib/profiles/profileReads');
    const ids = Array.from({ length: 1201 }, (_v, i) => `id-${i}`);
    await readProfilePrivate([...ids, 'id-0', null, undefined]);
    const sizes = h.rpc.mock.calls.filter(([name]) => name === 'get_profile_private').map(([, args]) => (args as { p_ids: string[] }).p_ids.length);
    expect(PROFILE_PRIVATE_BATCH).toBe(500);
    expect(sizes).toEqual([500, 500, 201]);
    await readProfilePrivate([]);
    expect(sizes.length).toBe(3);
  });
});
