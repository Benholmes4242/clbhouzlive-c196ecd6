# Brief 163 — Invite friends by text or email

Status: **Tests passed; corrected count approved by Ben; all three functions deployed successfully.** Historical stops are retained below and in stop.md. Baseline **13,558 / 1,117**; verified final **13,549 / 1,117**: remove `if1InviteSheet.test.tsx` (**42 expanded cases** / one file), add `brief163.test.tsx` (33 cases / one file). The earlier 36 counted source `it(` lines rather than expanded cases and was wrong. Brief 162b s2.json confirms 42. No tests changed for this ruling.

## Work present; delivery/device checks remain unverified
Text/email sheet, member-RPC reads and sends, local receipt/refusal presentation, reminders, cancelled-share analytics handling, matching invite_joined Activity/push routes, download-tap clipboard writes, silent first-session saved-link claiming, and send-member-invite/invite-optout source are present. The provider and callers are unchanged. Generated database types already include the required objects; no generated file edit, SQL or migration was needed or made. Resend's secret is configured. Secrets were inspected by name only.

## Clipboard
There is no implemented clipboard.get API in this build's Median bridge types or callers. Section 5b uses localStorage only, once per member within thirty days, marks the attempt regardless of claim result, and removes saved attribution. Browser clipboard is written only on a download tap, never read on startup. No native clipboard prompt or real claim was checked.

## Locales
No locale keys were removed. Old keys remain, including invite.toast.createFailed used by RecentlyPlayedFeed. Added/updated invite.* contains the signed-off sheet/error copy. No hypothetical count was inserted in copy; daily-limit 20 is the explicit server rule.

## Exact stop rulings applied
- `InviteFriendsSheet.tsx`: toast state `string | null`, initially null; receipt renders whenever `toast !== null`; four-second timer returns only for null and clears to null; close/open reset clears to null. Every existing `setToast(text)` call is unchanged.
- `brief163.test.tsx` is unchanged, including `expect(document.querySelector('.mi-toast')).not.toBeNull()`.
- `src/test/fixtures/brief18EyebrowSites.json`: removed only the deleted SentInvitesSheet `invites.kicker` entry.
- `src/test/brief18EyebrowInk.test.tsx`: `expect(sites).toHaveLength(93)` → `expect(sites).toHaveLength(92)`; added exactly `Brief 163: SentInvitesSheet deleted (§2)`. Case count remains one; the removed site no longer exists under §2.

## Tests and deployments
Focused command: `bunx vitest run src/test/brief163.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163-focused.json`: **33/33**, one file, evidence copied to focused.json.
The first related command was refused before running any tests: `CACError: Unknown option --related` at the Vitest CLI parser. Corrected to `bunx vitest related --run`; no test was retried or edited for that runner refusal.
Historical related run: **7,952/7,953 across 545 files**, stopped at the remaining retired inviteConnected.css eyebrow fixture. After Ben’s exact fixture ruling, final related run passed **7,953/7,953 across 545 files** (`related-final.json`). Final shards passed **3,257 + 3,307 + 3,423 + 3,562 = 13,549 / 1,117**. All three functions are now deployed, as recorded below.

## Screen verification
Both public `/i/BRIEF163CHECK` and `/join?ref=BRIEF163CHECK` were exercised in Chromium at 1280×1800: saved attribution and download-tap clipboard writes passed with intercepted store navigation and mocked public inviter-name reads. No real invite was created.

This turn’s `lovable auth-session --json --self` refused with `failed_precondition`: the user-managed Supabase backend cannot mint a Lovable preview session. The signed-in sheet, real email delivery, real text handoff, reminders, claims and real push delivery are unverified. No credentials requested; no account created.

