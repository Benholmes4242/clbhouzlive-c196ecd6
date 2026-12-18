/** Brief 176: the post confirmation shows the wizard's tiles in a carousel.
 * Brief 171's setup and mocks are copied whole; no network and no translated-word assertions. */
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

void [useRef, act, within, StageComposer, GolfShotStrip, WizardDropArea, InboxEmptyState, SocialListPage, AddGolferSheet, wizardDragSlot, wizardDragDistance, three, strip, golfers, pick];
import { OutcomeStrip } from '@/features/post-v2/components/PostSuccessV2';
import { POST_OUTCOME_VIEWER_Z } from '@/lib/zLayers';
type Preview = NonNullable<SubmitResult['mediaPreviews']>[number];
const css = readFileSync('src/styles/post-wizard128.css', 'utf8');
const shot = (id: string, w?: number, h2?: number, extra: Partial<Preview> = {}): Preview => ({ id, type: 'image', url: `/${id}.jpg`, naturalWidth: w, naturalHeight: h2, ...extra });
const threeShots = (): Preview[] => [shot('a', 1280, 1600), shot('b', 1600, 900), shot('c', 1600, 900)];
const course = { courseId: 'course', courseName: 'Royal St George’s Golf Club' };
const posted = (extra: Partial<SubmitResult> = {}): SubmitResult => ({ ...result, mediaPreviews: threeShots(), ...extra });
const tiles = () => screen.getAllByTestId('outcome-tile');
const tile = (id: string) => tiles().find(t => t.dataset.mediaId === id)!;
const chip = (id: string) => tile(id).querySelector('.pw171-shot-chip');
const holeRow = () => document.querySelector('[data-outcome-fact="Hole pages"]');
const viewer = () => document.body.querySelector<HTMLElement>('.fixed.inset-0');
const snap = (extra: Partial<UploadJobSnapshot>): UploadJobSnapshot => ({ jobId: 'job', postId: 'post', phase: 'running', totalFiles: 3, completedFiles: 0, failedFiles: 0, overallProgress: 40, stage: 'uploading', bytesUploaded: 0, bytesTotal: 0, ...extra });
let style: HTMLStyleElement | null = null;
beforeEach(() => { style = document.createElement('style'); style.textContent = css; document.head.appendChild(style); });
afterEach(() => { style?.remove(); style = null; });

describe('Brief 176 §2 the wizard tiles, read-only', () => {
  it('1. three shots: 232 tall, 150 wide, gap 10, numbered, nothing editable', () => {
    wrap(<PostSuccessV2 result={posted()} onDone={() => {}}/>);
    expect(tiles().map(t => [t.style.width, t.style.height])).toEqual([['150px', '232px'], ['150px', '232px'], ['150px', '232px']]);
    expect(tiles().map(t => t.dataset.mediaId)).toEqual(['a', 'b', 'c']);
    expect(tiles().map(t => t.querySelector('.pw-strip-number')?.textContent)).toEqual(['1', '2', '3']);
    const stripEl = screen.getByTestId('outcome-strip');
    expect(getComputedStyle(stripEl).gap).toBe('10px');
    expect(stripEl.children).toHaveLength(3);
    expect(stripEl.querySelector('button,.pw171-strip-edit,.pw171-strip-add,[data-testid=shot-chip],[data-testid=strip-edit]')).toBeNull();
    expect(document.querySelector('.pw-strip-hint,[data-testid=hole-line]')).toBeNull();
    for (const t of tiles()) { expect(t).toHaveClass('pw171-tile', 'pw-outcome-tile'); expect(t).toHaveAttribute('role', 'button'); expect(t.tabIndex).toBe(0); expect(t.style.borderRadius).toBe('18px'); expect(t.dataset.state).toBe(''); }
    expect(stripEl.parentElement!.firstElementChild).toBe(stripEl);
  });
  it('2. one landscape shot is a single 360×360 tile', () => {
    wrap(<PostSuccessV2 result={posted({ mediaPreviews: [shot('b', 1600, 900)] })} onDone={() => {}}/>);
    expect(tiles()).toHaveLength(1);
    expect([tiles()[0].style.width, tiles()[0].style.height]).toEqual(['360px', '360px']);
  });
  it('3. a video with a duration shows its length and the play mark; without one, its number', () => {
    wrap(<PostSuccessV2 result={posted({ mediaPreviews: [shot('v', 1080, 1920, { type: 'video', duration: 24 }), shot('w', 1080, 1920, { type: 'video', duration: null }), shot('a', 1280, 1600)] })} onDone={() => {}}/>);
    expect(tile('v').querySelector('.pw-strip-duration')).toHaveTextContent('0:24');
    expect(tile('v').querySelector('.pw-strip-play svg')).toHaveAttribute('width', '22');
    expect(tile('v').querySelector('.pw-strip-number')).toBeNull();
    expect(tile('v').style.width).toBe('150px');
    expect(tile('v')).toHaveAttribute('aria-label', 'Video 1');
    expect(tile('w').querySelector('.pw-strip-duration,.pw-strip-play')).toBeNull();
    expect(tile('w').querySelector('.pw-strip-number')).toHaveTextContent('2');
    expect(tile('a')).toHaveAttribute('aria-label', 'Photo 3');
  });
  it('10. a text-only result has no strip', () => {
    wrap(<PostSuccessV2 result={{ ...result, mediaPreviews: undefined }} onDone={() => {}}/>);
    expect(screen.queryByTestId('outcome-strip')).toBeNull();
    expect(document.querySelector('.pw-outcome-content')!.firstElementChild).toHaveClass('pw-outcome-status');
    cleanup();
    wrap(<PostSuccessV2 result={{ ...result, mediaPreviews: [] }} onDone={() => {}}/>);
    expect(screen.queryByTestId('outcome-strip')).toBeNull();
  });
});

