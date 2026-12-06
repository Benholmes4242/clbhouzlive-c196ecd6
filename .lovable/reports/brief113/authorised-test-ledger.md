# Brief 113 — authorised existing-test changes

Baseline `9597689bd4`. No existing case deleted; one case renamed/reworked; all three file counts unchanged (coach108 67, cb116NameCoach 44, brief60CoachPros 8).

- coach108: three naming/adding cases gain only the final period-send click. The signed-out case formerly named `signed-out has no section or reads` is now `signed-out sees results but no personal reads`: old assertions `expect(document.querySelector('[data-coaching]')).toBeNull(); expect(s.calls).toHaveLength(0);` are replaced by results rendering, the permitted results RPC, no personal RPCs, and no invitation/waiting/request cards, as explicitly approved for Brief 113 4a.
- cb116NameCoach: six naming cases gain the final period-send click (including all three refusal parameter values); existing refusal, close, toast and invalidation assertions are retained.
- brief60CoachPros: two naming-only cases and the switching-invalidation case gain the final period-send click; the two only cases additionally assert the current-month p_start and absence of p_end, preserving target-id exclusion; switching invalidation remains unchanged.
- Later exact-argument approval: coach108's `name sheet has no share and pending result does not claim confirmation` and `add uses the existing member search and keeps the sheet open`, and cb116NameCoach's `names with chosen switches and invalidates all dependent reads` gain only `p_start: latestMonth()` in the expected objects. The shared app helper formats the current month in Europe/London; no p_end or fixed calendar literal is added.
- Imports/helper needed by those authorised expectations are included in the quoted diff. No test change was made for the scroll guard; cb112 stays 38 cases.

The complete before/after diff below quotes every changed old assertion and the unchanged assertions around click-only changes. Each `-` line is original evidence, not a proposed additional edit.