## Changed/deleted inventory
```text
M	roadmap.md
M	src/App.tsx
D	src/components/invite/ConnectedInviteState.tsx
M	src/components/invite/InviteFriendsSheet.tsx
D	src/components/invite/inviteConnected.css
D	src/components/invite/inviteSheetRules.ts
D	src/components/invite/useInvitableFriends.ts
D	src/components/profile/handicap/whs/sections/invite-to-clbhouz/InviteCard.tsx
D	src/components/profile/handicap/whs/sections/invite-to-clbhouz/InviteProgressPanel.tsx
D	src/components/profile/handicap/whs/sections/invite-to-clbhouz/InviteToClbhouzV2.tsx
D	src/components/profile/handicap/whs/sections/invite-to-clbhouz/SentInvitesSheet.tsx
D	src/components/profile/handicap/whs/sections/invite-to-clbhouz/invitePresentation.tsx
D	src/components/profile/handicap/whs/sections/invite-to-clbhouz/inviteTiers.ts
M	src/features/activity-v2/components/ledgerKinds.tsx
M	src/features/activity-v2/utils/activityLinks.ts
M	src/lib/whs/share.ts
M	src/locales/en/common.json
M	src/pages/AppDownloadGate.tsx
M	src/pages/public/InviteLandingPage.tsx
M	src/pages/public/JoinLandingPage.tsx
D	src/test/if1InviteSheet.test.tsx
M	supabase/functions/_shared/notifRoute.ts
.lovable/reports/brief163/deleted-test.json
.lovable/reports/brief163/focused.json
.lovable/reports/brief163/stop.md
src/components/invite/inviteClaim.ts
src/components/invite/memberInviteRules.ts
src/components/invite/memberInvites.css
src/components/invite/useInviteClaim.ts
src/test/brief163.test.tsx
supabase/functions/invite-optout/index.ts
supabase/functions/send-member-invite/index.ts
supabase/functions/send-member-invite/inviteEmail.ts
```

## Deleted test disclosure
`src/test/if1InviteSheet.test.tsx`: **42 → 0** expanded cases, deleted as expressly authorised by §9 because all cases encode the retired England Golf sheet. Their original assertions are quoted verbatim below; no remaining assertion was rewritten.