describe('Brief 176 §3 hole chips follow the Hole pages row', () => {
  const tags = [{ ...course, hole: 4 }, { ...course, hole: 9 }, { ...course, hole: 12 }];
  it('4. live with a completed job: chips only on the confirmed shots, and the row reads as today', () => {
    h.snapshot = snap({ phase: 'complete', completedFiles: 3, savedHoleTags: [{ itemId: 'a', courseId: 'course', hole: 4 }, { itemId: 'c', courseId: 'course', hole: 12 }] });
    wrap(<PostSuccessV2 result={posted({ kind: 'uploading', jobId: 'job', holeTags: tags })} onDone={() => {}}/>);
    expect(chip('a')).toHaveTextContent('Hole 4');
    expect(chip('c')).toHaveTextContent('Hole 12');
    expect(chip('b')).toBeNull();
    expect(chip('a')!.tagName).toBe('SPAN');
    expect(chip('a')).toHaveAttribute('data-tagged', 'true');
    expect(chip('a')!.querySelector('svg')).toHaveAttribute('width', '11');
    expect(holeRow()!.querySelector('b')).toHaveTextContent('2 shots on the 4th, 12th');
    for (const t of tiles()) expect(t.dataset.state).toBe('');
  });
  it('5. scheduled with holeTags: no chips and no Hole pages row', () => {
    wrap(<PostSuccessV2 result={posted({ kind: 'scheduled', holeTags: [{ ...course, hole: 4, itemId: 'a' }] })} onDone={() => {}}/>);
    expect(tiles()).toHaveLength(3);
    expect(document.querySelector('.pw171-shot-chip')).toBeNull();
    expect(holeRow()).toBeNull();
  });
  it('11. an edit sizes tiles from its dimensions and puts chips on the tagged shots', () => {
    wrap(<PostSuccessV2 result={posted({ isEdit: true, holeTags: [{ ...course, hole: 4, itemId: 'a' }, { ...course, hole: 12, itemId: 'c' }] })} onDone={() => {}}/>);
    expect(tiles().map(t => t.style.width)).toEqual(['150px', '150px', '150px']);
    expect(chip('a')).toHaveTextContent('Hole 4');
    expect(chip('b')).toBeNull();
    expect(chip('c')).toHaveTextContent('Hole 12');
    expect(holeRow()!.querySelector('b')).toHaveTextContent('2 shots on the 4th, 12th');
  });
  it('a hole tag without an item id draws no chip but keeps its row', () => {
    wrap(<PostSuccessV2 result={posted({ holeTags: [{ ...course, hole: 4 }] })} onDone={() => {}}/>);
    expect(document.querySelector('.pw171-shot-chip')).toBeNull();
    expect(holeRow()).not.toBeNull();
  });
});