```diff
diff --git a/src/test/brief60CoachPros.test.tsx b/src/test/brief60CoachPros.test.tsx
index a7f1e62974..cc8355bfc4 100644
--- a/src/test/brief60CoachPros.test.tsx
+++ b/src/test/brief60CoachPros.test.tsx
@@ -56,20 +56,21 @@ describe('Brief 60 search', () => {
   });
 });
 
+const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; };
 describe('Brief 60 naming', () => {
   it('a pro is named with p_coach_user_id only', async () => {
     mount(<CoachNameSheet business={{ kind: 'pro', id: 'pro-1', name: 'Thomas' }} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
-    fireEvent.click(el('[data-coach-name-action]'));
+    fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
     await waitFor(() => expect(s.calls.find(c => c[0] === 'name_coach')).toBeTruthy());
     const args = s.calls.find(c => c[0] === 'name_coach')![1] as Record<string, unknown>;
-    expect(args.p_coach_user_id).toBe('pro-1'); expect('p_business_id' in args).toBe(false);
+    expect(args.p_coach_user_id).toBe('pro-1'); expect(args.p_start).toBe(thisMonth()); expect('p_end' in args).toBe(false); expect('p_business_id' in args).toBe(false);
   });
   it('a business is named with p_business_id only', async () => {
     mount(<CoachNameSheet business={{ id: 'biz-1', name: 'CoachTalk' }} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
-    fireEvent.click(el('[data-coach-name-action]'));
+    fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
     await waitFor(() => expect(s.calls.find(c => c[0] === 'name_coach')).toBeTruthy());
     const args = s.calls.find(c => c[0] === 'name_coach')![1] as Record<string, unknown>;
-    expect(args.p_business_id).toBe('biz-1'); expect('p_coach_user_id' in args).toBe(false);
+    expect(args.p_business_id).toBe('biz-1'); expect(args.p_start).toBe(thisMonth()); expect('p_end' in args).toBe(false); expect('p_coach_user_id' in args).toBe(false);
   });
   it('switching between a pro and a business invalidates both coach ids', async () => {
     const spy = vi.spyOn(client, 'invalidateQueries');
@@ -80,7 +81,7 @@ describe('Brief 60 naming', () => {
     for (const queryKey of seededKeys) client.setQueryData(queryKey, { seeded: true });
     mount(<CoachNameSheet business={{ id: 'biz-1', name: 'CoachTalk' }} current={proCoach} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />);
     expect(el('[data-coach-switch-line]')).toBeInTheDocument();
-    fireEvent.click(el('[data-coach-name-action]'));
+    fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]'));
     await waitFor(() => {
       for (const name of ['get_coach_results', 'get_coach_golfers']) expect(spy).toHaveBeenCalledWith({ queryKey: [name] });
       for (const queryKey of seededKeys) expect(client.getQueryState(queryKey)?.isInvalidated).toBe(true);
diff --git a/src/test/cb116NameCoach.test.tsx b/src/test/cb116NameCoach.test.tsx
index a4eb6660c4..d26c6c2340 100644
--- a/src/test/cb116NameCoach.test.tsx
+++ b/src/test/cb116NameCoach.test.tsx
@@ -16,6 +16,7 @@ import { BusinessCoachInvite, BusinessCoachResults, CoachProfileLine, coachStrip
 import { CoachNameSheet, CoachNamingFlow, YourCoachRow } from '@/features/coach/CoachSheets';
 import { coachSentences } from '@/features/coach/copy';
 import { coachKeys, isCoachCategory, formatCoachChange, type MyCoach } from '@/features/coach/contracts';
+import { latestMonth } from '@/features/coach/coachPeriodRules';
 const business = { id: 'academy', name: 'Kestrel', category: 'Golf Academy', slug: 'kestrel' };
 const coach: MyCoach = { business_id: 'academy', link_id: 'link', name: 'Kestrel', logo_url: null, slug: 'kestrel', started_at: '2026-03-10T12:00:00Z', start_index: 12, current_index: 9.6, measured: true, change: -2.4, show_on_profile: true, share_name: false };
 const results = { n: 12, coached: 12, avg_change: -2.4, down: 8, level: 3, up: 1, months: [{ m: 0, n: 12, avg: 12 }, { m: 3, n: 10, avg: 10 }, { m: 6, n: 7, avg: 9 }] };
@@ -37,7 +38,7 @@ describe('CB116 coach naming', () => {
    mount(<CoachNamingFlow business={business} current={null} viewerId="me" onClose={close} />);
    const invalidation = vi.spyOn(client, 'invalidateQueries');
    await waitFor(() => el('[data-coach-name-action]'));
-   click('[data-coach-name-action]');
+   click('[data-coach-name-action]'); click('[data-coach-period-send]');
    await waitFor(() => el('[data-coach-connect]'));
    expect(close).not.toHaveBeenCalled();
    expect(document.querySelector('[data-coach-name]')).toBeNull();
@@ -61,10 +62,10 @@ describe('CB116 coach naming', () => {
  it('hides invitation for this coach', async () => { state.mine = coach; invite(); await ready(); expect(document.querySelector('[data-coach-invite]')).toBeNull(); });
  it('offers a different coach with switching line', async () => { state.mine = { ...coach, business_id: 'old' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-switch-line]')); expect(state.calls.filter(c => c[0] === 'name_coach')).toHaveLength(0); });
  it('defaults to show true without share; four steps and no write before submit', async () => { mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={() => {}} onNoHandicap={() => {}} />); expect(document.querySelectorAll('[data-coach-step]')).toHaveLength(4); expect(el('[data-coach-option=show]')).toHaveAttribute('aria-checked','true'); expect(document.querySelector('[data-coach-option=share]')).toBeNull(); expect(state.calls).toHaveLength(0); });
- it('names with chosen switches and invalidates all dependent reads', async () => { const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); const invalidate = vi.spyOn(client, 'invalidateQueries'); click('[data-coach-option=show]'); click('[data-coach-name-action]'); await waitFor(() => expect(close).toHaveBeenCalled()); expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false }]); await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['get_coach_results'] })); expect(success).toHaveBeenCalledTimes(1); expect(invalidate).toHaveBeenCalledWith({ queryKey: coachKeys.mine('me') }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['get_member_coach','me'] }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['business-you-followed','me'] }); });
+ it('names with chosen switches and invalidates all dependent reads', async () => { const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); const invalidate = vi.spyOn(client, 'invalidateQueries'); click('[data-coach-option=show]'); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => expect(close).toHaveBeenCalled()); expect(state.calls).toContainEqual(['name_coach', { p_business_id:'academy', p_show_on_profile:false, p_start: latestMonth() }]); await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ['get_coach_results'] })); expect(success).toHaveBeenCalledTimes(1); expect(invalidate).toHaveBeenCalledWith({ queryKey: coachKeys.mine('me') }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['get_member_coach','me'] }); expect(invalidate).toHaveBeenCalledWith({ queryKey:['business-you-followed','me'] }); });
  it('no handicap opens connect before naming', async () => { state.current = null; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-how]'); await waitFor(() => el('[data-coach-connect]')); click('[data-coach-connect-action]'); expect(el('[data-location]')).toHaveTextContent('/manage/handicap'); expect(state.calls.some(c => c[0] === 'name_coach')).toBe(false); });
- it('server no_handicap opens connect and no success toast', async () => { state.errors.name_coach = { message:'no_handicap' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]'); await waitFor(() => el('[data-coach-connect]')); expect(success).not.toHaveBeenCalled(); });
- it.each(['own_business','not_a_coach','not_signed_in'])('naming refusal %s keeps sheet and reports error', async message => { state.errors.name_coach = { message }; const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); click('[data-coach-name-action]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(close).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
+ it('server no_handicap opens connect and no success toast', async () => { state.errors.name_coach = { message:'no_handicap' }; invite(); await waitFor(() => el('[data-coach-invite]')); click('[data-coach-invite-action]'); await waitFor(() => el('[data-coach-name-action]')); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => el('[data-coach-connect]')); expect(success).not.toHaveBeenCalled(); });
+ it.each(['own_business','not_a_coach','not_signed_in'])('naming refusal %s keeps sheet and reports error', async message => { state.errors.name_coach = { message }; const close = vi.fn(); mount(<CoachNameSheet business={business} current={null} viewerId="me" open onClose={close} onNoHandicap={() => {}} />); click('[data-coach-name-action]'); click('[data-coach-period-send]'); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(close).not.toHaveBeenCalled(); expect(success).not.toHaveBeenCalled(); });
  it('profile coach row navigates to business', async () => { state.member = coach; mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />); await waitFor(() => el('[data-coach-profile]')); click('[data-coach-profile]'); expect(el('[data-location]')).toHaveTextContent('/business/kestrel'); expect(state.calls).toContainEqual(['get_member_coach',{ p_user_id:'golfer' }]); });
  it.each(['null','error'])('profile row absent on %s', async mode => { state.member = mode === 'error' ? coach : null; if (mode === 'error') state.errors.get_member_coach = { message:'denied' }; mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />); await ready(); expect(document.querySelector('[data-coach-profile]')).toBeNull(); });
  it('edit not-set opens find and exact category-filtered search opens name sheet', async () => { state.search=[business]; mount(<YourCoachRow viewerId="me" />); await waitFor(() => el('[data-your-coach]')); click('[data-your-coach]'); fireEvent.change(el('[data-coach-search]'),{ target:{ value:'Kes' } }); await waitFor(() => el('[data-coach-search-result=academy]')); expect(state.calls).toContainEqual(['search_coaches', { p_query: 'Kes' }]); click('[data-coach-search-result=academy]'); await waitFor(() => el('[data-coach-name]')); });
diff --git a/src/test/coach108.test.tsx b/src/test/coach108.test.tsx
index d9b767deb7..49805449bc 100644
--- a/src/test/coach108.test.tsx
+++ b/src/test/coach108.test.tsx
@@ -49,6 +49,7 @@ import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';
 import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
 import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';
 import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
+import { latestMonth } from '@/features/coach/coachPeriodRules';
 const i18n = createInstance(); let client: QueryClient;
 beforeAll(async () => { await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { common } }, defaultNS: 'common', interpolation: { escapeValue: false } }); });
 beforeEach(() => { s.data = { get_my_coach: null, get_my_coach_requests: { pending: null, invites: [] }, get_coach_results: results, get_coach_golfers: golfers, cancel_coach_request: { status: 'cancelled' } }; s.calls = []; s.errors = {}; s.search = []; success.mockClear(); errorToast.mockClear(); client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); });
@@ -95,7 +96,7 @@ describe('Brief 108 profile surfaces', () => {
   it('measured visitor shows results and naming action', async () => { section(); await ready(); expect(el('[data-coaching] h2').textContent).toBe("Thomas's golfers are down 1.8 on average"); expect(el('[data-coach-average]').textContent).toBe('−1.8'); expect(document.querySelector('[data-coach-invite-action]')).not.toBeNull(); });
   it('unmeasured visitor shows count but no result card', async () => { s.data.get_coach_results = { ...results, n: 0, avg_change: null }; section(); await ready(); expect(el('[data-coaching] h2').textContent).toBe('14 golfers have Thomas as their coach'); expect(document.querySelector('[data-coach-results]')).toBeNull(); });
   it.each(['zero', 'error'])('visitor %s results offer naming without invented figures', async mode => { s.data.get_coach_results = { ...results, coached: 0, n: 0 }; if (mode === 'error') s.errors.get_coach_results = { message: 'denied' }; section(); await ready(); expect(el('[data-coaching] h2').textContent).toBe('Coached by Thomas?'); expect(document.querySelector('[data-coach-average]')).toBeNull(); });
-  it('signed-out has no section or reads', () => { mount(<CoachingSection target={{ coachUserId: 'thomas' }} name="Thomas" isSelf={false} />); expect(document.querySelector('[data-coaching]')).toBeNull(); expect(s.calls).toHaveLength(0); });
+  it('signed-out sees results but no personal reads', async () => { mount(<CoachingSection target={{ coachUserId: 'thomas' }} name="Thomas" isSelf={false} />); await waitFor(() => el('[data-coach-results]')); expect(s.calls).toContainEqual(['get_coach_results', { p_coach_user_id: 'thomas' }]); for (const name of ['get_my_coach', 'get_my_coach_requests', 'get_coach_golfers']) expect(s.calls.some(c => c[0] === name)).toBe(false); for (const sel of ['[data-coach-invite]', '[data-coach-sent-invite]', '[data-coach-waiting]', '[data-coach-request]']) expect(document.querySelector(sel)).toBeNull(); });
   it('only owner reads the golfer names', async () => { section(); await ready(); expect(s.calls.some(c => c[0] === 'get_coach_golfers')).toBe(false); });
   it('owner request leaves after success and stays after a refusal', async () => { s.data.get_coach_golfers = { ...golfers, requests: [{ link_id: 'l1', user_id: 'billy', display_name: 'Billy Jones', profile_photo_url: null, requested_at: '2026-12-03' }] }; section(true); await ready(); s.errors.respond_coach_link = { message: 'not_yours' }; fireEvent.click(el('[data-coach-confirm]')); await waitFor(() => expect(errorToast).toHaveBeenCalled()); expect(document.querySelector('[data-coach-waiting]')).not.toBeNull(); delete s.errors.respond_coach_link; fireEvent.click(el('[data-coach-confirm]')); await waitFor(() => expect(document.querySelector('[data-coach-waiting]')).toBeNull()); });
   it('owner list limits to four and exposes all plus sent invitations', async () => { s.data.get_coach_golfers = { active: 5, requests: [], invites: [{ link_id: 'i1', user_id: 'billy', display_name: 'Billy Jones', profile_photo_url: null, requested_at: '2026-12-03' }], named: Array.from({ length: 5 }, (_, i) => ({ user_id: `g${i}`, display_name: `Golfer ${i}`, profile_photo_url: null, started_at: `2026-11-0${i + 1}`, change: i === 4 ? null : i === 3 ? 0 : i === 2 ? .3 : -.6 })) }; section(true); await ready(); expect(document.querySelectorAll('[data-coach-golfer]')).toHaveLength(4); expect(el('[data-coach-see-all]').textContent).toBe('See all 5 ›'); expect(document.querySelector('.coach108-only')).not.toBeNull(); expect(document.querySelector('[data-coach-visitor-foot]')).toBeNull(); fireEvent.click(el('[data-coach-sent-invite=i1]')); fireEvent.click(el('[data-coach-withdraw]')); await waitFor(() => expect(s.calls).toContainEqual(['cancel_coach_request', { p_link_id: 'i1' }])); });
@@ -107,9 +108,9 @@ describe('Brief 108 profile surfaces', () => {
 describe('Brief 108 card and sheet contracts', () => {
   it('split uses concrete proportions and omits zero segments', () => { mount(<CoachResultsCard results={{ ...results, n: 4, down: 3, level: 1, up: 0 }} name="Thomas" />); expect(el('[data-coach-split=down]').style.width).toBe('75%'); expect(el('[data-coach-split=level]').style.width).toBe('25%'); expect(document.querySelector('[data-coach-split=up]')).toBeNull(); });
   it.each([0, 1, 2])('chart has minimum two points: %s', count => { mount(<CoachResultsChart months={(results.months ?? []).slice(0, count)} />); expect(!!document.querySelector('[data-coach-chart]')).toBe(count >= 2); if (count === 2) { expect(document.querySelectorAll('[data-coach-line]')).toHaveLength(1); expect(document.querySelectorAll('circle')).toHaveLength(2); expect(el('[data-coach-chart-label=last]').getAttribute('x')).toBe('252'); } });
-  it('name sheet has no share and pending result does not claim confirmation', async () => { mount(<CoachNameSheet business={{ kind: 'pro', id: 'thomas', name: 'Thomas' }} current={null} viewerId="viewer" open onClose={() => {}} onNoHandicap={() => {}} />); expect(document.querySelector('[data-coach-option=share]')).toBeNull(); fireEvent.click(el('[data-coach-name-action]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Thomas will be asked to confirm. Your progress counts from today once they do.')); expect(s.calls).toContainEqual(['name_coach', { p_coach_user_id: 'thomas', p_show_on_profile: true }]); });
+  it('name sheet has no share and pending result does not claim confirmation', async () => { mount(<CoachNameSheet business={{ kind: 'pro', id: 'thomas', name: 'Thomas' }} current={null} viewerId="viewer" open onClose={() => {}} onNoHandicap={() => {}} />); expect(document.querySelector('[data-coach-option=share]')).toBeNull(); fireEvent.click(el('[data-coach-name-action]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Thomas will be asked to confirm. Your progress counts from today once they do.')); expect(s.calls).toContainEqual(['name_coach', { p_coach_user_id: 'thomas', p_show_on_profile: true, p_start: latestMonth() }]); });
   it('edit row exposes pending cancellation and invitation confirmation', async () => { s.data.get_my_coach_requests = { pending: request, invites: [{ ...request, link_id: 'i1' }] }; mount(<YourCoachRow viewerId="viewer" />); await ready(); expect(document.querySelector('[data-coach-pending]')).not.toBeNull(); expect(document.querySelector('[data-coach-invitation]')).not.toBeNull(); });
-  it('add uses the existing member search and keeps the sheet open', async () => { s.search = [{ id: 'billy', display_name: 'Billy Jones', username: 'billy', profile_photo_url: null, home_club: 'Ashford' }]; s.data.coach_add_golfer = { status: 'pending', link_id: 'l2' }; mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="viewer" golfers={golfers} onClose={() => {}} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-add-result=billy]')); fireEvent.click(el('[data-coach-add-result=billy]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Billy will be asked to confirm.')); expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy' }]); expect(document.querySelector('[data-coach-add-golfer]')).not.toBeNull(); });
+  it('add uses the existing member search and keeps the sheet open', async () => { s.search = [{ id: 'billy', display_name: 'Billy Jones', username: 'billy', profile_photo_url: null, home_club: 'Ashford' }]; s.data.coach_add_golfer = { status: 'pending', link_id: 'l2' }; mount(<AddGolferSheet target={{ coachUserId: 'thomas' }} viewerId="viewer" golfers={golfers} onClose={() => {}} />); fireEvent.change(el('input'), { target: { value: 'Billy' } }); await waitFor(() => el('[data-coach-add-result=billy]')); fireEvent.click(el('[data-coach-add-result=billy]')); fireEvent.click(el('[data-coach-period-send]')); await waitFor(() => expect(success).toHaveBeenCalledWith('Billy will be asked to confirm.')); expect(s.calls).toContainEqual(['coach_add_golfer', { p_golfer_id: 'billy', p_start: latestMonth() }]); expect(document.querySelector('[data-coach-add-golfer]')).not.toBeNull(); });
   it.each([true, false])('Activity answers %s and settles after success', async accept => { mount(<CoachActivityResponse status="pending" linkId="l1" viewerId="viewer" />); fireEvent.click(el(accept ? '[data-coach-confirm]' : '[data-coach-decline]')); await waitFor(() => expect(el('[data-coach-answer]').textContent).toBe(accept ? 'You confirmed.' : 'You declined.')); expect(s.calls).toContainEqual(['respond_coach_link', { p_link_id: 'l1', p_accept: accept }]); });
   it.each(['confirmed', 'declined'])('Activity already %s has no buttons', status => { mount(<CoachActivityResponse status={status} linkId="l1" viewerId="viewer" />); expect(document.querySelector('[data-coach-confirm]')).toBeNull(); expect(el('[data-coach-answer]').textContent).toBe(status === 'confirmed' ? 'You confirmed.' : 'You declined.'); });
   it.each([{ target: { coachUserId: 'thomas' }, kind: 'pro', args: { p_coach_user_id: 'thomas' }, id: 'thomas' }, { target: { businessId: 'academy' }, kind: 'business', args: { p_business_id: 'academy' }, id: 'academy' }])('targeted hooks $kind', async ({ target, kind, args, id }) => { function Reader() { useCoachResults(target, 'viewer'); useCoachGolfers(target, 'viewer'); return null; } mount(<Reader />); await ready(); expect(s.calls).toContainEqual(['get_coach_results', args]); expect(s.calls).toContainEqual(['get_coach_golfers', args]); expect(coachKeys.results(target, 'viewer')).toEqual(['get_coach_results', kind, id, 'viewer']); expect(coachKeys.golfers(target, 'viewer')).toEqual(['get_coach_golfers', kind, id, 'viewer']); });
```