```tsx
import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe,it,expect,vi,beforeEach,afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18next from 'i18next';
import en from '../../src/locales/en/common.json';
import type { FriendLeaderboardEntry } from '@/lib/whs/types';
const h=vi.hoisted(()=>({friends:[] as any[],sent:[] as any[],friendsLoading:false,sentLoading:false,friendsError:false,sentError:false,club:'Sundridge Park Golf Club' as string|null,create:vi.fn(),share:vi.fn(),bulk:vi.fn(),rpc:vi.fn(),track:vi.fn(),error:vi.fn(),connected:true}));
vi.mock('@/hooks/useSupabaseSession',()=>({useSupabaseSession:()=>({user:{id:'owner'}})}));
vi.mock('@/hooks/useProfileData',()=>({useProfileData:()=>({profile:{home_club:h.club}})}));
vi.mock('@/lib/whs/hooks',()=>({useWhsConnection:()=>({data:h.connected?{id:'whs'}:null,isLoading:false}),useFriendLeaderboard:()=>({data:h.friends,isLoading:h.friendsLoading,isError:h.friendsError}),useSentInvites:()=>({data:h.sent,isLoading:h.sentLoading,isError:h.sentError}),whsKeys:{sentInvites:()=>['whs-sent-invites']}}));
vi.mock('@/lib/whs/api',()=>({callCreateInvite:h.create}));
vi.mock('@/lib/whs/share',async original=>({...await original<typeof import('@/lib/whs/share')>(),shareInvite:h.share,shareInvitesBulk:h.bulk}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{rpc:h.rpc}}));
vi.mock('@/utils/analyticsEvents',()=>({analyticsEvents:{track:h.track}}));
vi.mock('@/lib/toast',()=>({toast:{error:h.error,success:vi.fn()}}));
vi.mock('@/components/ui/BottomSheet',()=>({BottomSheet:({children,open}:{children:React.ReactNode;open:boolean})=>open?<div role="dialog">{children}</div>:null}));
import { InviteFriendsSheet } from '@/components/invite/InviteFriendsSheet';
import { groupInviteFriends, normalizeInviteClub, inviteCanRemind, invitePendingMeta, inviteRelative } from '@/components/invite/inviteSheetRules';
import { useInvitableFriends } from '@/components/invite/useInvitableFriends';
const i18n=i18next.createInstance();void i18n.init({lng:'en',fallbackLng:'en',initAsync:false,resources:{en:{common:en}}});
const NOW=new Date('2026-11-01T12:00:00Z');
const ago=(days:number)=>new Date(NOW.getTime()-days*86400000).toISOString();
function friend(id:number,name=`Friend ${id}`,extra:Partial<FriendLeaderboardEntry>={}):FriendLeaderboardEntry{return {is_self:false,friend_user_id:null,friend_connection_id:null,friend_passport_id:id,friend_row_id:`row-${id}`,friend_name:name,friend_thumbnail_url:null,friend_profile_photo_url:null,friend_handicap_index:14.1,friend_home_club:'Other Club',last_round_played_at:ago(2),last_round_course_name:'Course',is_clbhouz_user:false,handicap_30d_ago:null,handicap_30d_delta:null,rounds_last_30d:0,...extra};}
function sent(id:number,days:number,status='pending'){return {invitee_passport_id:id,sent_at:ago(days),status};}
function mount(){const client=new QueryClient({defaultOptions:{queries:{retry:false}}});const invalidate=vi.spyOn(client,'invalidateQueries');const result=render(<QueryClientProvider client={client}><I18nextProvider i18n={i18n}><InviteFriendsSheet open onClose={()=>{}} source="settings"/></I18nextProvider></QueryClientProvider>);return {...result,invalidate};}
beforeEach(()=>{vi.clearAllMocks();vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(NOW);h.friends=[];h.sent=[];h.friendsLoading=false;h.sentLoading=false;h.friendsError=false;h.sentError=false;h.club='Sundridge Park Golf Club';h.connected=true;h.create.mockImplementation(async(id:number)=>({ok:true,share_url:`https://clbhouz.co.uk/i/${id}`,share_message:'Invite',invitee_name:`Friend ${id}`}));h.share.mockResolvedValue(undefined);h.bulk.mockResolvedValue(true);h.rpc.mockResolvedValue({data:{ok:true,share_url:'https://clbhouz.co.uk/i/generic'},error:null});});
afterEach(()=>{cleanup();vi.useRealTimers();});
describe('IF1 connected header and figures',()=>{
 it('plural line counts pending plus invited',()=>{h.friends=[friend(1),friend(2),friend(3)];h.sent=[sent(2,2)];const {container}=mount();expect(container.querySelector('.if1-context')).toHaveTextContent("3 of your England Golf friends aren't on clbhouz yet. When they join, their rounds sit next to yours.");});
 it('singular context uses is not contraction',()=>{h.friends=[friend(1)];const {container}=mount();expect(container.querySelector('.if1-context')).toHaveTextContent("1 of your England Golf friends isn't on clbhouz yet.");});
 it('figures use pending invited and redeemed statuses',()=>{h.friends=[friend(1),friend(2),friend(3)];h.sent=[sent(2,2),sent(9,9,'redeemed'),sent(10,9,'redeemed')];const {container}=mount();expect(container.querySelector('[data-invite-figure="pending"] b')).toHaveTextContent('2');expect(container.querySelector('[data-invite-figure="invited"] b')).toHaveTextContent('1');expect(container.querySelector('[data-invite-figure="joined"] b')).toHaveTextContent('2');});
 it('friend errors dim pending and invited without inventing zero',()=>{h.friendsError=true;const {container}=mount();expect(container.querySelector('[data-invite-figure="pending"] b')).toHaveTextContent('–');expect(container.querySelector('[data-invite-figure="invited"] b')).toHaveTextContent('–');});
 it('sent error dims all dependent figures',()=>{h.sentError=true;const {container}=mount();expect(container.querySelectorAll('b[data-unknown="true"]')).toHaveLength(3);});
 it('loading sent read dims all dependent figures',()=>{h.sentLoading=true;const {container}=mount();expect(container.querySelectorAll('b[data-unknown="true"]')).toHaveLength(3);});
 it('loading friends read dims friend-derived figures',()=>{h.friendsLoading=true;const {container}=mount();expect(container.querySelectorAll('b[data-unknown="true"]')).toHaveLength(2);});
 it('zero pending hides Invite all but keeps Share link',()=>{h.friends=[friend(1)];h.sent=[sent(1,2)];mount();expect(screen.queryByRole('button',{name:/Invite all/})).toBeNull();expect(screen.getByRole('button',{name:'Share link'})).toBeEnabled();});
 it('empty connected state retains existing copy',()=>{mount();expect(screen.getByText('No England Golf friends to invite right now.')).toBeInTheDocument();});
 it('Share link uses existing generic RPC and share path',async()=>{mount();fireEvent.click(screen.getByRole('button',{name:'Share link'}));await waitFor(()=>expect(h.share).toHaveBeenCalledWith({share_url:'https://clbhouz.co.uk/i/generic',share_message:'https://clbhouz.co.uk/i/generic',invitee_name:'a friend'}));expect(h.rpc).toHaveBeenCalledWith('create_generic_invite',{p_source:'settings'});});
 it('unconnected remains the existing Bring your fourball view',async()=>{h.connected=false;mount();expect(screen.getByRole('heading')).toHaveTextContent('Bring your fourball');await waitFor(()=>expect(h.rpc).toHaveBeenCalled());expect(screen.queryByText("Golf's better with your circle.")).toBeNull();});
});
describe('IF1 grouping and golf metadata',()=>{
 it.each(['Sundridge Park GC','sundridge park','Sundridge Park Golf Club'])('club normalisation matches %s',(club)=>{expect(normalizeInviteClub(club)).toBe(normalizeInviteClub('Sundridge Park Golf Club'));});
 it('club group preserves stored member name and newest round first',()=>{h.friends=[friend(1,'Older',{friend_home_club:'Sundridge Park GC',last_round_played_at:ago(4)}),friend(2,'Newer',{friend_home_club:'sundridge park',last_round_played_at:ago(1)})];const {container}=mount();expect(container.querySelector('[data-invite-group="club"] .if1-group-title')).toHaveTextContent('From Sundridge Park Golf Club');expect(Array.from(container.querySelectorAll('[data-invite-group="club"] .if1-name')).map(el=>el.textContent)).toEqual(['Newer','Older']);});
 it('no stored home club hides club group',()=>{h.club=null;h.friends=[friend(1)];const {container}=mount();expect(container.querySelector('[data-invite-group="club"]')).toBeNull();expect(container.querySelector('[data-invite-group="playing"]')).not.toBeNull();});
 it('Playing most sorts rounds then recency then lowest handicap without mutating input',()=>{const input=[friend(1,'Low rounds',{rounds_last_30d:1}),friend(2,'High old',{rounds_last_30d:5,last_round_played_at:ago(3)}),friend(3,'High new high hcp',{rounds_last_30d:5,last_round_played_at:ago(1),friend_handicap_index:20}),friend(4,'High new low hcp',{rounds_last_30d:5,last_round_played_at:ago(1),friend_handicap_index:4})];const before=input.map(f=>f.friend_passport_id);expect(groupInviteFriends(input,[],null,()=>undefined).playing.map(f=>f.friend_passport_id)).toEqual([4,3,2,1]);expect(input.map(f=>f.friend_passport_id)).toEqual(before);});
 it('hook recency order remains independent of local activity order',()=>{h.friends=[friend(1,'Newest',{rounds_last_30d:1,last_round_played_at:ago(1)}),friend(2,'Most rounds',{rounds_last_30d:10,last_round_played_at:ago(2)})];function Probe(){const {invitable}=useInvitableFriends('owner');return <output>{invitable.map(f=>f.friend_passport_id).join(',')}</output>;}render(<Probe/>);expect(screen.getByRole('status')).toHaveTextContent('1,2');});
 it('Invited orders latest invite first',()=>{h.friends=[friend(1,'Older invite'),friend(2,'Newer invite')];h.sent=[sent(1,9),sent(2,2)];const {container}=mount();expect(Array.from(container.querySelectorAll('[data-invite-group="invited"] .if1-name')).map(el=>el.textContent)).toEqual(['Newer invite','Older invite']);});
 it('active pending includes handicap rounds and negative fall',()=>{expect(invitePendingMeta(friend(1,'Active',{rounds_last_30d:3,friend_handicap_index:4.6,handicap_30d_delta:-0.4}),true)).toEqual({text:'4.6 · 3 rounds this month',fall:'0.4'});});
 it('one round has singular form',()=>{expect(invitePendingMeta(friend(1,'Active',{rounds_last_30d:1}),false).text).toBe('14.1 · 1 round this month');});
 it.each([0,0.4,null])('non-negative or absent delta %s is never shown',delta=>{expect(invitePendingMeta(friend(1,'Active',{rounds_last_30d:3,handicap_30d_delta:delta}),false).fall).toBeNull();});
 it('inactive club row uses handicap and played relative',()=>{expect(invitePendingMeta(friend(1,'Club',{last_round_played_at:ago(1)}),true).text).toBe('14.1 · played yesterday');});
 it('inactive club row without round only has handicap',()=>{expect(invitePendingMeta(friend(1,'Club',{last_round_played_at:null}),true).text).toBe('14.1');});
 it('inactive Playing most uses home club not last played course',()=>{expect(invitePendingMeta(friend(1,'Other',{friend_home_club:'Wentworth',last_round_course_name:'Other course',friend_handicap_index:-2}),false).text).toBe('Wentworth · +2.0');});
 it('inactive row omits absent club',()=>{expect(invitePendingMeta(friend(1,'Other',{friend_home_club:null}),false).text).toBe('14.1');});
 it('inactive row omits absent handicap',()=>{expect(invitePendingMeta(friend(1,'Other',{friend_handicap_index:null}),false).text).toBe('Other Club');});
 it('fall is a separate green semantic span in the row',()=>{h.friends=[friend(1,'Active',{rounds_last_30d:3,handicap_30d_delta:-0.4})];const {container}=mount();expect(container.querySelectorAll('.if1-fall')).toHaveLength(1);expect(container.querySelector('.if1-fall')).toHaveTextContent('▾0.4');});
 it('invited relative is spelled out days',()=>{expect(inviteRelative(ago(2))).toBe('2 days ago');expect(inviteRelative(NOW.toISOString())).toBe('just now');});
});
describe('IF1 actions and reminder gate',()=>{
 it('Sent is inert before seven elapsed days',()=>{h.friends=[friend(1)];h.sent=[sent(1,6.999)];mount();expect(screen.getByText('Sent')).toBeInTheDocument();expect(screen.queryByRole('button',{name:/Remind/})).toBeNull();});
 it('Remind starts at exactly seven elapsed days',()=>{expect(inviteCanRemind(ago(7))).toBe(true);expect(inviteCanRemind(ago(6.999))).toBe(false);});
 it('Remind uses existing create/share path with is_reshare true',async()=>{h.friends=[friend(1,'Graham Kerr')];h.sent=[sent(1,7)];mount();fireEvent.click(screen.getByRole('button',{name:'Remind Graham'}));await waitFor(()=>expect(h.share).toHaveBeenCalled());expect(h.create).toHaveBeenCalledWith(1,'copy_link');expect(h.track).toHaveBeenCalledWith('invite_sent',{source:'settings',kind:'friend',is_reshare:true});});
 it('single Invite uses existing create/share path',async()=>{h.friends=[friend(1,'Graham Kerr')];mount();fireEvent.click(screen.getByRole('button',{name:'Invite Graham'}));await waitFor(()=>expect(h.share).toHaveBeenCalled());expect(h.create).toHaveBeenCalledWith(1,'copy_link');expect(h.track).toHaveBeenCalledWith('invite_sent',{source:'settings',kind:'friend',is_reshare:false});});
 it('sharing disables the pending action',async()=>{h.friends=[friend(1,'Graham Kerr')];h.share.mockImplementation(()=>new Promise(()=>{}));mount();fireEvent.click(screen.getByRole('button',{name:'Invite Graham'}));await waitFor(()=>expect(h.share).toHaveBeenCalled());expect(screen.getByRole('button',{name:'Invite Graham'})).toBeDisabled();});
 it('Invite all makes one sequential call per pending then shares once and invalidates',async()=>{h.friends=[friend(1),friend(2),friend(3)];h.sent=[sent(3,2)];const {invalidate}=mount();fireEvent.click(screen.getByRole('button',{name:'Invite all 2'}));await waitFor(()=>expect(h.bulk).toHaveBeenCalledTimes(1));expect(h.create.mock.calls).toEqual([[1,'copy_link'],[2,'copy_link']]);expect(h.bulk.mock.calls[0][0]).toHaveLength(2);expect(h.track).toHaveBeenCalledWith('invite_sent',{source:'settings',kind:'friend',is_reshare:false,bulk:true});expect(invalidate).toHaveBeenCalledWith({queryKey:['whs-sent-invites']});});
 it('bulk waits for each create result before starting next',async()=>{h.friends=[friend(1),friend(2)];let resolve:((value:any)=>void)|undefined;h.create.mockImplementationOnce(()=>new Promise(r=>{resolve=r;}));mount();fireEvent.click(screen.getByRole('button',{name:'Invite all 2'}));expect(h.create).toHaveBeenCalledTimes(1);expect(screen.getByRole('button',{name:'Inviting…'})).toBeDisabled();resolve?.({ok:true,share_url:'https://clbhouz.co.uk/i/1'});await waitFor(()=>expect(h.bulk).toHaveBeenCalledTimes(1));expect(h.create).toHaveBeenCalledTimes(2);});
 it('partial refusal shares successes and reports failure count',async()=>{h.friends=[friend(1),friend(2)];h.create.mockResolvedValueOnce({ok:false}).mockResolvedValueOnce({ok:true,share_url:'https://clbhouz.co.uk/i/2'});mount();fireEvent.click(screen.getByRole('button',{name:'Invite all 2'}));await waitFor(()=>expect(h.error).toHaveBeenCalledWith("Couldn't create 1 invite."));expect(h.bulk.mock.calls[0][0]).toHaveLength(1);expect(h.track.mock.calls.filter(([name])=>name==='invite_sent')).toHaveLength(1);});
 it('thrown create failures do not stop successful bulk invites',async()=>{h.friends=[friend(1),friend(2)];h.create.mockRejectedValueOnce(new Error('failed'));mount();fireEvent.click(screen.getByRole('button',{name:'Invite all 2'}));await waitFor(()=>expect(h.bulk).toHaveBeenCalledTimes(1));expect(h.error).toHaveBeenCalledWith("Couldn't create 1 invite.");});
 it('all failures produce no share call',async()=>{h.friends=[friend(1),friend(2)];h.create.mockResolvedValue({ok:false});mount();fireEvent.click(screen.getByRole('button',{name:'Invite all 2'}));await waitFor(()=>expect(h.error).toHaveBeenCalledWith("Couldn't create 2 invites."));expect(h.bulk).not.toHaveBeenCalled();});
 it('search filters invited and pending and hides empty groups',async()=>{h.friends=[friend(1,'Club Person',{friend_home_club:'Sundridge Park GC'}),friend(2,'Playing Person'),friend(3,'Invited Person')];h.sent=[sent(3,2)];const {container}=mount();fireEvent.change(screen.getByRole('searchbox'),{target:{value:'Invited'}});await waitFor(()=>expect(container.querySelector('[data-invite-group="club"]')).toBeNull());expect(container.querySelector('[data-invite-group="playing"]')).toBeNull();expect(container.querySelector('[data-invite-group="invited"]')).not.toBeNull();expect(screen.getByRole('button',{name:'Invite all 2'})).toBeInTheDocument();});
});```

## Deployment configuration
Added explicit `verify_jwt = false` for send-member-invite and invite-optout. The sender still requires a caller verified by resolveCaller before any record write; opt-out is public only for an opaque validated token, as §3b requires. process-push-queue already has this setting. No security check was removed from a handler.

## STOP 2 — related run (historical, resolved)
Result: **7,952 / 7,953 tests across 545 files**, one failure. At this historical stop the baseline was **13,558 / 1,117** and the incorrectly projected total was 13,555; the final corrected total is **13,549 / 1,117**.
Command: `bunx vitest related --run $(git diff --name-only f9fbc8ff46 -- src supabase | grep -v 'src/test/' | grep -v 'src/integrations/supabase/types.ts' | while read f; do test ! -f "$f" || printf '%s ' "$f"; done) src/test/brief163.test.tsx src/test/brief18EyebrowInk.test.tsx --maxWorkers=2 --reporter=json --outputFile=/tmp/brief163-related.json`
Evidence: `related.json`.
File: `src/test/brief18EyebrowInk.test.tsx:188:21`.
Case: `every Part 1 eyebrow declaration computes to rgb(248, 250, 252)`.
Failing operation: `readFileSync(resolve(root, site.file), 'utf8')`.
Tool words: `Error: ENOENT: no such file or directory, open '/dev-server/src/components/invite/inviteConnected.css'`.
The fixture still contains `{ "file": "src/components/invite/inviteConnected.css", "selector": ".if1-group-title > span:first-child" }` at lines 250–253. Brief 163 §2 expressly deleted this stylesheet. The prior ruling authorised only the SentInvitesSheet fixture entry, so this second entry and the expected count remain unchanged at 92.
`brief163.test.tsx` passes unchanged 33/33 in this related run. The four protected provider files also pass unchanged: activeRing 28, brief20OverlayRendered 2, kindRails 15, wf1FindPeople 27.
No retry, test edit, shard or deployment followed this failure. No full-suite result is claimed. The only proposed additional edit is removal of this one retired stylesheet fixture and count 92 → 91 with a Brief 163 comment; it requires Ben’s ruling.

## Second fixture ruling
Ben authorised removing only `{ "file": "src/components/invite/inviteConnected.css", "selector": ".if1-group-title > span:first-child" }` and changing `expect(sites).toHaveLength(92)` to `expect(sites).toHaveLength(91)` with `Brief 163: inviteConnected.css deleted (§2)`. No other entry or assertion changed; brief163.test.tsx is unchanged. Related tests and all four shards subsequently passed on final code.


## STOP 3 — final inventory reconciliation (historical, resolved by Ben)
Focused: 33/33; related: 7,953/7,953 across 545 files. All four shards pass: s1 3,257; s2 3,307; s3 3,423; s4 3,562. Actual final total: **13,549 / 1,117**, not the expected 13,555 / 1,117.

Baseline JSON records 13,558 / 1,117, including **42** expanded cases in `src/test/if1InviteSheet.test.tsx`, not the previously reported 36. Named deltas only: `src/test/if1InviteSheet.test.tsx` 42 → 0 (authorised deletion); `src/test/brief163.test.tsx` 0 → 33 (unchanged). Every other file count is unchanged. The previous 36-case disclosure was incorrect; the quoted original source above remains the assertion evidence.

Command: `python3 /tmp/brief163-reconcile.py`. File: `/tmp/brief163-reconcile.py:14`. Tool words:
```text
AssertionError: [{'file': 'src/test/brief163.test.tsx', 'before': 0, 'after': 33}, {'file': 'src/test/if1InviteSheet.test.tsx', 'before': 42, 'after': 0}]
```
No failing test, test edit, rerun or deployment followed this reconciliation error. Deployments were held at that historical stop; Ben has now approved the corrected total and all three deployments succeeded. The background log records each shard JSON committed before the next shard started (66a96fe2ad, 803e707c79, 712b1de776, c006648809); those background repository writes were not retained in the foreground snapshot. Completed JSON evidence has therefore been restored from the finished job’s /tmp output; this is not a new test run.

## Count ruling and committed shard evidence
Ben approved **13,549 / 1,117** and directed correction of the legacy count to **42**; no test changes. Reconciliation: **13,558 − 42 + 33 = 13,549**, files **1,117 − 1 + 1 = 1,117**. Every other file count is unchanged. `s1.json` through `s4.json` are tracked in the repository; `shard-commit-verification.json` records their Git blob IDs and SHA-256 hashes. They were already included in foreground commit `f28f68e3ea`, and are explicitly staged again before deployment. Final related evidence is `related-final.json`: **7,953/7,953 across 545 files**. No rerun or test changes were requested or made.

## Final deployment record — 11 December 2026 UTC
Prerequisite commit **d73120171d** confirms that `s1.json`, `s2.json`, `s3.json` and `s4.json` are present in the committed Git tree, before the deployment call. The existing shard bytes were already tracked in **f28f68e3ea**; no test results were recreated or changed.

`supabase--deploy_edge_functions` returned: **Successfully deployed edge functions: send-member-invite, invite-optout, process-push-queue**.

| Function | Deployment result | Submitted source SHA-256 |
| --- | --- | --- |
| send-member-invite | Successfully deployed | e947a5a61171243327d4c76582f38f7471c91b0e43991a2602726a0976b8bc38 |
| invite-optout | Successfully deployed | ba3e3f43793d8a177ab4578dbc62b6b7733dbaaa981360d9f4271264202c44ea |
| process-push-queue | Successfully deployed | 6cb0b107ae6011d3839b6a167308ae3d1d4e6d82529d7fe362f03a2aac2c2903 |

These are deployment confirmations and submitted source hashes, not live invocation or delivery verification. No real invite, email, opt-out, text handoff, reminder, claim or push was exercised this turn. Signed-in/device checks remain unavailable here as described above. No SQL, migrations, app publishing, or test changes occurred in this finishing turn. Download-tap clipboard writes remain unchanged; localStorage-only attribution remains accepted.

Final inventory: **13,558 / 1,117 before → 13,549 / 1,117 after**. Sole deltas: `if1InviteSheet.test.tsx` **42 → 0**, explicitly authorised legacy deletion; `brief163.test.tsx` **0 → 33**, new cases unchanged by this ruling. No other test-file count changes.