describe('Brief 176 §4 upload states', () => {
  it('6. uploading: done, uploading with the spinner, waiting; no chips and no hint', () => {
    h.snapshot = snap({ completedFiles: 1, currentItemId: 'b' });
    wrap(<PostSuccessV2 result={posted({ kind: 'uploading', jobId: 'job', holeTags: [{ ...course, hole: 4, itemId: 'a' }] })} onDone={() => {}}/>);
    expect(tiles().map(t => t.dataset.state)).toEqual(['done', 'uploading', 'waiting']);
    expect(tile('b').querySelector('.pw-outcome-spin')).not.toBeNull();
    expect(document.querySelectorAll('.pw-outcome-spin')).toHaveLength(1);
    expect(getComputedStyle(tile('c').querySelector('img')!).opacity).toBe('0.4');
    expect(getComputedStyle(tile('a').querySelector('img')!).opacity).not.toBe('0.4');
    expect(document.querySelector('.pw171-shot-chip')).toBeNull();
    expect(document.querySelector('.pw-outcome-hint,.pw-strip-hint')).toBeNull();
  });
  it('uploading without a current item id marks the tile at completedFiles', () => {
    h.snapshot = snap({ completedFiles: 2 });
    wrap(<PostSuccessV2 result={posted({ kind: 'uploading', jobId: 'job' })} onDone={() => {}}/>);
    expect(tiles().map(t => t.dataset.state)).toEqual(['done', 'done', 'uploading']);
  });
  it('publishing (every file up) marks every tile done', () => {
    h.snapshot = snap({ completedFiles: 3, stage: 'publishing', currentItemId: 'c' });
    wrap(<PostSuccessV2 result={posted({ kind: 'uploading', jobId: 'job' })} onDone={() => {}}/>);
    expect(tiles().map(t => t.dataset.state)).toEqual(['done', 'done', 'done']);
    expect(document.querySelector('.pw-outcome-spin')).toBeNull();
  });
  it('7. failed on b: the mark is on b, the page does not close on tap, Done still does', () => {
    h.snapshot = snap({ phase: 'failed', completedFiles: 1, currentItemId: 'b' });
    const done = vi.fn();
    wrap(<PostSuccessV2 result={posted({ kind: 'uploading', jobId: 'job' })} onDone={done}/>);
    expect(tiles().map(t => t.dataset.state)).toEqual(['done', 'failed', 'waiting']);
    expect(tile('b').querySelector('.pw-outcome-bad')).toHaveTextContent('!');
    expect(document.querySelectorAll('.pw-outcome-bad')).toHaveLength(1);
    expect(document.querySelector('.pw171-shot-chip')).toBeNull();
    fireEvent.click(screen.getByRole('dialog'));
    expect(done).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(done).toHaveBeenCalledOnce();
  });
  it('the strip follows the shot going up, and the failed shot once', () => {
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollTo', { configurable: true, writable: true, value: scrollTo });
    Object.defineProperty(HTMLElement.prototype, 'offsetLeft', { configurable: true, get(this: HTMLElement) { return this.dataset.mediaId === 'b' ? 266 : this.dataset.mediaId === 'c' ? 576 : 16; } });
    try {
      const view = render(<OutcomeStrip result={posted()} snapshot={snap({ completedFiles: 1, currentItemId: 'b' })} mode="uploading"/>);
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 210, behavior: 'smooth' });
      view.rerender(<OutcomeStrip result={posted()} snapshot={snap({ completedFiles: 1, currentItemId: 'b', overallProgress: 60 })} mode="uploading"/>);
      expect(scrollTo).toHaveBeenCalledTimes(1);
      view.rerender(<OutcomeStrip result={posted()} snapshot={snap({ completedFiles: 2, currentItemId: 'c' })} mode="uploading"/>);
      expect(scrollTo).toHaveBeenLastCalledWith({ left: 520, behavior: 'smooth' });
      view.rerender(<OutcomeStrip result={posted()} snapshot={snap({ phase: 'failed', completedFiles: 2, currentItemId: 'c' })} mode="failed"/>);
      view.rerender(<OutcomeStrip result={posted()} snapshot={snap({ phase: 'failed', completedFiles: 2, currentItemId: 'c' })} mode="failed"/>);
      expect(scrollTo).toHaveBeenCalledTimes(3);
      scrollTo.mockClear(); cleanup();
      render(<OutcomeStrip result={posted()} snapshot={null} mode="live"/>);
      expect(scrollTo).not.toHaveBeenCalled();
    } finally { delete (HTMLElement.prototype as unknown as Record<string, unknown>).scrollTo; delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetLeft; }
  });
});

