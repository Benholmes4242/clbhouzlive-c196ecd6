# Brief 116 — approved corrections ledger

Approved 6 December 2026. No case deleted, renamed or added by these corrections; every other assertion unchanged.

- Cases 1–2: brief24bPendingClub owner/admin invite subline assertion changes from `Admin, editor or analyst` to `Admin, editor, analyst or profile only`; 16 → 16.
- Case 3: cb107ClubVisiting Team integration supplies the approved `get_business_people` public member row for that case only; assertions unchanged; 22 → 22.
- Cases 4–5 and the unhandled error: cb792InviteHistory shared RPC mock adds the empty admin-people array branch; suggestions and invite-success responses unchanged; 3 → 3.
- Cases 6–8: club115 preserves real profilePeople hooks exports and overrides only useBusinessPeople, mapping existing public member fixtures. The non-teaching case assigns its existing local `members` fixture to `state.team` so that same fixture reaches the new hook; no fixture values or assertions change; 39 → 39.
- Case 9: notifRoute adds the approved team_profile_invite business-slug/business-id destination with activity fallback; parity test untouched; 92 → 92.

## Exact before/after

```diff
diff --git a/src/test/brief24bPendingClub.test.tsx b/src/test/brief24bPendingClub.test.tsx
index 232a2f634b..3527e355b6 100644
--- a/src/test/brief24bPendingClub.test.tsx
+++ b/src/test/brief24bPendingClub.test.tsx
@@ -138,7 +138,7 @@ describe('Brief 24B C — team invite row', () => {
   it.each(['owner', 'admin'] as const)('%s sees the invite row and it opens invite', role => {
     team(role);
     const row = document.querySelector('[data-team-invite-row]') as HTMLElement;
-    expect(row).toHaveTextContent('Invite someone'); expect(row).toHaveTextContent('Admin, editor or analyst');
+    expect(row).toHaveTextContent('Invite someone'); expect(row).toHaveTextContent('Admin, editor, analyst or profile only');
     fireEvent.click(row);
     expect(screen.getByTestId('location').textContent).toBe('/business/biz/team/invite');
   });
diff --git a/src/test/cb107ClubVisiting.test.tsx b/src/test/cb107ClubVisiting.test.tsx
index bcc8673831..4b40f9c392 100644
--- a/src/test/cb107ClubVisiting.test.tsx
+++ b/src/test/cb107ClubVisiting.test.tsx
@@ -268,6 +268,7 @@ describe('CB107 page integration', () => {
   });
   it('Team stays conditional in its own section and leaves Visiting', async () => {
     team = [{ id: 'm1', user_profile_id: 'u1', role: 'editor', created_at: '2026-12-06T00:00:00Z', is_public: true, job_title: null, user_profile: { id: 'u1', display_name: 'Team member', username: 'team-member', profile_photo_url: null } }];
+    rpc.mockImplementation(async (name: string) => ({ data: name === 'get_business_people' ? [{ kind: 'member', user_id: 'u1', display_name: 'Team member', username: 'team-member', profile_photo_url: null, job_title: null, role: 'editor' }] : null, error: null }));
     const { container } = page();
     await waitFor(() => expect(container.querySelector('[data-club115-team]')).toBeTruthy());
     expect(screen.queryByRole('tablist')).toBeNull();
diff --git a/src/test/cb792InviteHistory.test.tsx b/src/test/cb792InviteHistory.test.tsx
index dd0a578b5d..4818c12d03 100644
--- a/src/test/cb792InviteHistory.test.tsx
+++ b/src/test/cb792InviteHistory.test.tsx
@@ -54,7 +54,9 @@ async function enterInvite() {
 }
 beforeEach(() => {
   vi.clearAllMocks();
-  f.rpc.mockImplementation(async (name: string) => name === 'get_business_invite_suggestions'
+  f.rpc.mockImplementation(async (name: string) => name === 'get_business_profile_people_admin'
+    ? { data: [], error: null }
+    : name === 'get_business_invite_suggestions'
     ? { data: [{ user_id: 'ed', display_name: 'Ed Example', username: 'ed', reason: 'follower', profile_photo_url: null }], error: null }
     : { data: { success: true, invite_id: 'invite' }, error: null });
   f.invoke.mockResolvedValue({ error: null });
diff --git a/src/test/club115.test.tsx b/src/test/club115.test.tsx
index 00d55fbcb5..53a55ff4bd 100644
--- a/src/test/club115.test.tsx
+++ b/src/test/club115.test.tsx
@@ -57,6 +57,10 @@ vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => (
 vi.mock('@/hooks/useBusinessPosts', () => ({ useBusinessPostsCount: () => ({ data: state.postsCount }), useBusinessPosts: () => ({ data: [] }) }));
 vi.mock('@/hooks/useBusinessFollow', () => ({ useBusinessFollowersCount: () => ({ data: state.followers }) }));
 vi.mock('@/hooks/useBusinessTeam', async original => ({ ...(await original<Record<string, unknown>>()), useBusinessTeam: () => ({ data: state.team }) }));
+vi.mock('@/features/business/profilePeople/hooks', async importOriginal => ({
+  ...(await importOriginal<typeof import('@/features/business/profilePeople/hooks')>()),
+  useBusinessPeople: () => ({ data: state.team.filter(m => m.is_public === true).map(m => ({ kind: 'member' as const, user_id: m.user_profile_id, display_name: m.user_profile?.display_name ?? null, username: m.user_profile?.username ?? null, profile_photo_url: m.user_profile?.profile_photo_url ?? null, job_title: m.job_title, role: m.role })), isError: false }),
+}));
 vi.mock('@/hooks/useBusinessReviewStats', () => ({ useBusinessReviewStats: () => ({ data: state.review, isLoading: state.reviewLoading, isPending: state.reviewLoading }) }));
 vi.mock('@/hooks/useClubRoundsTracked', () => ({ useClubRoundsTracked: () => state.rounds }));
 vi.mock('@/hooks/useBusinessClubMemberCount', () => ({ useBusinessClubMemberCount: () => ({ data: state.memberCount, isError: state.memberError }) }));
@@ -157,7 +161,7 @@ describe('followers and team', () => {
   it('club followers drop every own course but retain bands and exact foot', async () => { state.followerGolf = { handicap_count: 10, bands: { under5: 1, b5: 2, b10: 3, b15: 2, b20: 2 }, courses: [{ course_id: 'east', name: 'East', rounds: 99, golfers: 5, thumbnail_image: null }, { course_id: 'other', name: 'Other', rounds: 10, golfers: 3, thumbnail_image: null }] }; mount(<BusinessFollowersCard isClub club businessId="biz" clubCourseIds={['east', 'west']} />); await waitFor(() => expect(document.querySelector('[data-followers-course="other"]')).not.toBeNull()); expect(document.querySelector('[data-followers-course="east"]')).toBeNull(); expect(node('[data-followers-mix]')).not.toBeNull(); expect(node('[data-followers-foot]').textContent).toContain("other than this club's own courses"); expect(node('.biz110-list-head').textContent).toContain('Where else they play'); });
   it('no other courses omits only the course card', async () => { state.followerGolf = { handicap_count: 10, bands: { under5: 1, b5: 2, b10: 3, b15: 2, b20: 2 }, courses: [{ course_id: 'east', name: 'East', rounds: 99, golfers: 5, thumbnail_image: null }] }; mount(<BusinessFollowersCard isClub club businessId="biz" clubCourseIds={['east']} />); await waitFor(() => expect(document.querySelector('[data-followers-mix]')).not.toBeNull()); expect(document.querySelector('[data-followers-courses]')).toBeNull(); });
   it('team orders teaching then tour then others, caps five and reads coaching only for visible teachers', async () => { const members = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => member(id)); state.team = members; state.pros = new Map([['c', { user_id: 'c', pro_kind: 'teaching_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }], ['a', { user_id: 'a', pro_kind: 'tour_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }], ['f', { user_id: 'f', pro_kind: 'teaching_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }]]); state.coaching = { c: { coached: 3, n: 2, avg_change: -1.2 }, f: { coached: 2, n: 2, avg_change: -2 } }; mount(<ClubTeamSection businessId="biz" members={members} isTeam={false} viewerId="me" />); await waitFor(() => expect(document.querySelector('[data-club115-team-result]')).not.toBeNull()); expect([...document.querySelectorAll('[data-club115-team-row]')].map(row => row.getAttribute('data-club115-team-row'))).toEqual(['c', 'f', 'a', 'b', 'd']); expect(state.coachCalls).toEqual(['c', 'f']); expect(node('[data-club115-team-result]').textContent).toContain('−1.2'); expect(node('[data-club115-team-result]').textContent).toContain('2 GOLFERS'); expect(node('.club115-team-all').textContent).toContain('See all 6'); });
-  it('non-teaching rows never read coaching and hidden results show a chevron', () => { const members = [member('a')]; state.pros = new Map([['a', { user_id: 'a', pro_kind: 'tour_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }]]); mount(<ClubTeamSection businessId="biz" members={members} isTeam={false} />); expect(state.coachCalls).toEqual([]); expect(node('.club115-team-chevron')).not.toBeNull(); });
+  it('non-teaching rows never read coaching and hidden results show a chevron', () => { const members = [member('a')]; state.team = members; state.pros = new Map([['a', { user_id: 'a', pro_kind: 'tour_pro', pro_tour: null, pro_tour_code: null, pro_club: null, pro_player_id: null }]]); mount(<ClubTeamSection businessId="biz" members={members} isTeam={false} />); expect(state.coachCalls).toEqual([]); expect(node('.club115-team-chevron')).not.toBeNull(); });
   it('team-only Add your team opens management', () => { mount(<ClubTeamSection businessId="biz" members={[]} isTeam />); fireEvent.click(node('[data-club115-team-empty] button')); expect(node('[data-loc]').textContent).toBe('/business/biz/team'); });
   it('visitors see no empty-team prompt', () => { mount(<ClubTeamSection businessId="biz" members={[]} isTeam={false} />); expect(document.querySelector('[data-club115-team-empty]')).toBeNull(); });
 });
diff --git a/supabase/functions/_shared/notifRoute.ts b/supabase/functions/_shared/notifRoute.ts
index e86a0cea41..3d10618aad 100644
--- a/supabase/functions/_shared/notifRoute.ts
+++ b/supabase/functions/_shared/notifRoute.ts
@@ -362,6 +362,10 @@ export function routeForNotif(input: NotifRouteInput): string {
   }
 
   // business membership / team
+  if (type === 'team_profile_invite') {
+    const id = data.business_slug || data.business_id;
+    return id ? `/business/${id}` : FALLBACK;
+  }
   if (type === 'business_member_added' || type === 'business_access_approved') {
     const id = data.business_slug || data.business_id || entity_id;
     if (id) return `/business/${id}`;
```
