# Brief 122 — authorized test-change audit

No test deleted. Four renamed cases are identified in the final report. This audit names every case in every corrected file (including unchanged cases affected only by shared setup), and quotes every changed assertion verbatim in the exact unified diff. Only the previously approved corrections were applied. No app or test edit occurred during final shard verification.

## src/test/brief59EditProfile.test.tsx

Approved complete finder/past hooks and entry/row selectors; original subtitle assertions retained.

### Case names in verified output

- `Brief 59 §1 Creator profile tile row holds the title and the off-state line; no note paragraph`
- `Brief 59 §1 Creator profile tile toggling on renders the on-state line`
- `Brief 59 §1 Creator profile tile neither line mentions a label`
- `Brief 59 §1 Creator profile tile the gap to the Golf professional card is 12px`
- `Brief 59 §2 Other clubs one sheet at a time zero clubs opens the search directly titled Add a club, no list sheet`
- `Brief 59 §2 Other clubs one sheet at a time from the list, Add a club unmounts the list before the search mounts`
- `Brief 59 §2 Other clubs one sheet at a time picking saves and remounts the list with the new club`
- `Brief 59 §2 Other clubs one sheet at a time closing the search returns to the list`
- `Brief 59 §2 Other clubs one sheet at a time the Home club row still opens a sheet titled Home club`
- `Brief 59 §3 coach search result subtitle Coach and Golf Academy results render a subtitle that is not the key`
- `Brief 59 §3 coach search result subtitle de common has both word keys`
- `Brief 59 §3 coach search result subtitle en common has both word keys`
- `Brief 59 §3 coach search result subtitle en-XA common has both word keys`
- `Brief 59 §3 coach search result subtitle es common has both word keys`
- `Brief 59 §3 coach search result subtitle ja common has both word keys`
- `Brief 59 §3 coach search result subtitle ko common has both word keys`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/brief59EditProfile.test.tsx b/src/test/brief59EditProfile.test.tsx
index 8f13a8a900..04fc59d3da 100644
--- a/src/test/brief59EditProfile.test.tsx
+++ b/src/test/brief59EditProfile.test.tsx
@@ -13,11 +13,11 @@ vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() }
 vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => ({ state: 'none', pendingName: null }) }));
 vi.mock('@/features/home-club/useHomeClubSearch', () => ({ useHomeClubSearch: (q: string) => ({ loading: false, error: null, data: q.length >= 2 ? [{ id: 'park', name: 'Park Golf Club', region: 'Kent', sub_country: 'England' }] : [] }) }));
 vi.mock('@/features/home-club/useSetHomeClub', () => ({ useSetHomeClub: () => ({ isPending: false, mutateAsync: vi.fn() }) }));
 vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
 vi.mock('@/components/profile/courses/AddCourseModal', () => ({ AddCourseModal: () => null }));
-vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: true, isError: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn(async (name: string) => name === 'search_coaches' ? h.hits.map(b => ({ kind: 'business', id: b.id, name: b.name, avatar_url: b.logo_url, slug: b.slug, subtitle: b.category })) : null) }));
+vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: true, isError: false }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useCoachFinder: (query: string) => ({ data: { following: [], results: query.trim() ? h.hits.map(b => ({ kind: 'business', id: b.id, name: b.name, avatar_url: b.logo_url, slug: b.slug, subtitle: b.category, relation: 'none' })) : [] }, searchQuery: query.trim(), isSuccess: true, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn(async (name: string) => name === 'search_coaches' ? h.hits.map(b => ({ kind: 'business', id: b.id, name: b.name, avatar_url: b.logo_url, slug: b.slug, subtitle: b.category })) : null) }));
 vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => {
   const c: Record<string, unknown> = {}; for (const k of ['select', 'ilike', 'eq', 'in']) c[k] = () => c; c.limit = async () => ({ data: h.hits, error: null }); return c;
 } } }));
 
 import { EditProfileType, CREATOR_OFF_LINE, CREATOR_ON_LINE } from '@/features/edit-profile/EditProfileType';
@@ -103,13 +103,14 @@ describe('Brief 59 §3 coach search result subtitle', () => {
   beforeEach(() => { h.coach = null; h.hits = [{ id: 'c', name: 'CoachTalk', logo_url: null, slug: 'c', category: 'Coach / Instructor' }, { id: 'g', name: 'Swing Academy', logo_url: null, slug: 'g', category: 'Golf Academy' }]; });
   it('Coach and Golf Academy results render a subtitle that is not the key', async () => {
     const ref = createRef<CoachRowActions>();
     wrap(<YourCoachRow ref={ref} viewerId="me" appearance="editProfile" />);
     act(() => ref.current?.open());
+    fireEvent.click(document.querySelector('[data-coach-find-action]') as HTMLElement);
     fireEvent.change(document.querySelector('[data-coach-search]')!, { target: { value: 'co' } });
     for (const id of ['c', 'g']) {
-      const sub = (await waitFor(() => { const el = document.querySelector(`[data-coach-search-result="${id}"] small`); if (!el) throw new Error('no result'); return el; })).textContent ?? '';
+      const sub = (await waitFor(() => { const el = document.querySelector(`[data-coach-picker-row="${id}"] small`); if (!el) throw new Error('no result'); return el; })).textContent ?? '';
       expect(sub.length).toBeGreaterThan(0);
       expect(sub).not.toMatch(/^business\.hero\.word\./);
     }
   });
   it.each(['de', 'en', 'en-XA', 'es', 'ja', 'ko'])('%s common has both word keys', l => {
```

## src/test/brief60CoachPros.test.tsx

Approved dedicated finder fixture, RPC and row selectors; preserves identity/subtitle checks.

### Case names in verified output

- `Brief 60 search searchCoaches calls search_coaches with the trimmed query`
- `Brief 60 search the sheet passes a trimmed query and renders pro and business rows`
- `Brief 60 naming a pro is named with p_coach_user_id only`
- `Brief 60 naming a business is named with p_business_id only`
- `Brief 60 naming switching between a pro and a business invalidates both coach ids`
- `Brief 60 routes and profile line coachRoute and coachId by kind`
- `Brief 60 routes and profile line a pro coach line renders the badge and opens the profile route`
- `Brief 60 routes and profile line a business coach line keeps the business route without a badge`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/brief60CoachPros.test.tsx b/src/test/brief60CoachPros.test.tsx
index cc8355bfc4..4156ca4b23 100644
--- a/src/test/brief60CoachPros.test.tsx
+++ b/src/test/brief60CoachPros.test.tsx
@@ -28,33 +28,33 @@ const proCoach: MyCoach = { kind: 'pro', business_id: null, coach_user_id: 'pro-
 const bizCoach: MyCoach = { ...proCoach, kind: 'business', business_id: 'biz-1', coach_user_id: null, name: 'CoachTalk', slug: 'coachtalk' };
 
 describe('Brief 60 search', () => {
   it('searchCoaches calls search_coaches with the trimmed query', async () => { await searchCoaches('Thomas'); expect(s.calls).toContainEqual(['search_coaches', { p_query: 'Thomas' }]); });
   it('the sheet passes a trimmed query and renders pro and business rows', async () => {
-    s.data.search_coaches = [
+    s.data.coach_finder = { following: [], results: [
       { kind: 'pro', id: 'pro-1', name: 'Thomas Muchmore', avatar_url: null, slug: 'thomasm', subtitle: 'Ashford (Kent) Golf Club' },
       { kind: 'pro', id: 'pro-2', name: 'Tess Null', avatar_url: null, slug: null, subtitle: null },
       { kind: 'business', id: 'biz-1', name: 'CoachTalk', avatar_url: null, slug: 'coachtalk', subtitle: 'Coach / Instructor' },
-    ];
+    ].map(c => ({ ...c, relation: 'none' })) };
     const ref = createRef<CoachRowActions>(); s.data.get_my_coach = null;
     mount(<YourCoachRow ref={ref} viewerId="me" />);
-    await waitFor(() => el('[data-your-coach]')); fireEvent.click(el('[data-your-coach]'));
+    await waitFor(() => el('[data-your-coach]')); fireEvent.click(el('[data-your-coach]')); fireEvent.click(el('[data-coach-find-action]'));
     fireEvent.change(el('[data-coach-search]'), { target: { value: '  T ' } });
-    await waitFor(() => el('[data-coach-search-result="biz-1"]'));
-    expect(s.calls).toContainEqual(['search_coaches', { p_query: 'T' }]);
-    const ids = Array.from(document.querySelectorAll('[data-coach-search-result]')).map(n => n.getAttribute('data-coach-search-result'));
+    await waitFor(() => el('[data-coach-picker-row="biz-1"]'));
+    expect(s.calls).toContainEqual(['coach_finder', { p_query: 'T' }]);
+    const ids = Array.from(document.querySelectorAll('[data-coach-picker-row]')).map(n => n.getAttribute('data-coach-picker-row'));
     expect(ids).toEqual(['pro-1', 'pro-2', 'biz-1']);
-    const pro = el('[data-coach-search-result="pro-1"]');
+    const pro = el('[data-coach-picker-row="pro-1"]');
     expect(pro.querySelector('.pro-label')).not.toBeNull();
     expect(pro.querySelector('.member-verified-tick')).toBeNull();
-    const withClub = pro.querySelector('[data-coach-subtitle]')!.textContent ?? '';
-    const noClub = el('[data-coach-search-result="pro-2"] [data-coach-subtitle]').textContent ?? '';
+    const withClub = pro.querySelector('small')!.textContent ?? '';
+    const noClub = el('[data-coach-picker-row="pro-2"] small').textContent ?? '';
     expect(noClub.length).toBeGreaterThan(0); expect(withClub).toContain('Ashford (Kent) Golf Club'); expect(withClub.startsWith(noClub)).toBe(true); expect(noClub).not.toContain('·');
-    const biz = el('[data-coach-search-result="biz-1"]');
+    const biz = el('[data-coach-picker-row="biz-1"]');
     expect(biz.querySelector('.pro-label')).toBeNull();
-    expect((biz.querySelector('[data-coach-subtitle]')!.textContent ?? '').length).toBeGreaterThan(0);
-    expect(biz.querySelector('[data-coach-subtitle]')!.textContent).not.toBe(noClub);
+    expect((biz.querySelector('small')!.textContent ?? '').length).toBeGreaterThan(0);
+    expect(biz.querySelector('small')!.textContent).not.toBe(noClub);
   });
 });
 
 const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; };
 describe('Brief 60 naming', () => {
```

## src/test/cb116NameCoach.test.tsx

Approved finder/entry changes and connected short-record expectations; adds the one explicitly authorized unconnected Connect case; four frozen naming-toast protections retained.

### Case names in verified output

- `CB116 coach naming connected no_handicap refusal keeps flow open with short-record toast and no invalidation`
- `CB116 coach naming ProfileHero has no coach imports and its absent optional prop leaves the line empty`
- `CB116 coach naming ProfilePageV2 passes the member and viewer coach line through the hero prop`
- `CB116 coach naming hides invitation for 'signed out'`
- `CB116 coach naming hides invitation for 'team'`
- `CB116 coach naming hides invitation for 'club'`
- `CB116 coach naming hides invitation for 'other category'`
- `CB116 coach naming hides invitation for 'membership unresolved'`
- `CB116 coach naming hides invitation for this coach`
- `CB116 coach naming offers a different coach with switching line`
- `CB116 coach naming defaults to show true without share; four steps and no write before submit`
- `CB116 coach naming names with chosen switches and invalidates all dependent reads`
- `CB116 coach naming no handicap opens connect before naming`
- `CB116 coach naming connected server no_handicap keeps naming open with short-record toast and no success`
- `CB116 coach naming unconnected fixture still opens Connect without naming or success`
- `CB116 coach naming naming refusal own_business keeps sheet and reports error`
- `CB116 coach naming naming refusal not_a_coach keeps sheet and reports error`
- `CB116 coach naming naming refusal not_signed_in keeps sheet and reports error`
- `CB116 coach naming profile coach row navigates to business`
- `CB116 coach naming profile row absent on null`
- `CB116 coach naming profile row absent on error`
- `CB116 coach naming edit not-set opens find and exact category-filtered search opens name sheet`
- `CB116 coach naming options write immediately and revert on failure`
- `CB116 coach naming successful options invalidate the profile read`
- `CB116 coach naming stop calls stop_coach, closes and toasts`
- `CB116 coach naming failed stop preserves coach and sheet`
- `CB116 coach naming change opens find without stopping`
- `CB116 coach naming public results show from one measured golfer`
- `CB116 coach naming public result and chart preserve server figures and support explanation`
- `CB116 coach naming team confirmed list opens golfer without progress or anonymous remainder`
- `CB116 coach naming team no anonymous remainder omits foot`
- `CB116 coach naming read error get_my_coach hides dependent card even with stale data`
- `CB116 coach naming read error get_coach_results hides dependent card even with stale data`
- `CB116 coach naming read error get_coach_golfers hides dependent card even with stale data`
- `CB116 coach naming failed current coach read hides invitation`
- `CB116 coach naming coach strip includes zero change and caps at three keys, not nearby`
- `CB116 coach naming hero results action scrolls the result target`
- `CB116 coach naming formatting plus handicap and signed changes is canonical`
- `CB116 coach naming You sentence date 'today'`
- `CB116 coach naming You sentence date 'in March'`
- `CB116 coach naming You sentence date 'in March 2025'`
- `CB116 coach naming You sentence measured=false change=null`
- `CB116 coach naming You sentence measured=true change=-2.4`
- `CB116 coach naming You sentence measured=true change=1.2`
- `CB116 coach naming You sentence measured=true change=+0`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/cb116NameCoach.test.tsx b/src/test/cb116NameCoach.test.tsx
index 4c22b26afe..c4c718144d 100644
--- a/src/test/cb116NameCoach.test.tsx
+++ b/src/test/cb116NameCoach.test.tsx
@@ -7,18 +7,18 @@ vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: ()
 const state = vi.hoisted(() => ({ mine: null as unknown, member: null as unknown, results: null as unknown, golfers: null as unknown, current: 12 as number | null, errors: {} as Record<string, unknown>, calls: [] as Array<[string, unknown]>, filters: [] as Array<[string, unknown]>, search: [] as unknown[] }));
 const success = vi.hoisted(() => vi.fn()); const errorToast = vi.hoisted(() => vi.fn());
 vi.mock('@/lib/toast', () => ({ toast: { success, error: errorToast } }));
 vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: state.current }, isLoading: false, isError: false }) }));
 vi.mock('@/integrations/supabase/client', () => ({ supabase: {
- rpc: async (name: string, args?: unknown) => { state.calls.push([name, args]); const values: Record<string, unknown> = { get_my_coach: state.mine, get_member_coach: state.member, get_coach_results: state.results, get_coach_golfers: state.golfers, name_coach: state.mine, search_coaches: state.search.map(row => { const b = row as typeof business; return { kind: 'business', id: b.id, name: b.name, avatar_url: null, slug: b.slug, subtitle: b.category }; }) }; return { data: values[name] ?? null, error: state.errors[name] ?? null }; },
+ rpc: async (name: string, args?: unknown) => { state.calls.push([name, args]); const values: Record<string, unknown> = { get_my_coach: state.mine, get_member_coach: state.member, get_coach_results: state.results, get_coach_golfers: state.golfers, name_coach: state.mine, coach_finder: { following: [], results: state.search.map(row => { const b = row as typeof business; return { kind: 'business', id: b.id, name: b.name, avatar_url: null, slug: b.slug, subtitle: b.category, relation: 'none' }; }) } }; return { data: values[name] ?? null, error: state.errors[name] ?? null }; },
  from: (table: string) => { state.filters.push(['table', table]); const q: Record<string, unknown> = {}; for (const m of ['select','ilike','eq','in','limit']) q[m] = (...args: unknown[]) => { state.filters.push([m, args]); return q; }; q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: state.search, error: null }).then(resolve); return q; },
 } }));
 import { BusinessCoachInvite, BusinessCoachResults, CoachProfileLine, coachStrip, scrollToCoachResults, coachChartPoints } from '@/features/coach/BusinessCoachCards';
 import { CoachNameSheet, CoachNamingFlow, YourCoachRow } from '@/features/coach/CoachSheets';
 import { coachSentences } from '@/features/coach/copy';
 import { coachKeys, isCoachCategory, formatCoachChange, type MyCoach } from '@/features/coach/contracts';