describe('Brief 176 §2 and §6 taps', () => {
  it('8. a tile or the strip gap never closes the page; the status area still does', () => {
    const done = vi.fn();
    wrap(<PostSuccessV2 result={posted()} onDone={done}/>);
    fireEvent.click(tile('b'));
    fireEvent.click(screen.getByTestId('outcome-strip'));
    expect(done).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector('.pw-outcome-status')!);
    expect(done).toHaveBeenCalledOnce();
  });
  it('9. tile 2 opens the viewer at 2 / 3 above the confirmation; taps inside it never close the page', () => {
    const done = vi.fn();
    wrap(<PostSuccessV2 result={posted()} onDone={done}/>);
    expect(viewer()).toBeNull();
    fireEvent.click(tile('b'));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
    expect(POST_OUTCOME_VIEWER_Z).toBe(12501);
    expect(Number(viewer()!.style.zIndex)).toBeGreaterThanOrEqual(12501);
    expect(Number(viewer()!.style.zIndex)).toBeGreaterThan(Number(screen.getByRole('dialog').style.zIndex));
    expect(viewer()!.parentElement).toBe(document.body);
    expect(screen.getByRole('dialog').contains(viewer())).toBe(false);
    fireEvent.click(viewer()!);
    for (const el of viewer()?.querySelectorAll('img') ?? []) fireEvent.click(el);
    expect(done).not.toHaveBeenCalled();
  });
  it('Enter and Space open the tile; the strip alone calls onOpen with the index', () => {
    const open = vi.fn();
    render(<OutcomeStrip result={posted()} snapshot={null} mode="live" onOpen={open}/>);
    fireEvent.keyDown(tile('c'), { key: 'Enter' });
    fireEvent.keyDown(tile('a'), { key: ' ' });
    fireEvent.keyDown(tile('b'), { key: 'a' });
    fireEvent.click(tile('b'));
    expect(open.mock.calls).toEqual([[2], [0], [1]]);
  });
});

describe('Brief 176 §5 to §7 source rules', () => {
  it('12. the photo card rules are gone and the strip rules carry the §5 values', () => {
    expect(css).not.toContain('.pw-outcome-hero');
    expect(css).not.toContain('.pw-outcome-count');
    expect(css).toContain('.pw-hero-photo,.pw-hero-photo img{');
    expect(css).toContain('.pw-outcome-strip{display:flex;gap:10px;margin:0 -16px;padding:0 16px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;position:relative}');
    expect(css).toContain('.pw-outcome-strip::-webkit-scrollbar{display:none}');
    expect(css).toContain('.pw-outcome-tile{cursor:pointer;-webkit-touch-callout:none;user-select:none}');
    expect(css).toContain('.pw-outcome-tile[data-state=waiting] img{opacity:.4}');
    expect(css).toContain('.pw-outcome-spin{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;background:rgba(10,10,12,.6);border:1px solid rgba(255,255,255,.18);pointer-events:none}');
    expect(css).toContain('.pw-outcome-spin::after{content:"";position:absolute;inset:6px;border-radius:50%;border:2px solid rgba(255,255,255,.25);border-top-color:#F8FAFC;animation:pw-outcome-spin .9s linear infinite}');
    expect(css).toContain('@keyframes pw-outcome-spin{to{transform:rotate(360deg)}}');
    expect(css).toMatch(/\.pw-outcome-bad\{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;background:var\(--pw-red\);color:#fff;display:grid;place-items:center;font-size:14px;font-weight:\d+;pointer-events:none\}/);
    expect(css).toMatch(/@media\(prefers-reduced-motion:reduce\)\{[^@]*\.pw-outcome-spin::after\{animation:none\}\}/);
    expect(css).toContain('.pw-outcome-status{margin-top:18px;padding:0 4px}');
  });
  it('the photo card is gone from the confirmation and both producers pass the tile facts', () => {
    const page = readFileSync('src/features/post-v2/components/PostSuccessV2.tsx', 'utf8');
    expect(page).not.toMatch(/PostCard|outcome-hero|pw-outcome-count/);
    for (const file of ['src/features/post-v2/hooks/usePostSubmit.ts', 'src/features/post-v2/StageComposer.tsx']) {
      const text = readFileSync(file, 'utf8');
      const previews = text.split('\n').find(line => /^\s*mediaPreviews: /.test(line))!;
      for (const field of ['naturalWidth: m.naturalWidth', 'naturalHeight: m.naturalHeight', 'frame: m.frame', 'crop: m.crop ?? null', "duration: m.type === 'video' ? videoDuration(m) ?? null : null"]) expect(previews).toContain(field);
      expect(text).toMatch(/hole: choice\.tag\.hole, itemId \}/);
    }
  });
  it('a local file gets its own object URL, revoked when the page goes; a remote URL never is', () => {
    const file = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    const view = wrap(<PostSuccessV2 result={posted({ mediaPreviews: [{ id: 'a', type: 'image', file }, shot('b', 1600, 900)] })} onDone={() => {}}/>);
    expect(tile('a').querySelector('img')).toHaveAttribute('src', 'blob:owned');
    expect(tile('b').querySelector('img')).toHaveAttribute('src', '/b.jpg');
    view.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:owned');
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith('/b.jpg');
  });
});
