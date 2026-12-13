/** Brief 171: signed-off wizard, receipt, bare inbox, invite card and golfer picker.
 * Existing test setups are copied whole; no network and no translated-word assertions. */
import React, { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import type { StageMediaItem } from '@/features/post-v2/hooks/useStageComposer';
import type { SubmitResult } from '@/features/post-v2/hooks/usePostSubmit';
import type { UploadJobSnapshot } from '@/features/post-v2/lib/postUploadController';
import type { SocialListRow } from '@/features/social-lists-v2/hooks/useSocialListV2';
import type { CoachPickerGolfer, CoachGolfers } from '@/features/coach/contracts';
const h = vi.hoisted(() => ({ media: [] as StageMediaItem[], snapshot: null as UploadJobSnapshot | null, invite: vi.fn(), rows: [] as SocialListRow[], kind: 'none', picker: [] as CoachPickerGolfer[] }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'me' } }) }));
const actor = { type: 'personal', id: 'me', name: 'Me' };
vi.mock('@/features/post-v2/hooks/useComposerActor', () => ({ useComposerActor: () => ({ activeActor: actor, selectActor: vi.fn(), applyDraftActor: vi.fn() }) }));
vi.mock('@/features/post-v2/hooks/usePostSubmit', () => ({ usePostSubmit: () => ({ submit: vi.fn(), submitting: false }) }));
vi.mock('@/features/post-v2/hooks/useDrafts', () => ({ useDrafts: () => ({ drafts: [], save: vi.fn(), remove: vi.fn() }) }));
vi.mock('@/hooks/useEditablePost', () => ({ useEditablePost: () => ({ data: null, isFetched: false }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => ({ data: null }) }));
vi.mock('@/features/courses/hooks/useCourseTeeSets', () => ({ useCourseTeeSets: () => ({ data: [] }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes', () => ({ useRoundHoleShapes: () => new Map() }));
vi.mock('@/features/post-v2/lib/golfPostReads', () => ({ fetchRecentCourses: async () => [], fetchPlayedWithSuggestions: async () => [], firstCaptureDay: async () => null, findRoundCourse: async () => null, searchMembers: async () => [] }));
vi.mock('@/features/post-v2/lib/composerGolfReads', () => ({ readComposerRounds: async () => [], readClaimedCourse: async () => null, readNearbyCourse: async () => null, readGolfCourse: async () => null, roundIsRecent: () => false }));
vi.mock('@/features/post-v2/lib/postUploadController', () => ({ startPostUpload: vi.fn(), getJobSnapshot: () => h.snapshot, subscribeToJob: () => () => {} }));
vi.mock('@/hooks/useMedianStatusBar', () => ({ setStatusBarStyleColor: vi.fn() }));
vi.mock('@/lib/routeChrome', () => ({ applyRouteChrome: vi.fn() }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/features/post-v2/lib/videoPoster', () => ({ extractPoster: async () => '/frame.jpg', getCachedPoster: () => '/frame.jpg' }));
vi.mock('@/features/post-v2/components/MediaStageV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/FramePills', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/CourseTagSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ActorSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ScheduleSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/DraftsSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ScheduledPostsSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/CoverFrameSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/AdjustSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/golf/PostPreview', () => ({ PostPreview: () => null, buildDraftFeedPost: () => ({}) }));


vi.mock('@/integrations/supabase/client', () => {
  const chain: unknown = new Proxy(function () {}, { get(_t, key) { if (key === 'then') return (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return () => chain; } });
  return { supabase: { rpc: vi.fn(async () => ({ data: [], error: null })), from: () => chain, auth: { getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } } };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' }, loading: false }) }));
vi.mock('@/hooks/useInviteSheet', () => ({ useInviteSheet: () => ({ openInviteSheet: h.invite }) }));
vi.mock('@/hooks/messaging/useStartConversation', () => ({ useStartConversation: () => ({ start: vi.fn(), isStarting: false }) }));
vi.mock('@/hooks/messaging/useInboxStarters', () => ({ useInboxStarters: () => ({ kind: h.kind, members: [] }) }));
vi.mock('@/hooks/messaging/useSharedGround', () => ({ useSharedGroundBatch: () => ({ byUserId: {} }) }));
vi.mock('@/context/ActiveActorContext', () => { const setActiveActor = vi.fn(); return { useActiveActor: () => ({ activeActor: actor, setActiveActor, availableActors: [actor], listedActors: [actor], isLoading: false }) }; });
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutate: vi.fn() }) }));
vi.mock('@/hooks/useFriendActions', () => ({ useFriendActions: () => ({}) }));
vi.mock('@/features/social-lists-v2/hooks/useSocialListV2', () => ({ useSocialListV2: () => ({ data: { pages: [{ rows: h.rows }] }, isLoading: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn() }), useSocialListCounts: () => ({ data: { followers: h.rows.length, following: h.rows.length } }) }));
vi.mock('@/features/social-lists-v2/rowParts', () => ({ RowAvatar: () => null, RowSubline: () => null, FollowButton: () => null }));
vi.mock('@/features/pro-verification/ProLabel', async original => ({ ...await original<typeof import('@/features/pro-verification/ProLabel')>(), ProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/coach/hooks', () => ({ useCoachGolferPicker: (_target: unknown, search: string) => ({ data: { following: h.picker, results: h.picker }, searchQuery: search, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), addCoachGolfer: vi.fn(), cancelCoachRequest: vi.fn() }));
vi.mock('@/features/post-v2/hooks/useStageComposer', async original => {
  const actual = await original<typeof import('@/features/post-v2/hooks/useStageComposer')>();
  const { useEffect } = await import('react');
  return { ...actual, useStageComposer: () => { const composer = actual.useStageComposer(); useEffect(() => { composer.hydrate({ media: h.media, caption: '' }); }, [composer.hydrate]); return composer; } };
});
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ handleShare: vi.fn() }) }));
import StageComposer from '@/features/post-v2/StageComposer';
import { GolfShotStrip } from '@/features/post-v2/components/golf/GolfPostSections';
import { WizardDropArea } from '@/features/post-v2/components/WizardChrome';
import PostSuccessV2 from '@/features/post-v2/components/PostSuccessV2';
import InboxEmptyState from '@/pages/messaging-v2/InboxEmptyState';
import SocialListPage from '@/features/social-lists-v2/SocialListPage';
import { AddGolferSheet } from '@/features/coach/AddGolferSheet';
import { wizardDragSlot, wizardDragDistance } from '@/features/post-v2/lib/wizardTileRules';
import '@/styles/post-wizard128.css';
const media = (id: string, extra: Partial<StageMediaItem> = {}): StageMediaItem => ({ id, type: 'image', previewUrl: `/${id}.jpg`, frame: 'original', ...extra });
const three = () => ['a','b','c'].map(id => media(id));
const wrap = (ui: React.ReactNode) => render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })}>{ui}</QueryClientProvider></MemoryRouter>);
const strip = (items = three(), props: Partial<React.ComponentProps<typeof GolfShotStrip>> = {}) => render(<GolfShotStrip media={items} tags={{}} courseName={null} onTap={vi.fn()} onAdd={vi.fn()} {...props}/>);
const result: SubmitResult = { kind: 'published', postId: 'post', actorId: 'me', actorName: 'Me', visibility: 'anyone', mediaPreviews: [{ id: 'a', type: 'image', url: '/a.jpg' }] };
const golfers: CoachGolfers = { active: 0, named: [], requests: [], invites: [], former_list: [] };
const pick = (status: CoachPickerGolfer['status'] = 'none', id = 'a'): CoachPickerGolfer => ({ user_id: id, display_name: `Golfer ${id}`, username: id, profile_photo_url: null, home_club: 'Park', official_index: 6.4, status, started_at: '2025-01-01' });
const row = (id: string, photo: string | null): SocialListRow => ({ actor_id: id, actor_type: 'personal', display_name: id, avatar_url: photo, username: id, home_club: null, profile_type: null, business_slug: null, business_category: null, business_location: null, handicap_index: null, friend_status: 'none', viewer_follows: false, mutual_count: 0, mutual_usernames: null, followed_at: null, total_count: 3 });
beforeEach(() => { h.media = []; h.snapshot = null; h.kind = 'none'; h.rows = []; h.picker = []; vi.clearAllMocks(); Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: vi.fn(() => 'blob:owned') }); Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: vi.fn() }); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe('Brief 171 shape-owned tiles', () => {
  it('three missing-dimension photos are each 225 by 300', () => { strip(); for (const tile of screen.getAllByTestId('strip-tile')) { expect(tile.style.width).toBe('225px'); expect(tile.style.height).toBe('300px'); } });
  it('landscape is capped at square', () => { strip([media('a',{ naturalWidth:1600,naturalHeight:900 }),media('b')]); expect(screen.getAllByTestId('strip-tile')[0].style.width).toBe('300px'); });
  it('portrait is floored at 0.6', () => { strip([media('a',{ naturalWidth:600,naturalHeight:1200 }),media('b')]); expect(screen.getAllByTestId('strip-tile')[0].style.width).toBe('180px'); });
  it('one shot is 360 tall and its Add tile is 110 wide', () => { strip([media('a')]); expect(screen.getByTestId('strip-tile').style.height).toBe('360px'); expect(screen.getByRole('button',{name:'Add'}).style.width).toBe('110px'); });
  it('photo numbers are ordered 1, 2, 3', () => { strip(); expect(screen.getAllByTestId('strip-number').map(n=>n.textContent)).toEqual(['1','2','3']); });
  it('video has duration and play mark instead of number', () => { strip([media('v',{type:'video',duration:42})]); const tile=screen.getByTestId('strip-tile'); expect(tile.querySelector('[data-testid=strip-number]')).toBeNull(); expect(tile.querySelector('.pw-strip-duration')).toHaveTextContent('0:42'); expect(tile.querySelector('.pw-strip-play svg')).toHaveAttribute('width','22'); });
  it('no course means no tag pill', () => { strip(); expect(screen.queryByTestId('shot-chip')).toBeNull(); });
  it('tagged pill carries its hole label', () => { strip([media('a')],{courseName:'Park',tags:{a:{hole:7}}}); expect(screen.getByTestId('shot-chip')).toHaveAttribute('data-tagged','true'); expect(screen.getByTestId('shot-chip')).toHaveTextContent('Hole 7'); });
  it('tag and pencil never spend a tile tap', () => { const tap=vi.fn(),tag=vi.fn(),edit=vi.fn();strip(three(),{courseName:'Park',onTap:tap,onTag:tag,onEdit:edit});fireEvent.click(screen.getAllByTestId('shot-chip')[1]);fireEvent.click(screen.getByRole('button',{name:'Edit photo 3'}));expect(tag).toHaveBeenCalledWith(1);expect(edit).toHaveBeenCalledWith(2);expect(tap).not.toHaveBeenCalled(); });
  it('single-video composer has no Add, Tag or hint', () => { strip([media('v',{type:'video',duration:42})],{videoOnly:true,courseName:'Park'});expect(screen.queryByRole('button',{name:'Add'})).toBeNull();expect(screen.queryByTestId('shot-chip')).toBeNull();expect(screen.queryByTestId('hole-line')).toBeNull(); });
  it.each([{dx:270,to:1},{dx:520,to:2},{dx:154,to:0},{dx:155,to:1},{dx:427,to:1},{dx:428,to:2}])('mixed widths drag $dx reaches slot $to',({dx,to})=>expect(wizardDragSlot([225,300,225],0,dx)).toBe(to));
  it('leftward mixed-width thresholds and residual use passed steps',()=>{expect(wizardDragSlot([225,300,225],2,-155)).toBe(1);expect(wizardDragSlot([225,300,225],2,-428)).toBe(0);expect(wizardDragDistance([225,300,225],0,2)).toBe(545);expect(wizardDragDistance([225,300,225],2,0)).toBe(-545);expect(wizardDragDistance([225,300,225],1,1)).toBe(0);});
});
describe('Brief 171 mounted composer',()=>{
  let wizardSheet: HTMLStyleElement;
  beforeEach(()=>{wizardSheet=document.createElement('style');wizardSheet.textContent=readFileSync('src/styles/post-wizard128.css','utf8');document.head.appendChild(wizardSheet);});
  afterEach(()=>{wizardSheet.remove();});
  it('plain head replaces photo hero and tapping photo 2 opens the viewer at photo 2',async()=>{h.media=three();const view=wrap(<StageComposer onClose={()=>{}}/>);await waitFor(()=>expect(screen.getAllByTestId('strip-tile')).toHaveLength(3));expect(view.container.querySelector('.pw-hero')).toBeNull();const head=screen.getByTestId('composer-hero');expect(head.querySelector('.pw-kicker')).toHaveTextContent('New post');expect(head.querySelector('h1')).toHaveTextContent('3 photos');expect(getComputedStyle(head.querySelector('h1')!).fontSize).toBe('28px');fireEvent.click(screen.getByRole('button',{name:'Photo 2'}));expect(screen.getByText('2 / 3')).toBeInTheDocument();expect(screen.queryByRole('dialog')).toBeNull();});
  it('empty composer holds Library, Camera and both anchored inputs',()=>{wrap(<StageComposer onClose={()=>{}}/>);const drop=screen.getByTestId('composer-drop');expect(within(drop).getByRole('button',{name:'Library'})).toBeInTheDocument();expect(within(drop).getByRole('button',{name:'Camera'})).toBeInTheDocument();expect(drop.querySelectorAll('input[type=file]')).toHaveLength(2);expect(drop.querySelector('input[capture]')).toHaveAttribute('capture','environment');});
});
describe('Brief 171 posting screen',()=>{
  it('uploading has no shade or pending overlay and the white footer button',()=>{h.snapshot={jobId:'job',postId:'post',phase:'running',totalFiles:1,completedFiles:0,failedFiles:0,overallProgress:42,stage:'uploading',bytesUploaded:0,bytesTotal:0} satisfies UploadJobSnapshot;const {baseElement}=wrap(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={()=>{}}/>);expect(baseElement.querySelector('.pw-outcome-pending,.pw-outcome-shade')).toBeNull();const button=screen.getByRole('button',{name:'Keep using the app'});expect(button.closest('.pw-outcome-footer')).not.toBeNull();expect(button).not.toHaveClass('pw-pill-outline');expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','42');});
  it('posted footer holds share, view and close hint',()=>{wrap(<PostSuccessV2 result={result} onDone={()=>{}}/>);for(const name of ['Share link','View post'])expect(screen.getByRole('button',{name}).closest('.pw-outcome-footer')).not.toBeNull();expect(document.querySelector('.pw-outcome-footer .pw-outcome-hint')).not.toBeNull();});
  it.each([{width:1600,height:900,w:'360px'},{width:undefined,height:undefined,w:'270px'}])('single shot takes the wizard tile size ($w wide)',({width,height,w})=>{wrap(<PostSuccessV2 result={{...result,mediaPreviews:[{...result.mediaPreviews![0],naturalWidth:width,naturalHeight:height}]}} onDone={()=>{}}/>);const tiles=screen.getAllByTestId('outcome-tile');expect(tiles).toHaveLength(1);expect(tiles[0].style.height).toBe('360px');expect(tiles[0].style.width).toBe(w);});
  it('failed keeps the single 360 tile, Done and no close hint',()=>{h.snapshot={phase:'failed',completedFiles:0} as UploadJobSnapshot;const done=vi.fn();wrap(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(screen.getByTestId('outcome-tile').style.height).toBe('360px');expect(document.querySelector('.pw-outcome-hint')).toBeNull();fireEvent.click(screen.getByRole('dialog'));expect(done).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Done'}));expect(done).toHaveBeenCalledOnce();});
  it('scheduled footer keeps View scheduled and Done',()=>{wrap(<PostSuccessV2 result={{...result,kind:'scheduled'}} onDone={()=>{}}/>);expect(screen.getByRole('button',{name:'View scheduled'}).closest('.pw-outcome-footer')).not.toBeNull();expect(screen.getByRole('button',{name:'Done'}).closest('.pw-outcome-footer')).not.toBeNull();});
  it('multi-shot shows one numbered 300 tile per shot and no count',()=>{wrap(<PostSuccessV2 result={{...result,mediaPreviews:[...result.mediaPreviews!,{id:'b',type:'image',url:'/b.jpg'}]}} onDone={()=>{}}/>);const tiles=screen.getAllByTestId('outcome-tile');expect(tiles).toHaveLength(2);for(const tile of tiles)expect(tile.style.height).toBe('300px');expect(tiles.map(tile=>tile.querySelector('.pw-strip-number')?.textContent)).toEqual(['1','2']);expect(document.querySelector('.pw-outcome-count')).toBeNull();expect(document.querySelector('.pw-outcome-author')).toBeNull();});
});
describe('Brief 171 handicap tile',()=>{
  it('doubled connect rule owns block layout',()=>expect(readFileSync('src/components/profile/overview/profile98.css','utf8')).toMatch(/\.pf98-connect\.pf98-connect\s*\{\s*display:block/));
});
describe('Brief 171 bare Messages',()=>{
  it.each(['none','unresolved'])('bare %s has three actions and unchanged white footer',kind=>{h.kind=kind;const compose=vi.fn();wrap(<InboxEmptyState onCompose={compose}/>);const actions=screen.getByTestId('inbox-empty-actions');expect(within(actions).getAllByRole('button')).toHaveLength(3);fireEvent.click(within(actions).getByRole('button',{name:/^Find a golfer/}));fireEvent.click(within(actions).getByRole('button',{name:/^Message a club or business/}));expect(compose).toHaveBeenCalledTimes(2);fireEvent.click(within(actions).getByRole('button',{name:/^Invite your playing partners/}));expect(h.invite).toHaveBeenCalledWith('messages_empty');expect(screen.getByRole('button',{name:'Message someone'})).toBeInTheDocument();});
});
describe('Brief 171 own social invite',()=>{
  const social=()=>wrap(<SocialListPage profileActorType="personal" profileActorId="me" profileUsername="me" profileDisplayName="Me" showInviteCard/>);
  it('card is neutral and only its button invites',()=>{social();const card=screen.getByTestId('social-invite-card');expect(card.tagName).toBe('DIV');expect(card.outerHTML).not.toMatch(/247,\s*147,\s*30|#F7931E|#f7931e/);fireEvent.click(within(card).getByRole('button',{name:'Invite friends'}));expect(h.invite).toHaveBeenCalledWith('social_list');});
  it('first three loaded avatars form the photo row',()=>{h.rows=[row('a','/a.jpg'),row('x',null),row('b','/b.jpg'),row('c','/c.jpg'),row('d','/d.jpg')];social();expect(Array.from(screen.getByTestId('social-invite-photos').querySelectorAll('img')).map(i=>i.getAttribute('src'))).toEqual(['/a.jpg','/b.jpg','/c.jpg']);});
  it('fewer than three loaded avatars omit the photo row',()=>{h.rows=[row('a','/a.jpg'),row('b','/b.jpg')];social();expect(screen.queryByTestId('social-invite-photos')).toBeNull();});
  it('other member has no own invite card',()=>{wrap(<SocialListPage profileActorType="personal" profileActorId="other" profileUsername="other" profileDisplayName="Other" showInviteCard/>);expect(screen.queryByTestId('social-invite-card')).toBeNull();});
});
describe('Brief 171 Add a golfer picker',()=>{
 const add=(onClose=vi.fn())=>wrap(<AddGolferSheet target={{coachUserId:'me'}} viewerId="me" golfers={golfers} onClose={onClose}/>);
 it('content-height picker has Close and no autofocus',()=>{const close=vi.fn();add(close);expect(document.querySelector('.coach122-tall')).toBeNull();expect(document.querySelector('[data-coach171]')).not.toBeNull();expect(screen.getByRole('textbox')).not.toHaveAttribute('autofocus');fireEvent.click(screen.getByRole('button',{name:'Close'}));expect(close).toHaveBeenCalledOnce();});
 it('rows share one card per group and statuses remain text',()=>{h.picker=[pick('golfer'),pick('none','b')];add();const card=document.querySelector('[data-coach-group-card=following]')!;expect(card.querySelectorAll('[data-coach-picker-row]')).toHaveLength(2);const status=card.querySelector('[data-coach-status=golfer] .coach122-status');expect(status).not.toBeNull();expect(status).not.toHaveClass('coach122-add');expect(status?.tagName).toBe('SPAN');expect(card.querySelector('.coach122-avatar-40')).not.toBeNull();});
 it('clear empties search and releases its held height',()=>{add();const body=document.querySelector('[data-coach171]') as HTMLElement;vi.spyOn(body,'getBoundingClientRect').mockReturnValue({height:320} as DOMRect);const input=screen.getByRole('textbox');fireEvent.change(input,{target:{value:'Ben'}});expect(body.style.minHeight).toBe('320px');fireEvent.click(screen.getByRole('button',{name:'Clear search'}));expect(input).toHaveValue('');expect(body.style.minHeight).toBe('');});
 it('choosing Add enters unchanged dates without picker styling',()=>{h.picker=[pick()];add();fireEvent.click(document.querySelector('[data-coach-picker-row=a]')!);expect(document.querySelector('[data-coach-add-period]')).not.toBeNull();expect(document.querySelector('[data-coach171]')).toBeNull();});
});