-import { latestMonth } from '@/features/coach/coachPeriodRules';
+import { latestMonth, coachErrorCopy } from '@/features/coach/coachPeriodRules';
 const business = { id: 'academy', name: 'Kestrel', category: 'Golf Academy', slug: 'kestrel' };
 const coach: MyCoach = { business_id: 'academy', link_id: 'link', name: 'Kestrel', logo_url: null, slug: 'kestrel', started_at: '2026-03-10T12:00:00Z', start_index: 12, current_index: 9.6, measured: true, change: -2.4, show_on_profile: true, share_name: false };
 const results = { n: 12, coached: 12, avg_change: -2.4, down: 8, level: 3, up: 1, months: [{ m: 0, n: 12, avg: 12 }, { m: 3, n: 10, avg: 10 }, { m: 6, n: 7, avg: 9 }] };
 let client: QueryClient;
 function Location() { return <div data-location>{useLocation().pathname}</div>; }
@@ -30,22 +30,23 @@ const invite = (props: Partial<React.ComponentProps<typeof BusinessCoachInvite>>
 const locale = JSON.parse(readFileSync('src/locales/en/common.json', 'utf8'));
 const t = (key: string, opts?: Record<string, unknown>) => { const text = key.split('.').reduce((v, k) => v?.[k], locale) ?? ''; return String(text).replace(/\{\{(\w+)\}\}/g, (_, k) => String(opts?.[k] ?? '')); };
 beforeEach(() => { Object.assign(state, { mine: null, member: null, results: null, golfers: null, current: 12, errors: {}, calls: [], filters: [], search: [] }); success.mockClear(); errorToast.mockClear(); });
 afterEach(() => { cleanup(); client?.clear(); });
 describe('CB116 coach naming', () => {
- it('no_handicap refusal keeps flow open with connect and no toast or invalidation', async () => {
+ it('connected no_handicap refusal keeps flow open with short-record toast and no invalidation', async () => {
    state.errors.name_coach = { message: 'no_handicap' };
    const close = vi.fn();
    mount(<CoachNamingFlow business={business} current={null} viewerId="me" onClose={close} />);
    const invalidation = vi.spyOn(client, 'invalidateQueries');
    await waitFor(() => el('[data-coach-name-action]'));
    click('[data-coach-name-action]'); click('[data-coach-period-send]');
-   await waitFor(() => el('[data-coach-connect]'));
+   await waitFor(() => expect(errorToast).toHaveBeenCalledWith(coachErrorCopy('no_handicap', 'Kestrel', { month: latestMonth(), connected: true })));
    expect(close).not.toHaveBeenCalled();
-   expect(document.querySelector('[data-coach-name]')).toBeNull();
+   expect(el('[data-coach-period-sheet]')).toBeInTheDocument();
+   expect(document.querySelector('[data-coach-connect]')).toBeNull();
    expect(success).not.toHaveBeenCalled();
-   expect(errorToast).not.toHaveBeenCalled();
+   expect(errorToast).toHaveBeenCalledTimes(1);
    expect(invalidation).not.toHaveBeenCalled();
  });
  it('ProfileHero has no coach imports and its absent optional prop leaves the line empty', () => {
    const hero = readFileSync('src/components/profile/hero/ProfileHero.tsx', 'utf8');
    expect(hero).not.toMatch(/from\s+['"][^'"]*features\/coach/);
@@ -62,22 +63,23 @@ describe('CB116 coach naming', () => {
  it('hides invitation for this coach', async () => { state.mine = coach; invite(); await ready(); expect(document.querySelector('[data-coach-invite]')).toBeNull(); });
  it('offers a different coach with switching line', async () => { state.mine = { ...coach, business_id: 'old' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-switch-line]')); expect(state.calls.filter(c => c[0] === 'name_coach')).toHaveLength(0); });
  it('defaults to show true without share; four steps and no write before submit', async () => { mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(el('[data-coach-option=show]')).toHaveAttribute('aria-checked','true'); expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false'); expect(state.calls).toHaveLength(0); });
  it('names with chosen switches and invalidates all dependent reads', async () => { const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); const invalidate = vi.spyOn(client, 'invalidateQueries'); click('[data-coach-option=show]'); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => expect(close).toHaveBeenCalled()); expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false, p_share_name:false, p_start: latestMonth() }]); await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['get_coach_results'] })); expect(success).toHaveBeenCalledTimes(1); expect(invalidate).toHaveBeenCalledWith({ queryKey: coachKeys.mine('me') }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['get_member_coach','me'] }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['business-you-followed','me'] }); });
  it('no handicap opens connect before naming', async () => { state.current = null; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-how]'); await waitFor(() => el('[data-coach-connect]')); click('[data-coach-connect-action]'); expect(el('[data-location]')).toHaveTextContent('/manage/handicap'); expect(state.calls.some(c => c[0] === 'name_coach')).toBe(false); });
- it('server no_handicap opens connect and no success toast', async () => { state.errors.name_coach = { message:'no_handicap' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => el('[data-coach-connect]')); expect(success).not.toHaveBeenCalled(); });
+ it('connected server no_handicap keeps naming open with short-record toast and no success', async () => { state.errors.name_coach = { message:'no_handicap' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => expect(errorToast).toHaveBeenCalledWith(coachErrorCopy('no_handicap', 'Kestrel', { month: latestMonth(), connected: true }))); expect(el('[data-coach-period-sheet]')).toBeInTheDocument(); expect(document.querySelector('[data-coach-connect]')).toBeNull(); expect(success).not.toHaveBeenCalled(); });
+ it('unconnected fixture still opens Connect without naming or success', async () => { state.current = null; const close = vi.fn(); mount(<CoachNamingFlow business={business} current={null} viewerId="me" onClose={close} />); await waitFor(() => el('[data-coach-connect]')); expect(document.querySelector('[data-coach-name]')).toBeNull(); expect(state.calls.some(c => c[0] === 'name_coach')).toBe(false); expect(close).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
  it.each(['own_business','not_a_coach','not_signed_in'])('naming refusal %s keeps sheet and reports error', async message => { state.errors.name_coach = { message }; const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(close).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
  it('profile coach row navigates to business', async () => { state.member = coach; mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />); await waitFor(() => el('[data-coach-profile]')); click('[data-coach-profile]'); expect(el('[data-location]')).toHaveTextContent('/business/kestrel'); expect(state.calls).toContainEqual(['get_member_coach',{ p_user_id:'golfer' }]); });
  it.each(['null','error'])('profile row absent on %s', async mode => { state.member = mode === 'error' ? coach : null; if (mode === 'error') state.errors.get_member_coach = { message:'denied' }; mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />); await ready(); expect(document.querySelector('[data-coach-profile]')).toBeNull(); });
- it('edit not-set opens find and exact category-filtered search opens name sheet', async () => { state.search=[business]; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); fireEvent.change(el('[data-coach-search]'),{ target:{ value:'Kes' } }); await waitFor(() => el('[data-coach-search-result=academy]')); expect(state.calls).toContainEqual(['search_coaches', { p_query: 'Kes' }]); click('[data-coach-search-result=academy]'); await waitFor(() => el('[data-coach-name]')); });
+ it('edit not-set opens find and exact category-filtered search opens name sheet', async () => { state.search=[business]; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-find-action]'); fireEvent.change(el('[data-coach-search]'),{ target:{ value:'Kes' } }); await waitFor(() => el('[data-coach-picker-row=academy]')); expect(state.calls).toContainEqual(['coach_finder', { p_query: 'Kes' }]); click('[data-coach-picker-row=academy]'); await waitFor(() => el('[data-coach-name]')); });
  it('options write immediately and revert on failure', async () => { state.mine=coach; state.errors.set_coach_options={ message:'denied' }; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-option=show]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(state.calls).toContainEqual(['set_coach_options',{ p_show_on_profile:false,p_share_name:null }]); expect(el('[data-coach-option=show]')).toHaveAttribute('aria-checked','true'); });
  it('successful options invalidate the profile read', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); const invalid=vi.spyOn(client,'invalidateQueries'); click('[data-your-coach]'); click('[data-coach-option=show]'); await waitFor(() => expect(invalid).toHaveBeenCalledWith({queryKey:['get_member_coach','me']})); expect(state.calls).toContainEqual(['set_coach_options',{p_show_on_profile:false,p_share_name:null}]); });
- it('stop calls stop_coach, closes and toasts', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-stop]'); await waitFor(() => expect(success).toHaveBeenCalled()); expect(state.calls).toContainEqual(['stop_coach',undefined]); expect(document.querySelector('[data-coach-manage]')).toBeNull(); });
- it('failed stop preserves coach and sheet', async () => { state.mine=coach; state.errors.stop_coach={message:'failed'}; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-stop]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(el('[data-coach-manage]')).toBeInTheDocument(); expect(success).not.toHaveBeenCalled(); });
+ it('stop calls stop_coach, closes and toasts', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-stop]'); expect(state.calls.some(c => c[0] === 'stop_coach')).toBe(false); click('[data-coach-stop-confirm]'); await waitFor(() => expect(success).toHaveBeenCalled()); expect(state.calls).toContainEqual(['stop_coach',undefined]); expect(document.querySelector('[data-coach-manage]')).toBeNull(); });
+ it('failed stop preserves coach and sheet', async () => { state.mine=coach; state.errors.stop_coach={message:'failed'}; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-stop]'); expect(state.calls.some(c => c[0] === 'stop_coach')).toBe(false); click('[data-coach-stop-confirm]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(el('[data-coach-stop-confirm]')).toBeInTheDocument(); expect(success).not.toHaveBeenCalled(); });
  it('change opens find without stopping', async () => { state.mine=coach; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); click('[data-coach-change]'); await waitFor(() => el('[data-coach-find]')); expect(state.calls.some(c=>c[0]==='stop_coach')).toBe(false); });
  it('public results show from one measured golfer', async () => { state.results={n:1,coached:1,avg_change:-.6,down:1,level:0,up:0,months:[]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await ready(); expect(document.querySelector('[data-coach-results]')).not.toBeNull(); });
- it('public result and chart preserve server figures and support explanation', async () => { state.results=results; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await waitFor(() => el('[data-coach-results]')); expect(el('[data-coach-average]')).toHaveTextContent('−2.4'); expect(document.querySelectorAll('[data-coach-line]')).toHaveLength(1); expect(document.querySelector('[data-dashed=true]')).toBeNull(); expect(document.querySelector('[data-coach-axis="9"]')).not.toBeNull(); click('[data-coach-results-how]'); await waitFor(() => el('[data-coach-results-explanation]')); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(document.querySelector('[data-coach-option]')).toBeNull(); });
+ it('public result and chart preserve server figures and support explanation', async () => { state.results=results; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam={false} />); await waitFor(() => el('[data-coach-results]')); expect(el('[data-coach-average]')).toHaveTextContent('−2.4'); expect(document.querySelectorAll('[data-coach-line]')).toHaveLength(1); expect(document.querySelector('[data-dashed=true]')).toBeNull(); expect(document.querySelector('[data-coach-axis="9"]')).not.toBeNull(); click('[data-coach-results-how]'); await waitFor(() => el('[data-coach-results-explanation]')); expect(document.querySelectorAll('[data-coach-how-step]')).toHaveLength(5); expect(document.querySelector('[data-coach-option]')).toBeNull(); });
  it('team confirmed list opens golfer without progress or anonymous remainder', async () => { state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[{user_id:'g1',link_id:'l1',display_name:'Golfer',profile_photo_url:null,started_at:coach.started_at,change:-1}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); expect(document.querySelector('[data-coach-more]')).toBeNull(); click('[data-coach-golfer=g1]'); await waitFor(() => el('[data-coach-golfer-sheet]')); click('[data-coach-golfer-view]'); expect(el('[data-location]')).toHaveTextContent('/profile/g1'); });
  it('team no anonymous remainder omits foot', async () => { state.results=results; state.golfers={active:1,requests:[],invites:[],named:[{user_id:'g1',display_name:'G',profile_photo_url:null,started_at:coach.started_at,change:null}]}; mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await waitFor(() => el('[data-coach-golfers]')); expect(document.querySelector('[data-coach-more]')).toBeNull(); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); });
  it.each(['get_my_coach','get_coach_results','get_coach_golfers'])('read error %s hides dependent card even with stale data', async name => { state.mine=coach; state.results={n:3,coached:5}; state.golfers={active:5,requests:[],invites:[],named:[]}; state.errors[name]={message:'failed'}; if(name==='get_my_coach'){ mount(<YourCoachRow viewerId="me" />); client.setQueryData(coachKeys.mine('me'),coach); await client.refetchQueries({queryKey:coachKeys.mine('me')}); await ready(); expect(document.querySelector('[data-your-coach]')).toBeNull(); } else { mount(<BusinessCoachResults business={business} viewerId="me" isClub={false} isTeam />); await ready(); expect(document.querySelector('[data-coach-team-progress]')).toBeNull(); if(name==='get_coach_golfers') expect(document.querySelector('[data-coach-golfers]')).toBeNull(); } });
  it('failed current coach read hides invitation',async()=>{ state.errors.get_my_coach={message:'failed'};invite();await ready();expect(document.querySelector('[data-coach-invite]')).toBeNull(); });
  it('coach strip includes zero change and caps at three keys, not nearby', () => { expect(coachStrip({...results,avg_change:0},30,7).map(c=>c.key)).toEqual(['coached','avgChange','followers']); expect(coachStrip(null,0,7).map(c=>c.key)).toEqual(['posts']); expect(isCoachCategory('Golf Academy')).toBe(true); expect(isCoachCategory('Coach / Instructor')).toBe(true); expect(isCoachCategory('Golf Club')).toBe(false); });
```

## src/test/coach108.test.tsx

Approved picker/sent-flow, management-switch, stop-confirmation and explanation expectations for the changed brief.

### Case names in verified output

- `Brief 108 pure voice and count rules teaching kicker 'Teaching pro · Ashford'`
- `Brief 108 pure voice and count rules teaching kicker 'Teaching pro · Ashford'`
- `Brief 108 pure voice and count rules teaching kicker 'Teaching pro'`
- `Brief 108 pure voice and count rules own bare pro retains the home-club invitation`
- `Brief 108 pure voice and count rules pronouns 'male'`
- `Brief 108 pure voice and count rules pronouns 'female'`
- `Brief 108 pure voice and count rules pronouns 'other'`
- `Brief 108 pure voice and count rules missing name and business voice never invent a member name`
- `Brief 108 pure voice and count rules measured headline '1 of Thomas\'s 14 golfers is down 0.6'`
- `Brief 108 pure voice and count rules measured headline '2 of Thomas\'s 14 golfers are up 0.6 …'`
- `Brief 108 pure voice and count rules measured headline '1 of Thomas\'s 14 golfers is level'`
- `Brief 108 pure voice and count rules measured headline '2 of Thomas\'s 14 golfers are level o…'`
- `Brief 108 pure voice and count rules unmeasured headline 1`
- `Brief 108 pure voice and count rules unmeasured headline 3`
- `Brief 108 pure voice and count rules own titles and waiting lead use you and real counts`
- `Brief 108 pure voice and count rules one-golfer lead has singular handicap and correct pronoun`
- `Brief 108 pure voice and count rules invitation takes precedence over pending and confirmed relationships`
- `Brief 108 pure voice and count rules coach hero average '−0.6'`
- `Brief 108 pure voice and count rules coach hero average '+0.3'`
- `Brief 108 pure voice and count rules coach hero average '0.0'`
- `Brief 108 pure voice and count rules coach hero average '—'`
- `Brief 108 pure voice and count rules zero golfers keep the original count tiles`
- `Brief 108 pure voice and count rules lower averages plot lower on the canonical month axis`
- `Brief 108 pure voice and count rules add toast 'Billy will be asked to confirm.'`
- `Brief 108 pure voice and count rules add toast 'Billy is already one of your golfers.'`
- `Brief 108 pure voice and count rules add toast 'Billy asked to be one of your golfers…'`
- `Brief 108 profile surfaces descriptor rule for teaching_pro`
- `Brief 108 profile surfaces descriptor rule for tour_pro`
- `Brief 108 profile surfaces settled coach tiles tap the coaching handoff only`
- `Brief 108 profile surfaces visitor invitation is above results and confirms`
- `Brief 108 profile surfaces visitor pending request cancels without naming again`
- `Brief 108 profile surfaces confirmed visitor shows their real progress without invite`
- `Brief 108 profile surfaces measured visitor shows results and naming action`
- `Brief 108 profile surfaces unmeasured visitor shows count but no result card`
- `Brief 108 profile surfaces visitor zero results offer naming without invented figures`
- `Brief 108 profile surfaces visitor error results offer naming without invented figures`
- `Brief 108 profile surfaces signed-out sees results but no personal reads`
- `Brief 108 profile surfaces only owner reads the golfer names`
- `Brief 108 profile surfaces owner request leaves after success and stays after a refusal`
- `Brief 108 profile surfaces owner list limits to four and exposes all plus sent invitations`
- `Brief 108 profile surfaces empty own profile still offers add`
- `Brief 108 profile surfaces business public results appear from the first measurement`
- `Brief 108 profile surfaces business team has owner controls with its target`
- `Brief 108 profile surfaces business strip uses coached rather than measured and retains null average`
- `Brief 108 card and sheet contracts split uses concrete proportions and omits zero segments`
- `Brief 108 card and sheet contracts chart has minimum two points: 0`
- `Brief 108 card and sheet contracts chart has minimum two points: 1`
- `Brief 108 card and sheet contracts chart has minimum two points: 2`
- `Brief 108 card and sheet contracts name sheet has no share and pending result does not claim confirmation`
- `Brief 108 card and sheet contracts edit row exposes pending cancellation and invitation confirmation`
- `Brief 108 card and sheet contracts add uses coach_golfer_picker and closes the sent flow`
- `Brief 108 card and sheet contracts Activity answers true and settles after success`
- `Brief 108 card and sheet contracts Activity answers false and settles after success`
- `Brief 108 card and sheet contracts Activity already confirmed has no buttons`
- `Brief 108 card and sheet contracts Activity already declined has no buttons`
- `Brief 108 card and sheet contracts targeted hooks 'pro'`
- `Brief 108 card and sheet contracts targeted hooks 'business'`
- `Brief 108 card and sheet contracts coaching has no amber token or press scaling`
- `Brief 108 Activity destinations Activity coach pronoun 'male'`
- `Brief 108 Activity destinations Activity coach pronoun 'female'`
- `Brief 108 Activity destinations Activity coach pronoun 'other'`
- `Brief 108 Activity destinations business invitations always use their and coach-side lines never need gender`
- `Brief 108 Activity destinations 'coach_request' 'golfer' opens the correct side`
- `Brief 108 Activity destinations 'coach_invite' 'coach' opens the correct side`
- `Brief 108 Activity destinations 'coach_confirmed' 'golfer' opens the correct side`
- `Brief 108 Activity destinations 'coach_confirmed' 'coach' opens the correct side`
- `Brief 108 Activity destinations 'coach_invite' 'coach' opens the correct side`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/coach108.test.tsx b/src/test/coach108.test.tsx
index e9f5e29f3b..f6a7f9b661 100644
--- a/src/test/coach108.test.tsx
+++ b/src/test/coach108.test.tsx
@@ -108,11 +108,11 @@ describe('Brief 108 profile surfaces', () => {
 describe('Brief 108 card and sheet contracts', () => {
   it('split uses concrete proportions and omits zero segments', () => { mount(<CoachResultsCard results={{ ...results, n: 4, down: 3, level: 1, up: 0 }} name="Thomas" />); expect(el('[data-coach-split=down]').style.width).toBe('75%'); expect(el('[data-coach-split=level]').style.width).toBe('25%'); expect(document.querySelector('[data-coach-split=up]')).toBeNull(); });
   it.each([0, 1, 2])('chart has minimum two points: %s', count => { mount(<CoachResultsChart months={(results.months ?? []).slice(0, count)} />); expect(!!document.querySelector('[data-coach-chart]')).toBe(count >= 2); if (count === 2) { expect(document.querySelectorAll('[data-coach-line]')).toHaveLength(1); expect(document.querySelectorAll('circle')).toHaveLength(2); expect(el('[data-coach-chart-label=last]').getAttribute('x')).toBe('252'); } });
   it('name sheet has no share and pending result does not claim confirmation', async () => { mount(<CoachNameSheet business={{ kind: 'pro', id: 'thomas', name: 'Thomas' }} current={null} viewerId="viewer" open onClose={() => {}} onNoHandicap={() => {}} />); expect(el('[data-coach-option=share]')).toHaveAttribute('aria-checked','false'); fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Thomas will be asked to confirm.')); expect(s.calls).toContainEqual(['name_coach', { p_coach_user_id: 'thomas', p_show_on_profile: true, p_share_name: false, p_start: latestMonth() }]); });
   it('edit row exposes pending cancellation and invitation confirmation', async () => { s.data.get_my_coach_requests = { pending: request, invites: [{ ...request, link_id: 'i1' }] }; mount(<YourCoachRow viewerId="viewer" />); await ready(); expect(document.querySelector('[data-coach-pending]')).not.toBeNull(); expect(document.querySelector('[data-coach-invitation]')).not.toBeNull(); });
-  it('add uses the existing member search and keeps the sheet open', async () => { s.search = [{ id: 'billy', display_name: 'Billy Jones', username: 'billy', profile_photo_url: null, home_club: 'Ashford' }]; s.data.coach_add_golfer = { status: 'pending', link_id: 'l2' }; mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="viewer" golfers={golfers} onClose={() => {}} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-add-result=billy]')); fireEvent.click(el('[data-coach-add-result=billy]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Billy will be asked to confirm.')); expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy', p_start: latestMonth() }]); expect(document.querySelector('[data-coach-add-golfer]')).not.toBeNull(); });
+  it('add uses coach_golfer_picker and closes the sent flow', async () => { s.data.coach_golfer_picker = { following: [], results: [{ user_id: 'billy', display_name: 'Billy Jones', username: 'billy', profile_photo_url: null, home_club: 'Ashford', official_index: 8, status: 'none' }] }; s.data.coach_add_golfer = { status: 'pending', link_id: 'l2' }; const close = vi.fn(); mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="viewer" golfers={golfers} onClose={close} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-picker-row=billy]')); fireEvent.click(el('[data-coach-picker-row=billy]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Sent. Billy will be asked to confirm.')); expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy', p_start: latestMonth() }]); expect(close).toHaveBeenCalledTimes(1); expect(s.calls).toContainEqual(['coach_golfer_picker', { p_business_id: null, p_coach_user_id: 'thomas', p_query: 'Billy' }]); });
   it.each([true, false])('Activity answers %s and settles after success', async accept => { mount(<CoachActivityResponse status="pending" linkId="l1" viewerId="viewer" />); fireEvent.click(el(accept ? '[data-coach-confirm]' : '[data-coach-decline]')); await waitFor(() => expect(el('[data-coach-answer]').textContent).toBe(accept ? 'You confirmed.' : 'You declined.')); expect(s.calls).toContainEqual(['respond_coach_link', { p_link_id: 'l1', p_accept: accept }]); });
   it.each(['confirmed', 'declined'])('Activity already %s has no buttons', status => { mount(<CoachActivityResponse status={status} linkId="l1" viewerId="viewer" />); expect(document.querySelector('[data-coach-confirm]')).toBeNull(); expect(el('[data-coach-answer]').textContent).toBe(status === 'confirmed' ? 'You confirmed.' : 'You declined.'); });
   it.each([{ target: { coachUserId: 'thomas' }, kind: 'pro', args: { p_coach_user_id: 'thomas' }, id: 'thomas' }, { target: { businessId: 'academy' }, kind: 'business', args: { p_business_id: 'academy' }, id: 'academy' }])('targeted hooks $kind', async ({ target, kind, args, id }) => { function Reader() { useCoachResults(target, 'viewer'); useCoachGolfers(target, 'viewer'); return null; } mount(<Reader />); await ready(); expect(s.calls).toContainEqual(['get_coach_results', args]); expect(s.calls).toContainEqual(['get_coach_golfers', args]); expect(coachKeys.results(target, 'viewer')).toEqual(['get_coach_results', kind, id, 'viewer']); expect(coachKeys.golfers(target, 'viewer')).toEqual(['get_coach_golfers', kind, id, 'viewer']); });
   it('coaching has no amber token or press scaling', () => { const css = readFileSync('src/features/coach/coach.css', 'utf8'); expect(css).not.toMatch(/amber|#F7931E|scale\(/i); });
 });
```

## src/test/coach109.test.tsx

Approved complete picker mock/fixtures, confirmation and server-authoritative refresh expectation; failure toast, open-state and no-success protections retained.

### Case names in verified output

- `Brief 109 results visibility on switch uses the personal label and on copy`
- `Brief 109 results visibility off switch retains owner results and hidden lead`
- `Brief 109 results visibility flips before the pro write resolves and sends no business id`
- `Brief 109 results visibility off switches on with an immediate flip`
- `Brief 109 results visibility business switch uses our label, business off copy and business payload`
- `Brief 109 results visibility failure reverts switch and lead and shows the error toast`
- `Brief 109 results visibility success invalidates both target prefixes but not a different coach`
- `Brief 109 results visibility visibility active=+0 public=true`
- `Brief 109 results visibility visibility active=1 public=true`
- `Brief 109 results visibility visibility active=+0 public=false`
- `Brief 109 results visibility malformed results_public undefined never becomes a control`
- `Brief 109 results visibility malformed results_public null never becomes a control`
- `Brief 109 results visibility malformed results_public "false" never becomes a control`
- `Brief 109 results visibility malformed results_public 0 never becomes a control`
- `Brief 109 results visibility malformed results_public {} never becomes a control`
- `Brief 109 results visibility hidden lead overrides waiting copy without removing requests`
- `Brief 109 results visibility malformed switch success null reverts without success invalidation`
- `Brief 109 results visibility malformed switch success %j reverts without success invalidation`
- `Brief 109 results visibility malformed switch success {} reverts without success invalidation`
- `Brief 109 results visibility malformed switch success {"results_public":"true"} reverts without success invalidation`
- `Brief 109 hidden visitors state f has no aggregate counts or chart and offers naming and how`
- `Brief 109 hidden visitors viewer own pending request survives hiding`
- `Brief 109 hidden visitors viewer own invite request survives hiding`
- `Brief 109 hidden visitors confirmed visitor keeps own progress but not aggregate results`
- `Brief 109 hidden visitors hidden hero tiles stay standard even if malformed payload includes figures`
- `Brief 109 hidden visitors ProfileHero offers no coaching taps for hidden results`
- `Brief 109 hidden visitors business strip has followers/posts only, no hidden coached figures`
- `Brief 109 hidden visitors business results render nothing for hidden visitors`
- `Brief 109 hidden visitors business team still sees results while its switch is off`
- `Brief 109 golfer actions owner row opens the shared action sheet instead of navigating`
- `Brief 109 golfer actions See all row closes its list and opens the same action sheet`
- `Brief 109 golfer actions header has first and last initials, date and measured change`
- `Brief 109 golfer actions header change 'Next round'`
- `Brief 109 golfer actions header change 'Level'`
- `Brief 109 golfer actions header change '+0.3'`
- `Brief 109 golfer actions header change '−0.6'`
- `Brief 109 golfer actions View profile closes and navigates to the golfer`
- `Brief 109 golfer actions Remove replaces actions with exact confirmation copy`
- `Brief 109 golfer actions remove succeeds for target {"coachUserId":"thomas"} with link payload and cache invalidations`
- `Brief 109 golfer actions remove succeeds for target {"businessId":"academy"} with link payload and cache invalidations`
- `Brief 109 golfer actions failure leaves confirmation open without success`
- `Brief 109 golfer actions Cancel closes without removing`
- `Brief 109 golfer actions malformed link id undefined disables removal but keeps profile navigation`
- `Brief 109 golfer actions malformed link id null disables removal but keeps profile navigation`
- `Brief 109 golfer actions malformed link id "" disables removal but keeps profile navigation`
- `Brief 109 golfer actions malformed link id 12 disables removal but keeps profile navigation`
- `Brief 109 golfer actions malformed link id {} disables removal but keeps profile navigation`
- `Brief 109 golfer actions malformed remove success null does not close or toast success`
- `Brief 109 golfer actions malformed remove success %j does not close or toast success`
- `Brief 109 golfer actions malformed remove success {} does not close or toast success`
- `Brief 109 golfer actions malformed remove success {"status":"ended","link_id":"other"} does not close or toast success`
- `Brief 109 golfer actions new switch and sheet output have no amber classes or inline amber material`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/coach109.test.tsx b/src/test/coach109.test.tsx
index e6f5c51d72..2ceef87564 100644
--- a/src/test/coach109.test.tsx
+++ b/src/test/coach109.test.tsx
@@ -94,11 +94,11 @@ describe('Brief 109 golfer actions', () => {
   it('header has first and last initials, date and measured change', () => { sheet();expect(node('.coach109-avatar')).toHaveTextContent('AR');expect(node('.coach109-who')).toHaveTextContent('Alex ReidYour golfer since 4 Oct−0.6'); });
   it.each([{change:null,expected:'Next round'},{change:0,expected:'Level'},{change:.3,expected:'+0.3'},{change:-.6,expected:'−0.6'}])('header change $expected', ({change,expected}) => { sheet({...golfer,change});expect(node('.coach109-who em')).toHaveTextContent(expected); });
   it('View profile closes and navigates to the golfer', () => { const close=sheet();fireEvent.click(node('[data-coach-golfer-view]'));expect(close).toHaveBeenCalledTimes(1);expect(node('[data-location]')).toHaveTextContent('/profile/alex'); });
   it('Remove replaces actions with exact confirmation copy', () => { sheet();fireEvent.click(node('[data-coach-golfer-remove]'));expect(node('h3')).toHaveTextContent('Remove Alex Reid from your golfers?');const paragraphs=document.querySelectorAll('[data-coach-golfer-sheet] p');expect(paragraphs[0].textContent).toBe('From today Alex stops counting towards your results. Their time with you so far stays in your totals, so results can’t be tidied up by removing someone.');expect(paragraphs[1].textContent).toBe('Alex isn’t told. The “Coached by” line just disappears from their profile, and they can name you again later.');expect(document.querySelector('.coach109-who')).toBeNull(); });
   it.each([target,{businessId:'academy'}])('remove succeeds for target %j with link payload and cache invalidations', async t => { const spy=vi.spyOn(client,'invalidateQueries');const close=sheet(golfer,t);fireEvent.click(node('[data-coach-golfer-remove]'));fireEvent.click(node('.coach109-remove'));await waitFor(()=>expect(close).toHaveBeenCalled());expect(s.calls).toContainEqual(['remove_coach_golfer',{p_link_id:'link-alex'}]);expect(success).toHaveBeenCalledWith('Alex removed from your golfers.');await waitFor(()=>expect(spy).toHaveBeenCalledWith({queryKey:['get_member_coach','alex']}));const kind='businessId' in t?'business':'pro';const id='businessId' in t?t.businessId:t.coachUserId;expect(spy).toHaveBeenCalledWith({queryKey:['get_coach_results',kind,id]});expect(spy).toHaveBeenCalledWith({queryKey:['get_coach_golfers',kind,id]});expect(s.calls.some(c=>c[0].includes('notif'))).toBe(false); });
-  it('failure leaves confirmation open without success', async () => { s.errors.remove_coach_golfer={message:'not_yours'};const close=sheet();fireEvent.click(node('[data-coach-golfer-remove]'));fireEvent.click(node('.coach109-remove'));await waitFor(()=>expect(errorToast).toHaveBeenCalledWith('Something went wrong. Please try again.'));expect(close).not.toHaveBeenCalled();expect(document.querySelector('.coach109-remove')).not.toBeNull();expect(success).not.toHaveBeenCalled(); });
+  it('failure leaves confirmation open without success', async () => { s.errors.remove_coach_golfer={message:'not_yours'};const close=sheet();const refresh=vi.spyOn(client,'invalidateQueries');fireEvent.click(node('[data-coach-golfer-remove]'));fireEvent.click(node('.coach109-remove'));await waitFor(()=>expect(errorToast).toHaveBeenCalledWith('This has changed since you opened it.'));await waitFor(()=>expect(refresh).toHaveBeenCalledWith({queryKey:['get_coach_golfers','pro','thomas']}));expect(close).not.toHaveBeenCalled();expect(document.querySelector('.coach109-remove')).not.toBeNull();expect(success).not.toHaveBeenCalled(); });
   it('Cancel closes without removing', () => { const close=sheet();fireEvent.click(node('[data-coach-golfer-remove]'));fireEvent.click(node('.coach109-cancel'));expect(close).toHaveBeenCalledTimes(1);expect(s.calls.some(c=>c[0]==='remove_coach_golfer')).toBe(false); });
   it.each([undefined,null,'',12,{}])('malformed link id %j disables removal but keeps profile navigation', value => { sheet({...golfer,link_id:value} as CoachGolfer);expect(node('[data-coach-golfer-remove]')).toBeDisabled();fireEvent.click(node('[data-coach-golfer-view]'));expect(node('[data-location]')).toHaveTextContent('/profile/alex');expect(s.calls.some(c=>c[0]==='remove_coach_golfer')).toBe(false); });
   it.each([null,[],{}, {status:'ended',link_id:'other'}])('malformed remove success %j does not close or toast success', async data => { s.data.remove_coach_golfer=data;const close=sheet();fireEvent.click(node('[data-coach-golfer-remove]'));fireEvent.click(node('.coach109-remove'));await waitFor(()=>expect(errorToast).toHaveBeenCalled());expect(close).not.toHaveBeenCalled();expect(success).not.toHaveBeenCalled(); });
   it('new switch and sheet output have no amber classes or inline amber material', async () => { owner();await ready();fireEvent.click(node('[data-coach-golfer=alex]'));for(const selector of ['[data-coach-results-setting]','[data-coach-golfer-sheet]']) expect(node(selector).outerHTML).not.toMatch(/amber|#f7931e|#F7931E/); });
 });
```

## src/test/coach113.test.tsx

Approved past-card fixture, row ordering/date/text and explanation expectations; final row-text correction excludes avatar initials only.

### Case names in verified output

- `coachPeriodRules floor is November 2020`
- `coachPeriodRules future months and latest month`
- `coachPeriodRules disabled options`
- `coachPeriodRules overlap 2021-03-01–2022-06-01 vs 2021-01-01–null is true`
- `coachPeriodRules overlap 2021-03-01–2021-12-01 vs 2022-01-01–null is false`
- `coachPeriodRules overlap 2021-03-01–2022-01-01 vs 2022-01-01–null is false`
- `coachPeriodRules overlap 2021-03-01–2021-06-01 vs 2021-05-01–2021-08-01 is true`
- `coachPeriodRules label formats`
- `coachPeriodRules durationShort 2026-12-02`
- `coachPeriodRules durationShort 2026-12-05`
- `coachPeriodRules durationShort 2026-03-01`
- `coachPeriodRules durationShort 2024-12-01`
- `coachPeriodRules durationShort 2025-10-01`
- `coachPeriodRules durationShort 2021-01-01`
- `coachPeriodRules durationWords 1`
- `coachPeriodRules durationWords 11`
- `coachPeriodRules durationWords 10`
- `coachPeriodRules durationWords 12`
- `coachPeriodRules durationWords 14`
- `coachPeriodRules durationWords 15`
- `coachPeriodRules durationWords 20`
- `coachPeriodRules durationWords 21`
- `coachPeriodRules durationWords 71`
- `coachPeriodRules durationWords 62`
- `coachPeriodRules durationWords 63`
- `coachPeriodRules durationWords 120`
- `coachPeriodRules average coached`
- `coachPeriodRules start index from history`
- `coachPeriodRules error before_whs`
- `coachPeriodRules error in_future`
- `coachPeriodRules error end_before_start`
- `coachPeriodRules error already_pending`
- `coachPeriodRules error end_mismatch`
- `coachPeriodRules error unknown`
- `coachPeriodRules error codes are read from messages`
- `the picker defaults to this month and disables before the floor`
- `the picker switch off reveals Until`
- `golfer naming sends p_start for a current coach`
- `golfer naming a past coach adds p_end`
- `golfer naming preview [8.4,4.2]`
- `golfer naming preview [4.2,8.4]`
- `golfer naming preview [5,5]`
- `golfer naming preview hidden without an index`
- `golfer naming errors toast and keep the sheet`
- `past coach client overlap shows the card and disables send`
- `past coach server overlap shows the same card`
- `manage sheet and change dates rows in order and past coaches line`
- `manage sheet and change dates no past coaches omits the line; unset period shows the day`
- `manage sheet and change dates change dates proposes the new start`
- `the Your coach card waiting card and cancel`
- `the Your coach card period_set false shows the prompt that opens change dates`
- `the Your coach card prompt hidden once period_set`
- `the Your coach card invite names the start`
- `coach side combined waiting list, copy and RPCs`
- `coach side owner lead {"former":3}`
- `coach side owner lead {"former":1,"results_public":false}`
- `coach side owner lead {"former":0}`
- `coach side golfer rows with start and duration, and the former foot`
- `coach side no former foot at zero`
- `coach side add a golfer sends p_start, then p_end when past`
- `results visitor lead 0`
- `results visitor lead 1`
- `results visitor lead 2`
- `results years chart and axis when step ≥ 3, with the new copy`
- `results months chart when step is 1`
- `results guests get results with no viewer`
- `results hidden results stay hidden for guests`
- `notifications coach_request {"start":"2021-01-01"}`
- `notifications coach_request {"start":"2021-06-01","end":"2023-02-01","past":"true"}`
- `notifications coach_invite {"start":"2021-01-01"}`
- `notifications coach_dates {"start":"2021-01-01","was_start":"2026-12-06"}`
- `notifications coach_confirmed {"start":"2021-01-01"}`
- `notifications legacy rows without dates keep 108 copy`
- `notifications coach_dates response calls respond_coach_dates and settles`
- `malformed reads and design malformed fields are dropped quietly`
- `malformed reads and design no amber and weights ≤ 700 in Brief 113 code`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/coach113.test.tsx b/src/test/coach113.test.tsx
index d307ec68de..94e2bb9f57 100644
--- a/src/test/coach113.test.tsx
+++ b/src/test/coach113.test.tsx
@@ -63,11 +63,11 @@ describe('the picker', () => {
   it('switch off reveals Until', () => { const { rerender } = mount(<CoachPeriodPicker start={thisMonth} end={thisMonth} still onStart={() => {}} onEnd={() => {}} onStill={() => {}} stillLabel="Thomas still coaches me" />); expect(document.querySelector('[data-coach-picker=end]')).toBeNull(); expect(el('[data-coach-floor-note]').querySelector('b')!.textContent).toBe('November 2020'); rerender(<I18nextProvider i18n={i18n}><QueryClientProvider client={client}><MemoryRouter><CoachPeriodPicker start={thisMonth} end={thisMonth} still={false} onStart={() => {}} onEnd={() => {}} onStill={() => {}} stillLabel="x" /></MemoryRouter></QueryClientProvider></I18nextProvider>); expect(el('[data-coach-picker=end]')).toBeTruthy(); });
 });
 
 const nameSheet = () => mount(<CoachNameSheet business={{ kind: 'pro', id: 'thomas', name: 'Thomas Muchmore' }} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
 describe('golfer naming', () => {
-  it('sends p_start for a current coach', async () => { nameSheet(); fireEvent.click(el('[data-coach-name-action]')); expect(el('[data-coach-period-sheet] h3').textContent).toBe('Since when has Thomas coached you?'); expect(el('[data-coach-period-send]').textContent).toBe('Send to Thomas'); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(call('name_coach')).toEqual({ p_coach_user_id: 'thomas', p_show_on_profile: true, p_share_name: false, p_start: thisMonth })); });
+  it('sends p_start for a current coach', async () => { nameSheet(); fireEvent.click(el('[data-coach-name-action]')); expect(el('[data-coach-period-sheet] h3').textContent).toBe('Which dates has Thomas coached you?'); expect(el('[data-coach-period-send]').textContent).toBe('Send to Thomas'); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(call('name_coach')).toEqual({ p_coach_user_id: 'thomas', p_show_on_profile: true, p_share_name: false, p_start: thisMonth })); });
   it('a past coach adds p_end', async () => { nameSheet(); fireEvent.click(el('[data-coach-name-action]')); pick('start', 0, 2021); fireEvent.click(el('[data-coach-still]')); pick('end', 5, 2022); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(call('name_coach')).toMatchObject({ p_start: '2021-01-01', p_end: '2022-06-01' })); });
   it.each([[[8.4, 4.2], '−4.2', 'down'], [[4.2, 8.4], '+4.2', 'up'], [[5, 5], '0.0', 'level']] as const)('preview %j', async ([a, b], text, tone) => { s.history = [{ observed_at: '2020-12-20', handicap_index: a }, { observed_at: '2026-11-01', handicap_index: b }]; nameSheet(); fireEvent.click(el('[data-coach-name-action]')); pick('start', 0, 2021); await waitFor(() => el('[data-coach-preview]')); expect(el('[data-coach-preview]').textContent).toContain('Jan 2021'); expect(el('[data-coach-preview-change]').textContent).toBe(text); expect(el('[data-coach-preview-change]').className).toBe(`coach-change-${tone}`); });
   it('preview hidden without an index', async () => { nameSheet(); fireEvent.click(el('[data-coach-name-action]')); await ready(); expect(document.querySelector('[data-coach-preview]')).toBeNull(); });
   it('errors toast and keep the sheet', async () => { s.errors.name_coach = { message: 'in_future' }; nameSheet(); fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(errorToast).toHaveBeenCalledWith('That date hasn’t happened yet.')); expect(el('[data-coach-period-sheet]')).toBeTruthy(); });
 });
@@ -77,11 +77,11 @@ describe('past coach', () => {
   it('client overlap shows the card and disables send', () => { past(mine); pick('start', 2, 2021); pick('end', 5, 2022); expect(el('[data-coach-overlap]').textContent).toBe('This overlaps your time with Thomas Muchmore, which starts in January 2021. You can only have one coach at a time, so change one of the dates.'); expect((el('[data-coach-period-send]') as HTMLButtonElement).disabled).toBe(true); expect(el('[data-coach-period-send]').textContent).toBe('Send to Kestrel Golf Academy'); });
   it('server overlap shows the same card', async () => { s.errors.name_coach = { message: 'overlap' }; past({ ...mine, started_at: '2024-01-01' }); pick('start', 2, 2021); pick('end', 5, 2022); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => el('[data-coach-overlap]')); expect(call('name_coach')).toMatchObject({ p_business_id: 'kestrel', p_start: '2021-03-01', p_end: '2022-06-01' }); });
 });
 
 describe('manage sheet and change dates', () => {
-  it('rows in order and past coaches line', async () => { s.data.get_my_coach = { ...mine, past: [{ link_id: 'p1', name: 'Kestrel Golf Academy', started_at: '2021-03-01', ended_at: '2021-12-01', change: null }] }; mount(<YourCoachRow viewerId="me" />); await ready(); fireEvent.click(el('[data-your-coach]')); expect(el('[data-coach-manage-since]').textContent).toBe('Your coach since January 2021'); expect(Array.from(document.querySelectorAll('[data-coach-manage-row]')).map(n => n.getAttribute('data-coach-manage-row'))).toEqual(['dates', 'past', 'show', 'share', 'change', 'stop']); expect(el('[data-coach-past-list]').textContent).toBe('Past coaches: Kestrel Golf Academy, Mar 2021 – Dec 2021.'); });
+  it('rows in order and past coaches line', async () => { s.data.get_my_coach = mine; s.data.get_my_past_coaches = [{ link_id: 'p1', kind: 'business', business_id: 'kestrel', name: 'Kestrel Golf Academy', logo_url: null, slug: 'kestrel', started_at: '2021-03-01', ended_at: '2021-12-01', change: null }]; mount(<YourCoachRow viewerId="me" />); await ready(); fireEvent.click(el('[data-your-coach]')); expect(el('[data-coach-manage-since]').textContent).toBe('Your coach since January 2021'); expect(Array.from(document.querySelectorAll('[data-coach-manage-row]')).map(n => n.getAttribute('data-coach-manage-row'))).toEqual(['dates', 'past', 'show', 'share', 'change', 'stop']); expect(el('[data-coach-group=past-spells] [data-coach-picker-row=p1] .coach122-row-text').textContent).toBe('Kestrel Golf AcademyMar 2021 – Dec 2021'); });
   it('no past coaches omits the line; unset period shows the day', async () => { s.data.get_my_coach = { ...mine, period_set: false, started_at: '2026-12-06' }; mount(<YourCoachRow viewerId="me" />); await ready(); fireEvent.click(el('[data-your-coach]')); expect(document.querySelector('[data-coach-past-list]')).toBeNull(); expect(el('[data-coach-manage-since]').textContent).toBe('Your coach since 6 Dec 2026'); });
   it('change dates proposes the new start', async () => { s.data.get_my_coach = mine; mount(<YourCoachRow viewerId="me" />); await ready(); fireEvent.click(el('[data-your-coach]')); fireEvent.click(el('[data-coach-manage-row=dates]')); expect(el('[data-coach-period-sheet] h3').textContent).toBe('Which dates has Thomas coached you?'); expect(el('[data-coach-still]')).toHaveAttribute('aria-checked','true'); pick('start', 1, 2021); fireEvent.click(el('[data-coach-dates-send]')); await waitFor(() => expect(call('propose_coach_dates')).toEqual({ p_link_id: 'l1', p_start: '2021-02-01' })); });
 });
 
 describe('the Your coach card', () => {
@@ -105,11 +105,11 @@ describe('coach side', () => {
     fireEvent.click(el('[data-coach-request=past] [data-coach-decline]')); await waitFor(() => expect(call('respond_coach_link')).toEqual({ p_link_id: 'r2', p_accept: false }));
     expect(spy).toHaveBeenCalledWith({ queryKey: ['get_coach_golfers'] }); expect(spy).toHaveBeenCalledWith({ queryKey: ['get_coach_results'] }); });
   it.each([[{ former: 3 }, '14 golfers now and 3 former. Everyone who visits your profile sees these results.'], [{ former: 1, results_public: false }, '14 golfers now and 1 former. Your results are hidden from visitors.'], [{ former: 0 }, '14 golfers. Everyone who visits your profile sees these results.']])('owner lead %j', async (extra, text) => { s.data.get_coach_golfers = { ...golfers, active: 14, ...extra }; owner(); await ready(); expect(el('.coach108-lead').textContent).toBe(text); });
   it('golfer rows with start and duration, and the former foot', async () => { s.data.get_coach_golfers = { ...golfers, active: 2, former: 3, named: [{ link_id: 'a', user_id: 'billy', display_name: 'Billy Drummond', profile_photo_url: null, started_at: '2021-01-01', change: -4.2, period_set: true }, { link_id: 'b', user_id: 'james', display_name: 'James Price', profile_photo_url: null, started_at: '2026-12-02', change: null, period_set: false }] }; owner(); await ready(); const rows = Array.from(document.querySelectorAll('[data-coach-golfer] small')).map(n => n.textContent); expect(rows).toEqual([`Since Jan 2021 · ${R.durationShort('2021-01-01')}`, `Since 2 Dec · ${R.durationShort('2026-12-02')}`]); expect(el('[data-coach-former]').textContent).toBe('3 former golfers still count towards your results, over the dates they were with you.'); });
   it('no former foot at zero', async () => { s.data.get_coach_golfers = { ...golfers, active: 1, named: [{ link_id: 'a', user_id: 'billy', display_name: 'Billy', profile_photo_url: null, started_at: '2021-01-01', change: -1, period_set: true }] }; owner(); await ready(); expect(document.querySelector('[data-coach-former]')).toBeNull(); });
-  it('add a golfer sends p_start, then p_end when past', async () => { s.search = [{ id: 'billy', display_name: 'Billy Drummond', username: 'billy', profile_photo_url: null }]; s.data.coach_add_golfer = { status: 'pending', link_id: 'x' }; mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="me" golfers={golfers} onClose={() => {}} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-add-result=billy]')); fireEvent.click(el('[data-coach-add-result=billy]')); expect(el('[data-coach-add-period] h3').textContent).toBe('Since when have you coached Billy?'); pick('start', 0, 2021); fireEvent.click(el('[data-coach-still]')); pick('end', 5, 2022); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'billy', p_start: '2021-01-01', p_end: '2022-06-01' })); });
+  it('add a golfer sends p_start, then p_end when past', async () => { s.data.coach_golfer_picker = { following: [], results: [{ user_id: 'billy', display_name: 'Billy Drummond', username: 'billy', profile_photo_url: null, official_index: 8, status: 'none' }] }; s.data.coach_add_golfer = { status: 'pending', link_id: 'x' }; mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="me" golfers={golfers} onClose={() => {}} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-picker-row=billy]')); fireEvent.click(el('[data-coach-picker-row=billy]')); expect(el('[data-coach-add-period] h3').textContent).toBe('Which dates have you coached Billy?'); pick('start', 0, 2021); fireEvent.click(el('[data-coach-still]')); pick('end', 5, 2022); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'billy', p_start: '2021-01-01', p_end: '2022-06-01' })); });
 });
 
 describe('results', () => {
   const v = coachVoice('Thomas Muchmore', 'male');
   it.each([[results, '17 golfers over the years, 14 of them now, coached for 2 years 4 months on average. Measured from their official handicaps over the time each one was coached.'], [{ ...results, coached_ever: 14 }, '14 golfers have Thomas as their coach, coached for 2 years 4 months on average. Measured from their official handicaps over the time each one was coached.'], [{ ...results, coached: 1, n: 1, coached_ever: 1, avg_months: 9 }, '1 golfer has Thomas as their coach, coached for 9 months. Measured from their official handicap, from the day they named him.']] as const)('visitor lead %#', (r, text) => expect(coachingLead(r as CoachResults, v, false)).toBe(text));
```

## src/test/coachDatesPeers121.test.tsx

Approved complete new read mocks and rewritten Coach-row entry; existing dates/peers assertions retained.

### Case names in verified output

- `coach golfer sheet shows Change dates between the header and View profile`
- `coach golfer sheet hides Change dates and shows the waiting block with Cancel change while the coach waits`
- `coach golfer sheet waiting block uses the end sentence when an end is proposed`
- `coach golfer sheet shows "asked first" with Confirm dates / Decline when the golfer proposed`
- `coach golfer sheet asked-first end wording`
- `coach Change dates sheet switch on: Since, the switch and the floor note`
- `coach Change dates sheet switch off: From, Until and the end note replacing the floor note`
- `coach Change dates sheet business wording is "We still coach"`
- `coach Change dates sheet sends without an end while the switch is on`
- `coach Change dates sheet sends an end with the switch off`
- `coach Change dates sheet overlap copy is inline, never names the other coach, and Send stays enabled`
- `coach Change dates sheet no_handicap copy`
- `owner list waiting line adds the waiting line under Since`
- `owner list waiting line with an end`
- `owner list waiting line golfer-proposed rows are unchanged`
- `owner list waiting line Waiting for you date change uses the end wording`
- `golfer waiting surfaces normalises proposed_end only beside a valid proposed start`
- `golfer waiting surfaces Edit profile shows the block above the Coach row with the preview and buttons`
- `golfer waiting surfaces Edit profile end sentence and end-month preview`
- `golfer waiting surfaces no block without a coach proposal`
- `golfer waiting surfaces Your coach box becomes the waiting card, confirms with a toast`
- `golfer waiting surfaces box end sentence, end toast and decline toast`
- `golfer waiting surfaces decline toast keeps the start`
- `golfer waiting surfaces confirm overlap error toast`
- `golfer waiting surfaces the golfer's own waiting proposal with an end`
- `golfer waiting surfaces manage sheet waiting block replaces Change dates`
- `golfer waiting surfaces manage sheet waiting end sentence`
- `golfer's own Change dates switch off reveals From / Until, the preview follows, and sends the end`
- `activity coach-proposed sentence (pro and business)`
- `activity end sentence both ways; golfer-proposed no-end unchanged`
- `activity coach-proposed meta pending and confirmed`
- `activity was label carries "to now" or the was end when an end is set`
- `peers hidden when golfer:false`
- `peers hidden when others is 0`
- `peers malformed payload reads as not a golfer`
- `peers prompt, and its button calls set_coach_options(null, true) then refetches`
- `peers list in server order with count, native rows navigating to the profile`
- `peers hidden footer 0`
- `peers hidden footer 1`
- `peers hidden footer 4`
- `peers empty state`
- `peers business wording`
- `peers sits under the Your coach box for a current golfer only`
- `peers a non-golfer visitor sees nothing new and never reads peers`
- `manage switches and naming manage show switch calls set_coach_options`
- `manage switches and naming manage share switch calls set_coach_options`
- `manage switches and naming manage switch reverts on error`
- `manage switches and naming the old On/Off text row is gone`
- `manage switches and naming naming sheet: share switch defaults off and name_coach receives p_share_name`
- `manage switches and naming past coach passes p_share_name false`
- `manage switches and naming step 3 copy`
- `manage switches and naming without onShare CoachOptions keeps the single row`
- `manage switches and naming every Brief 121 string is in common.json under coach.c121`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/coachDatesPeers121.test.tsx b/src/test/coachDatesPeers121.test.tsx
index 1680097c3a..23f37a9815 100644
--- a/src/test/coachDatesPeers121.test.tsx
+++ b/src/test/coachDatesPeers121.test.tsx
@@ -112,11 +112,11 @@ describe('coach Change dates sheet', () => {
     await waitFor(() => expect(el('[data-coach-dates-error]').textContent).toBe('That overlaps time Billy has with another coach. Choose a later month, or ask Billy to check their past coaches.'));
     expect(el('[data-coach-dates-send]')).not.toBeDisabled();
   });
   it('no_handicap copy', async () => {
     s.errors.propose_coach_dates = { message: 'no_handicap' }; dates(); fireEvent.click(el('[data-coach-dates-send]'));
-    await waitFor(() => expect(el('[data-coach-dates-error]').textContent).toBe('Billy has no official handicap for June 2024. Choose a later month.'));
+    await waitFor(() => expect(el('[data-coach-dates-error]').textContent).toBe("Billy's handicap record doesn't go back to June 2024. Choose a later month."));
   });
 });
 
 describe('owner list waiting line', () => {
   const owner = (g: CoachGolfer) => mount(<CoachOwnerBlock results={null} golfers={golfers([g])} target={{ coachUserId: 'thomas' }} viewerId="thomas" />);
```

## src/test/coachingStates122.test.tsx

Only the separately approved quoted Withdraw selector changed after the initial checkpoint; p_link_id assertion and all other lines of that case retained.

### Case names in verified output

- `server payload normalization keeps former current official index independently from historical change`
- `server payload normalization missing or invalid former index null remains absent`
- `server payload normalization missing or invalid former index undefined remains absent`
- `server payload normalization missing or invalid former index NaN remains absent`
- `server payload normalization keeps both historical endpoint indices`
- `server payload normalization drops invalid former spell dates`
- `server payload normalization drops invalid picker statuses and preserves server order`
- `server payload normalization hides figures from a hidden finder card`
- `server payload normalization preserves reopen on every request channel`
- `server payload normalization does not invent reopen from pending`
- `server payload normalization does not invent reopen from true`
- `server payload normalization does not invent reopen from 1`
- `server payload normalization does not invent reopen from null`
- `reopen and endpoint rules start 2023-08-01 carries on through the left month`
- `reopen and endpoint rules start 2023-09-01 carries on through the left month`
- `reopen and endpoint rules start 2026-12-01 carries on through the left month`
- `reopen and endpoint rules earlier chosen start is the opening shown for a reopened spell`
- `reopen and endpoint rules later chosen start keeps the original opening in the carry-on rule`
- `reopen and endpoint rules a later month is a separate spell`
- `reopen and endpoint rules past spell has no carry-on note`
- `reopen and endpoint rules preview computes actual historical change, not the current index`
- `reopen and endpoint rules missing endpoint {"start_index":null,"end_index":8.4} has no preview`
- `reopen and endpoint rules missing endpoint {"start_index":10.3,"end_index":null} has no preview`
- `reopen and endpoint rules missing endpoint {"start_index":null,"end_index":8.4} has no preview`
- `reopen and endpoint rules only selectable picker status none can open`
- `reopen and endpoint rules only selectable picker status former can open`
- `reopen and endpoint rules only selectable picker status golfer can open`
- `reopen and endpoint rules only selectable picker status invited can open`
- `reopen and endpoint rules only selectable picker status asked can open`
- `picker actions search debounce is exactly 250 milliseconds`
- `picker actions reads the dedicated picker before typing without a mentions query`
- `picker actions withdraw sends only the invitation link id`
- `picker actions status golfer cannot start a second invitation`
- `picker actions status invited cannot start a second invitation`
- `picker actions status asked cannot start a second invitation`
- `picker actions new golfer sends an open spell from this month`
- `picker actions add back defaults to the original start`
- `picker actions past add-back sends an end too`
- `picker actions business invitation includes only its own business target`
- `picker actions no official handicap still permits an invitation`
- `picker actions search is debounced for 250ms and retains the preceding results while waiting`
- `finder and naming actions uses coach_finder without a search query`
- `finder and naming actions invited finder row opens that coach page, never names automatically`
- `finder and naming actions finder relation current cannot send another request`
- `finder and naming actions finder relation asked cannot send another request`
- `finder and naming actions past Name again keeps the original start in the naming send`
- `finder and naming actions both naming options are passed on final send, never on Continue`
- `finder and naming actions connect action navigates to handicap without sending a request`
- `past spell and stopping actions Coach row with no coach opens choices rather than searching immediately`
- `past spell and stopping actions stop requires a second explicit confirmation`
- `past spell and stopping actions past spell changes send start and end, never name_coach`
- `past spell and stopping actions own past proposal cancels by its link`
- `past spell and stopping actions coach past proposal confirms by its link`
- `past spell and stopping actions former Add back carries that server spell into the picker send`
- `past spell and stopping actions former row navigation opens the golfer, not the coach`
- `past spell and stopping actions former visitor does not name a coach until their action is pressed`
- `error lifecycle and invalidation extracts known RPC code overlap`
- `error lifecycle and invalidation extracts known RPC code no_handicap`
- `error lifecycle and invalidation extracts known RPC code waiting_on_you`
- `error lifecycle and invalidation extracts known RPC code not_a_coach`
- `error lifecycle and invalidation extracts known RPC code own_business`
- `error lifecycle and invalidation extracts known RPC code not_found`
- `error lifecycle and invalidation extracts known RPC code not_yours`
- `error lifecycle and invalidation extracts known RPC code in_future`
- `error lifecycle and invalidation extracts known RPC code before_whs`
- `error lifecycle and invalidation extracts known RPC code end_before_start`
- `error lifecycle and invalidation extracts known RPC code already_pending`
- `error lifecycle and invalidation refresh policy waiting_on_you is true`
- `error lifecycle and invalidation refresh policy not_found is true`
- `error lifecycle and invalidation refresh policy not_yours is true`
- `error lifecycle and invalidation refresh policy overlap is false`
- `error lifecycle and invalidation refresh policy no_handicap is false`
- `error lifecycle and invalidation no_handicap on confirming with current index null connects only if absent`
- `error lifecycle and invalidation no_handicap on confirming with current index 8 connects only if absent`
- `error lifecycle and invalidation reopened confirmation is accepted without creating any new link`
- `error lifecycle and invalidation waiting_on_you refreshes the coach date read without settling success`
- `error lifecycle and invalidation not_yours on removal refreshes without reporting success`
- `error lifecycle and invalidation Activity confirmation errors do not mark the request answered`
- `error lifecycle and invalidation all mutations refresh the three new read families`
- `known errors never settle an action as successful Add a golfer error overlap keeps the dates open`
- `known errors never settle an action as successful Add a golfer error no_handicap keeps the dates open`
- `known errors never settle an action as successful Add a golfer error waiting_on_you keeps the dates open`
- `known errors never settle an action as successful Add a golfer error not_a_coach keeps the dates open`
- `known errors never settle an action as successful Add a golfer error own_business keeps the dates open`
- `known errors never settle an action as successful Add a golfer error not_found keeps the dates open`
- `known errors never settle an action as successful Add a golfer error not_yours keeps the dates open`
- `known errors never settle an action as successful Add a golfer error in_future keeps the dates open`
- `known errors never settle an action as successful Add a golfer error before_whs keeps the dates open`
- `known errors never settle an action as successful Add a golfer error end_before_start keeps the dates open`
- `known errors never settle an action as successful Add a golfer error already_pending keeps the dates open`
- `known errors never settle an action as successful Coach dates error overlap does not send or close`
- `known errors never settle an action as successful Coach dates error no_handicap does not send or close`
- `known errors never settle an action as successful Coach dates error waiting_on_you does not send or close`
- `known errors never settle an action as successful Coach dates error not_a_coach does not send or close`
- `known errors never settle an action as successful Coach dates error own_business does not send or close`
- `known errors never settle an action as successful Coach dates error not_found does not send or close`
- `known errors never settle an action as successful Coach dates error not_yours does not send or close`
- `known errors never settle an action as successful Coach dates error in_future does not send or close`
- `known errors never settle an action as successful Coach dates error before_whs does not send or close`
- `known errors never settle an action as successful Coach dates error end_before_start does not send or close`
- `known errors never settle an action as successful Coach dates error already_pending does not send or close`
- `known errors never settle an action as successful Confirm error overlap leaves the request unanswered`
- `known errors never settle an action as successful Confirm error no_handicap leaves the request unanswered`
- `known errors never settle an action as successful Confirm error waiting_on_you leaves the request unanswered`
- `known errors never settle an action as successful Confirm error not_a_coach leaves the request unanswered`
- `known errors never settle an action as successful Confirm error own_business leaves the request unanswered`
- `known errors never settle an action as successful Confirm error not_found leaves the request unanswered`
- `known errors never settle an action as successful Confirm error not_yours leaves the request unanswered`
- `known errors never settle an action as successful Confirm error in_future leaves the request unanswered`
- `known errors never settle an action as successful Confirm error before_whs leaves the request unanswered`
- `known errors never settle an action as successful Confirm error end_before_start leaves the request unanswered`
- `known errors never settle an action as successful Confirm error already_pending leaves the request unanswered`
- `known errors never settle an action as successful Decline error overlap leaves the request unanswered`
- `known errors never settle an action as successful Decline error no_handicap leaves the request unanswered`
- `known errors never settle an action as successful Decline error waiting_on_you leaves the request unanswered`
- `known errors never settle an action as successful Decline error not_a_coach leaves the request unanswered`
- `known errors never settle an action as successful Decline error own_business leaves the request unanswered`
- `known errors never settle an action as successful Decline error not_found leaves the request unanswered`
- `known errors never settle an action as successful Decline error not_yours leaves the request unanswered`
- `known errors never settle an action as successful Decline error in_future leaves the request unanswered`
- `known errors never settle an action as successful Decline error before_whs leaves the request unanswered`
- `known errors never settle an action as successful Decline error end_before_start leaves the request unanswered`
- `known errors never settle an action as successful Decline error already_pending leaves the request unanswered`
- `known errors never settle an action as successful Cancel error overlap leaves the request in place`
- `known errors never settle an action as successful Cancel error no_handicap leaves the request in place`
- `known errors never settle an action as successful Cancel error waiting_on_you leaves the request in place`
- `known errors never settle an action as successful Cancel error not_a_coach leaves the request in place`
- `known errors never settle an action as successful Cancel error own_business leaves the request in place`
- `known errors never settle an action as successful Cancel error not_found leaves the request in place`
- `known errors never settle an action as successful Cancel error not_yours leaves the request in place`
- `known errors never settle an action as successful Cancel error in_future leaves the request in place`
- `known errors never settle an action as successful Cancel error before_whs leaves the request in place`
- `known errors never settle an action as successful Cancel error end_before_start leaves the request in place`
- `known errors never settle an action as successful Cancel error already_pending leaves the request in place`
- `known errors never settle an action as successful Date confirmation error overlap leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error no_handicap leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error waiting_on_you leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error not_a_coach leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error own_business leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error not_found leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error not_yours leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error in_future leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error before_whs leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error end_before_start leaves dates unanswered`
- `known errors never settle an action as successful Date confirmation error already_pending leaves dates unanswered`
- `known errors never settle an action as successful Activity error overlap never prints a settled answer`
- `known errors never settle an action as successful Activity error no_handicap never prints a settled answer`
- `known errors never settle an action as successful Activity error waiting_on_you never prints a settled answer`
- `known errors never settle an action as successful Activity error not_a_coach never prints a settled answer`
- `known errors never settle an action as successful Activity error own_business never prints a settled answer`
- `known errors never settle an action as successful Activity error not_found never prints a settled answer`
- `known errors never settle an action as successful Activity error not_yours never prints a settled answer`
- `known errors never settle an action as successful Activity error in_future never prints a settled answer`
- `known errors never settle an action as successful Activity error before_whs never prints a settled answer`
- `known errors never settle an action as successful Activity error end_before_start never prints a settled answer`
- `known errors never settle an action as successful Activity error already_pending never prints a settled answer`
- `staff inclusion control staff false toggles to the opposite value without changing inclusion automatically`
- `staff inclusion control staff true toggles to the opposite value without changing inclusion automatically`
- `launch teardown reassertRouteChrome returns without throwing when window is undefined`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/coachingStates122.test.tsx b/src/test/coachingStates122.test.tsx
index 93f19b635e..dfea08fad7 100644
--- a/src/test/coachingStates122.test.tsx
+++ b/src/test/coachingStates122.test.tsx
@@ -80,11 +80,11 @@ describe('reopen and endpoint rules', () => {
 });
 
 describe('picker actions', () => {
   it('search debounce is exactly 250 milliseconds', () => { expect(COACH_SEARCH_DEBOUNCE).toBe(250); });
   it('reads the dedicated picker before typing without a mentions query', async () => { add(); await idle(); expect(call('coach_golfer_picker')).toEqual({ p_business_id: null, p_coach_user_id: 'jay', p_query: null }); expect(s.calls.some(c => c[0].includes('mention'))).toBe(false); });
-  it('withdraw sends only the invitation link id', async () => { add({ invites: [{ link_id: 'i', user_id: 'alfie', display_name: 'Alfie', profile_photo_url: null, requested_at: '2026-12-05', start: '2025-03-01' }] }); await idle(); click('[data-coach-picker-row=i]'); await waitFor(() => expect(call('cancel_coach_request')).toEqual({ p_link_id: 'i' })); });
+  it('withdraw sends only the invitation link id', async () => { add({ invites: [{ link_id: 'i', user_id: 'alfie', display_name: 'Alfie', profile_photo_url: null, requested_at: '2026-12-05', start: '2025-03-01' }] }); await idle(); click('[data-coach-picker-row="i"]'); await waitFor(() => expect(call('cancel_coach_request')).toEqual({ p_link_id: 'i' })); });
   it.each(['golfer', 'invited', 'asked'] as const)('status %s cannot start a second invitation', async status => { s.picker[''] = { following: [picker(status)] }; add(); await idle(); click('[data-coach-picker-row=oli]'); expect(call('coach_add_golfer')).toBeUndefined(); });
   it('new golfer sends an open spell from this month', async () => { s.picker[''] = { following: [picker()] }; add(); await idle(); click('[data-coach-picker-row=oli]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'oli', p_start: latestMonth() })); });
   it('add back defaults to the original start', async () => { add({ former_list: [former] }); await idle(); click('[data-coach-picker-row=ben]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'ben', p_start: '2023-09-01' })); });
   it('past add-back sends an end too', async () => { add({ former_list: [former] }); await idle(); click('[data-coach-picker-row=ben]'); click('[data-coach-still]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_golfer_id: 'ben', p_start: '2023-09-01', p_end: latestMonth() })); });
   it('business invitation includes only its own business target', async () => { s.picker[''] = { following: [picker()] }; mount(<AddGolferSheet target={business} viewerId="team" golfers={golfers()} onClose={() => {}} />); await idle(); click('[data-coach-picker-row=oli]'); send(); await waitFor(() => expect(call('coach_add_golfer')).toEqual({ p_business_id: 'academy', p_golfer_id: 'oli', p_start: latestMonth() })); });
```

## src/test/ep1EditProfile.test.tsx

Approved complete coach hook mock; assertions retained.

### Case names in verified output

- `EP1 frame signed in renders the card; signed out renders no card`
- `EP1 frame bottom nav hides and chrome registry has an exact entry`
- `EP1 frame tabs switch and Settings renders SettingsTabContent`
- `EP1 frame ?tab=settings opens Settings`
- `EP1 frame /edit-profile routes to the new EditProfile page`
- `EP1 card shows name, username and city, and the cover at the personal aspect`
- `EP1 card username alone without a city`
- `EP1 card index tag only with an index`
- `EP1 card home club tag only with a club`
- `EP1 photos empty cover opens the square frame at the cover aspect and saves only the header`
- `EP1 photos empty avatar opens the squircle frame and saves only the profile photo`
- `EP1 photos a failed save shows the retry line and retrying saves again`
- `EP1 photos a filled cover opens change-or-remove and remove saves the cleared header`
- `EP1 photos a filled avatar offers Remove photo and saves the cleared profile photo`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/ep1EditProfile.test.tsx b/src/test/ep1EditProfile.test.tsx
index ab1a0bd3ab..1d49684f64 100644
--- a/src/test/ep1EditProfile.test.tsx
+++ b/src/test/ep1EditProfile.test.tsx
@@ -17,11 +17,11 @@ vi.mock('@/hooks/useProfileSave', () => ({ useProfileSave: () => ({ save: h.save
 vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }) }));
 vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => ({ linked: false, connected: false, settled: true, connection: null, trend: undefined, anyError: false, pro: false, proKind: null, proTour: null, proClub: null }) }));
 vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ verified: false, pending: false, declined: false, kind: null, tour: null, tourCode: null, club: null, body: null, reviewReason: null, request: null, isLoading: false, unknown: false }) }));
 vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => ({ state: 'none', pendingName: null }) }));
 vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
-vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: null, isSuccess: true, isError: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
+vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: null, isSuccess: true, isError: false }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
 vi.mock('@/components/settings/SettingsTabContent', () => ({ SettingsTabContent: () => <div data-testid="settings-tab-content" /> }));
 vi.mock('@/components/skeletons/ManagePageSkeleton', () => ({ ManagePageSkeleton: () => <div data-testid="skeleton" /> }));
 vi.mock('@/components/profile/edit-v2/ImageCropperModal', () => ({ getCroppedImg: vi.fn(async () => new Blob(['c'], { type: 'image/jpeg' })) }));
 vi.mock('react-easy-crop', () => ({ default: (p: { aspect: number; onCropComplete: (a: unknown, b: unknown) => void }) => <div data-testid="crop" data-aspect={p.aspect}><button onClick={() => p.onCropComplete({}, { x: 0, y: 0, width: 10, height: 10 })}>Position</button></div> }));
```

## src/test/ep3EditProfileGolf.test.tsx

Approved complete coach hook mock and no-coach entry; named-coach setup restored exactly as authorized.

### Case names in verified output

- `EP3 golf connected resolution never uses a stale manual figure`
- `EP3 golf connected unknown does not fall back to manual`
- `EP3 golf disconnected resolution uses manual`
- `EP3 golf no handicap has no numeric value`
- `EP3 golf connected sheet has no input and Done does not save`
- `EP3 golf disconnected Connect navigates to manage handicap`
- `EP3 golf Done saves a manual figure`
- `EP3 golf Done clears the manual figure`
- `EP3 golf pending home club displays its pending name`
- `EP3 golf home club selection saves name and primary id together`
- `EP3 golf other clubs row has the first name and additional count`
- `EP3 golf adding an other club saves independently`
- `EP3 golf removing an other club saves independently`
- `EP3 golf coach opens the existing find sheet`
- `EP3 golf named coach uses the existing manage sheet`
- `EP3 golf Top 10 opens profile editor and refreshes on close`
- `EP3 isolated real save payloads manual 14.2 saves only manual index`
- `EP3 isolated real save payloads manual  saves only manual index`
- `EP3 isolated real save payloads manual +1.8 saves only manual index`
- `EP3 isolated real save payloads connected manual save is refused`
- `EP3 isolated real save payloads home save contains both fields and no visibility`
- `EP3 isolated real save payloads other clubs save memberships only, without profile/visibility writes`
- `EP3 existing limits and sync time standard range remains 0–54`
- `EP3 existing limits and sync time plus range remains through +10`
- `EP3 existing limits and sync time empty clears and malformed figures cannot save`
- `EP3 existing limits and sync time today uses time and previous days use date`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/ep3EditProfileGolf.test.tsx b/src/test/ep3EditProfileGolf.test.tsx
index d9dd573b25..ae9c6b04ac 100644
--- a/src/test/ep3EditProfileGolf.test.tsx
+++ b/src/test/ep3EditProfileGolf.test.tsx
@@ -15,11 +15,11 @@ const h = vi.hoisted(() => ({
   update: vi.fn(), insert: vi.fn(), del: vi.fn(), from: vi.fn(),
 }));
 vi.mock('@/features/home-club/homeClubPickerStore', () => ({ openHomeClubPicker: h.picker }));
 vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => h.home }));
 vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: h.top }) }));
-vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: true, isError: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
+vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: true, isError: false }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useCoachFinder: () => ({ data: { following: [], results: [] }, searchQuery: '', isSuccess: true, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
 vi.mock('@/components/profile/courses/AddCourseModal', () => ({ AddCourseModal: ({ onClose, userId, initialTab }: { onClose: () => void; userId: string; initialTab: string }) => <div data-testid="top-editor" data-user={userId} data-tab={initialTab}><button onClick={() => { h.top = [{ course_id: 'a' }, { course_id: 'b' }]; onClose(); }}>Finish editor</button></div> }));
 vi.mock('@/utils/r2OnlyUpload', () => ({ uploadToR2Only: vi.fn() }));
 vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
 vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => {
   h.from(table);
@@ -52,11 +52,11 @@ describe('EP3 golf', () => {
   it('pending home club displays its pending name', () => { h.home = { state: 'pending', pendingName: 'New Club' }; mount(); expect(screen.getByTestId('ep-golf-homeClub').textContent).toContain('New Club'); });
   it('home club selection saves name and primary id together', async () => { mount(); open('homeClub'); expect(h.picker).toHaveBeenCalledWith(expect.objectContaining({ keyboardSearch: true })); await choose('park', 'Park Golf Club'); expect(h.save).toHaveBeenCalledWith('homeClub', { homeClubName: 'Park Golf Club', primaryClubId: 'park' }); });
   it('other clubs row has the first name and additional count', () => { mount({ additionalClubs: [{ id: 'a', clubId: 'a', name: 'Shortlands' }, { id: 'b', clubId: 'b', name: 'Park' }] }); expect(screen.getByTestId('ep-golf-additionalClubs').textContent).toBe('Shortlands +1'); });
   it('adding an other club saves independently', async () => { mount(); open('additionalClubs'); await choose('park', 'Park'); expect(h.save).toHaveBeenCalledWith('additionalClubs', { additionalClubs: [{ id: 'park', clubId: 'park', name: 'Park' }] }); });
   it('removing an other club saves independently', async () => { mount({ additionalClubs: [{ id: 'a', clubId: 'a', name: 'Shortlands' }] }); open('additionalClubs'); fireEvent.click(screen.getByRole('button', { name: 'Remove Shortlands' })); await waitFor(() => expect(h.save).toHaveBeenCalledWith('additionalClubs', { additionalClubs: [] })); });
-  it('coach opens the existing find sheet', async () => { mount(); open('coach'); await waitFor(() => expect(document.querySelector('[data-coach-find]')).not.toBeNull()); });
+  it('coach opens the existing find sheet', async () => { mount(); open('coach'); fireEvent.click(document.querySelector('[data-coach-find-action]') as HTMLElement); await waitFor(() => expect(document.querySelector('[data-coach-find]')).not.toBeNull()); });
   it('named coach uses the existing manage sheet', async () => { h.coach = { link_id: 'link', business_id: 'coach', name: 'Coach Park', started_at: '2026-01-01', show_on_profile: true, share_name: false }; mount(); open('coach'); await waitFor(() => expect(document.querySelector('[data-coach-manage]')).not.toBeNull()); });
   it('Top 10 opens profile editor and refreshes on close', () => { mount(); open('topTen'); expect(screen.getByTestId('top-editor')).toHaveAttribute('data-user', 'me'); expect(screen.getByTestId('top-editor')).toHaveAttribute('data-tab', 'manage'); fireEvent.click(screen.getByRole('button', { name: 'Finish editor' })); expect(screen.getByTestId('ep-golf-topTen').textContent).toContain('2 of 10'); });
 });
 
 describe('EP3 isolated real save payloads', () => {
```

## src/test/ep52SheetsCropperCoach.test.tsx

Approved finder/past hook fixture and entry/selector changes; pending test now verifies retained rows rather than an obsolete loading label.

### Case names in verified output

- `EP5.2 sheets BizcSheet renders into document.body, not inside .ep-body`
- `EP5.2 sheets .ep-body has no will-change or transform`
- `EP5.2 cropper stylesheet WelcomeCropper imports its own stylesheet with head, foot, cancel and use rules`
- `EP5.2 cropper stylesheet setup and Create a business still use the shared cropper`
- `EP5.2 club search position KeyboardSearchSheet passes no bottomOffset in any mode`
- `EP5.2 coach search states retains rows without an empty-result flash while pending`
- `EP5.2 coach search states shows the no-match lines on an empty result`
- `EP5.2 coach search states shows the error line on failure`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/ep52SheetsCropperCoach.test.tsx b/src/test/ep52SheetsCropperCoach.test.tsx
index 7736f05c95..ef8553c201 100644
--- a/src/test/ep52SheetsCropperCoach.test.tsx
+++ b/src/test/ep52SheetsCropperCoach.test.tsx
@@ -7,11 +7,11 @@ import { readFileSync } from 'node:fs';
 vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
 const s = vi.hoisted(() => ({ search: Promise.resolve({ data: [] as unknown[], error: null as unknown }) }));
 vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
 vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: { id: 'conn' }, isLoading: false, isError: false }), useHandicapTrend: () => ({ data: { current: 12 }, isLoading: false, isError: false }) }));
 vi.mock('@/integrations/supabase/client', () => ({ supabase: {
-  rpc: async (name: string) => name === 'search_coaches' ? s.search : { data: null, error: null },
+  rpc: async (name: string, args?: { p_query?: string | null }) => name === 'coach_finder' ? args?.p_query ? s.search.then(r => ({ ...r, data: { following: [], results: r.data } })) : { data: { following: [{ kind: 'business', id: 'existing', name: 'Existing Coach', subtitle: 'Golf Academy', relation: 'none' }], results: [] }, error: null } : { data: null, error: null },
   from: () => { const q: Record<string, unknown> = {}; for (const m of ['select', 'ilike', 'eq', 'in', 'limit']) q[m] = () => q; q.then = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) => s.search.then(resolve, reject); return q; },
 } }));
 import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
 import { YourCoachRow } from '@/features/coach/CoachSheets';
 
@@ -61,22 +61,26 @@ describe('EP5.2 coach search states', () => {
   const open = async () => {
     const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
     render(<QueryClientProvider client={client}><MemoryRouter><YourCoachRow viewerId="me" /></MemoryRouter></QueryClientProvider>);
     await waitFor(() => expect(document.querySelector('[data-your-coach]')).not.toBeNull());
     fireEvent.click(document.querySelector('[data-your-coach]') as HTMLElement);
+    fireEvent.click(document.querySelector('[data-coach-find-action]') as HTMLElement);
+    await waitFor(() => expect(document.querySelector('[data-coach-picker-row=existing]')).not.toBeNull());
     const input = await waitFor(() => { const n = document.querySelector('[data-coach-search]'); if (!n) throw new Error('no field'); return n as HTMLInputElement; });
     fireEvent.change(input, { target: { value: 'zzz' } });
   };
-  it('shows a status while pending', async () => {
+  it('retains rows without an empty-result flash while pending', async () => {
     s.search = new Promise(() => {});
     await open();
-    await waitFor(() => expect(document.querySelector('[data-coach-search-loading][role="status"]')).not.toBeNull());
+    await new Promise(resolve => setTimeout(resolve, 300));
+    expect(document.querySelector('[data-coach-picker-row=existing]')).not.toBeNull();
+    expect(document.querySelector('[data-coach-search-empty]')).toBeNull();
   });
   it('shows the no-match lines on an empty result', async () => {
     s.search = Promise.resolve({ data: [], error: null });
     await open();
-    await waitFor(() => expect(document.querySelectorAll('[data-coach-search-empty] p')).toHaveLength(2));
+    await waitFor(() => expect(document.querySelectorAll('[data-coach-search-empty] b')).toHaveLength(1));
   });
   it('shows the error line on failure', async () => {
     s.search = Promise.resolve({ data: null as unknown as unknown[], error: { message: 'boom' } });
     await open();
     await waitFor(() => expect(document.querySelector('[data-coach-search-error]')).not.toBeNull());
```

## src/test/ep5Completion.test.tsx

Approved complete coach hook mock; assertions retained.

### Case names in verified output

- `EP5 completion eligibility live link completes handicap even with no index, without making coach applicable`
- `EP5 completion eligibility an unlinked manual index does not complete the live connection action`
- `EP5 completion eligibility editor suppresses its connection chip for a live link with no index or rounds`
- `EP5 completion eligibility avatar has its own missing rule`
- `EP5 completion eligibility cover has its own missing rule`
- `EP5 completion eligibility bio has its own missing rule`
- `EP5 completion eligibility homeClub has its own missing rule`
- `EP5 completion eligibility handicap has its own missing rule`
- `EP5 completion eligibility coach has its own missing rule`
- `EP5 completion eligibility topTen has its own missing rule`
- `EP5 completion eligibility pending home club is complete without a named club`
- `EP5 completion eligibility coach counts with zero handicap but not an absent handicap`
- `EP5 completion eligibility order and three-action cap`
- `EP5 completion eligibility bar exposes exact done and applicable totals`
- `EP5 completion eligibility complete hides the card and loading hides incomplete`
- `EP5 completion eligibility singular, plural and updates as completion changes`
- `EP5 completion eligibility hidden while homeLoading`
- `EP5 completion eligibility hidden while topLoading`
- `EP5 completion eligibility hidden while whsLoading`
- `EP5 completion eligibility hidden while loading`
- `EP5 completion eligibility failed coach read suppresses stale completion`
- `EP5 action reuse and arrival avatar chip opens the EP1 picker`
- `EP5 action reuse and arrival cover chip opens the EP1 picker`
- `EP5 action reuse and arrival bio chip opens the existing editor`
- `EP5 action reuse and arrival homeClub chip opens the existing editor`
- `EP5 action reuse and arrival handicap chip opens the existing editor`
- `EP5 action reuse and arrival topTen chip opens the existing editor`
- `EP5 action reuse and arrival coach chip opens the existing finder`
- `EP5 action reuse and arrival nudge_club opens on arrival`
- `EP5 action reuse and arrival nudge_username opens on arrival`
- `EP5 action reuse and arrival unknown src opens no sheet`
- `EP5 action reuse and arrival settings intent opens Settings`
- `EP5 action reuse and arrival canonical route renders new page`
- `EP5 action reuse and arrival v2 alias preserves query and hash`
- `EP5 action reuse and arrival CreateProfileRedirect preserves query and renders new editor`
- `EP5 action reuse and arrival Back preserves legacy history behavior`
- `EP5 action reuse and arrival profile Edit shared entrypoint lands on new editor`
- `EP5 switch-over wiring nav hidden on all editor tabs with no obsolete special case`
- `EP5 switch-over wiring Settings menu, PostingAsMenu, rounds, nudges and leftOverride retain canonical destinations`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/ep5Completion.test.tsx b/src/test/ep5Completion.test.tsx
index d0929c8d70..b8ee1fcccf 100644
--- a/src/test/ep5Completion.test.tsx
+++ b/src/test/ep5Completion.test.tsx
@@ -11,11 +11,11 @@ vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: h.p
 vi.mock('@/hooks/useProfileSave', () => ({ useProfileSave: () => ({ save: vi.fn(async () => true) }) }));
 vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: h.connection, isLoading: h.whsLoading }) }));
 vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => ({ linked: !!h.connection, connected: !!h.connection, settled: true, connection: h.connection, trend: undefined, anyError: false, pro: false, proKind: null, proTour: null, proClub: null }) }));
 vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => ({ state: h.pending ? 'pending' : 'none', pendingName: h.pending ? 'Pending' : null, isLoading: h.homeLoading }) }));
 vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: h.top, isLoading: h.topLoading }) }));
-vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: h.coachSuccess, isError: h.coachError }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
+vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: h.coachSuccess, isError: h.coachError }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useCoachFinder: () => ({ data: { following: [], results: [] }, searchQuery: '', isSuccess: true, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn() }));
 vi.mock('@/components/settings/SettingsTabContent', () => ({ SettingsTabContent: () => <div data-testid="settings-tab-content" /> }));
 vi.mock('@/components/profile/courses/AddCourseModal', () => ({ AddCourseModal: () => <div data-testid="top-editor" /> }));
 import EditProfile from '@/pages/EditProfile';
 import { CompletionCard } from '@/features/edit-profile/EditProfileCompletion';
 import { completionItems, type CompletionInputs } from '@/features/edit-profile/completionRules';
@@ -46,11 +46,11 @@ describe('EP5 completion eligibility', () => {
  it('failed coach read suppresses stale completion', () => { h.coachError = true; h.coach = { name: 'stale' }; mount(); expect(screen.queryByTestId('ep-completion')).toBeNull(); });
 });
 describe('EP5 action reuse and arrival', () => {
  it.each(['avatar', 'cover'] as const)('%s chip opens the EP1 picker', key => { h.profile[key === 'avatar' ? 'profile_photo_url' : 'header_photo_url'] = null; mount(); const input = screen.getByTestId(`ep-${key}-picker`); const spy = vi.spyOn(input, 'click'); fireEvent.click(within(screen.getByTestId('ep-completion')).getByRole('button', { name: key === 'avatar' ? 'Add a photo' : 'Add a cover' })); expect(spy).toHaveBeenCalledTimes(1); });
  it.each([['bio', 'Add a bio', 'ep-sheet-bio'], ['homeClub', 'Add your home club', 'ep-sheet-homeClub'], ['handicap', 'Connect your handicap', 'ep-sheet-handicap'], ['topTen', 'Add your Top 10', 'top-editor']] as const)('%s chip opens the existing editor', (key, label, target) => { if (key === 'bio') h.profile.bio = ''; if (key === 'homeClub') h.profile.home_club = ''; if (key === 'handicap') h.profile.manual_handicap_index = null; mount(); fireEvent.click(within(screen.getByTestId('ep-completion')).getByRole('button', { name: label })); if (key === 'homeClub') expect(h.picker).toHaveBeenCalledWith(expect.objectContaining({ keyboardSearch: true })); else expect(screen.getByTestId(target)).toBeInTheDocument(); });
- it('coach chip opens the existing finder', () => { mount(); fireEvent.click(within(screen.getByTestId('ep-completion')).getByRole('button', { name: 'Name your coach' })); expect(document.querySelector('[data-coach-find]')).not.toBeNull(); });
+ it('coach chip opens the existing finder', () => { mount(); fireEvent.click(within(screen.getByTestId('ep-completion')).getByRole('button', { name: 'Name your coach' })); fireEvent.click(document.querySelector('[data-coach-find-action]') as HTMLElement); expect(document.querySelector('[data-coach-find]')).not.toBeNull(); });
  it.each([['nudge_club', 'ep-sheet-homeClub'], ['nudge_username', 'ep-sheet-username']] as const)('%s opens on arrival', (src, target) => { mount(`/edit-profile?src=${src}`); if (src === 'nudge_club') expect(h.picker).toHaveBeenCalledWith(expect.objectContaining({ keyboardSearch: true })); else expect(screen.getByTestId(target)).toBeInTheDocument(); });
  it('unknown src opens no sheet', () => { mount('/edit-profile?src=other'); expect(screen.queryByRole('dialog')).toBeNull(); });
  it('settings intent opens Settings', () => { mount('/edit-profile?tab=settings'); expect(screen.getByTestId('settings-tab-content')).toBeInTheDocument(); expect(screen.queryByTestId('ep-card')).toBeNull(); });
  it('canonical route renders new page', () => { mount(); expect(screen.getByTestId('ep-page')).toBeInTheDocument(); });
  it('v2 alias preserves query and hash', () => { mount('/edit-profile-v2?tab=settings&src=test#keep'); expect(screen.getByTestId('location').textContent).toBe('/edit-profile?tab=settings&src=test#keep'); expect(screen.getByTestId('settings-tab-content')).toBeInTheDocument(); });
```

## src/test/postFlowPlayedWithRounds.test.tsx

Approved white-on thumb/background and translation expression expectations; all other switch protections retained.

### Case names in verified output

- `post flow: switch, Played with, Choose a round (a) switch is a plain role=switch with a left-aligned knob, translating 18px (3px inside) when on`
- `post flow: switch, Played with, Choose a round (b) a result tapped after the input blurs still adds the person as a chip`
- `post flow: switch, Played with, Choose a round (c) focusing the input reports active, so the composer hides the ShareFooter`
- `post flow: switch, Played with, Choose a round (d) two member mentions offer two dashed adds; adding moves one to chips; businesses offer none`
- `post flow: switch, Played with, Choose a round (e) an added person shows Added and no Add; a mentioned person carries IN CAPTION`
- `post flow: switch, Played with, Choose a round (f) round sheet groups THIS WEEK / EARLIER, ticks attached, reds under par, tap picks and closes`
- `post flow: switch, Played with, Choose a round (g) 320 structure: rows and chips can shrink without overflow`

### Exact correction and assertion quotes

```diff
diff --git a/src/test/postFlowPlayedWithRounds.test.tsx b/src/test/postFlowPlayedWithRounds.test.tsx
index 55ba6f4562..91dbb3ceaa 100644
--- a/src/test/postFlowPlayedWithRounds.test.tsx
+++ b/src/test/postFlowPlayedWithRounds.test.tsx
@@ -28,14 +28,14 @@ describe('post flow: switch, Played with, Choose a round', () => {
     const sw = screen.getByRole('switch', { name: 'Attach your round' });
     expect(sw.tagName).toBe('BUTTON');
     expect(sw.className).toBe('composer-golf-switch');
     const track = css.match(/\.composer-golf \.composer-golf-switch\{([^}]*)\}/)![1];
     expect(track).toContain('justify-content:flex-start');
-    expect(track).toContain('width:46px'); expect(track).toContain('padding:3px');
-    expect(css).toMatch(/\.composer-golf-switch\[aria-checked=true\] i\{transform:translateX\(18px\)\}/);
-    // 46 - 3 padding - 22 knob - 18 translate = 3px inside the right edge.
-    expect(46 - 3 - 22 - 18).toBe(3);
+    expect(track).toContain('width:44px'); expect(track).toContain('height:26px'); expect(track).toContain('padding:3px');
+    expect(css).toMatch(/\.composer-golf-switch\[aria-checked=true\] i\{transform:translateX\(18px\);background:var\(--switch-thumb-on\)\}/);
+    // 44 - 3 padding - 20 knob - 18 translate = 3px inside the right edge.
+    expect(44 - 3 - 20 - 18).toBe(3);
   });
   it('(b) a result tapped after the input blurs still adds the person as a chip', async () => {
     render(<Harness results={[groves]} />);
     const input = screen.getByRole('textbox', { name: 'Who did you play with?' });
     fireEvent.focus(input); fireEvent.change(input, { target: { value: 'Mi' } });
```

