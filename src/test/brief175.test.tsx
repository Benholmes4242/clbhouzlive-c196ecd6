/** Brief 175: review wizard tiles take the post wizard's geometry, and a shot
 * tile opens the one shared viewer in both wizards. The composer setup is
 * brief171's, copied whole; structure only, no translated-word assertions. */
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


const hls = vi.hoisted(() => ({ attach: vi.fn((_el: unknown, _url: string, _done: () => void) => ({ detach: () => {} })) }));
vi.mock('@/components/explore-tab-new/courseled/tileHlsPlayer', async original => ({ ...await original<typeof import('@/components/explore-tab-new/courseled/tileHlsPlayer')>(), attachTileHls: hls.attach }));
import { generateStreamHlsUrl } from '@/config/cloudflareStream';
import { MediaTray } from '@/features/review-v2/components/MediaTray';
import type { MediaItem } from '@/features/review-v2/types';
import { MEDIA_PREVIEW_Z, POST_COMPOSER_Z, POST_COMPOSER_VIEWER_Z } from '@/lib/zLayers';
import { resetOverlayLayersForTests } from '@/lib/overlayLayers';

const shot = (id: string, extra: Partial<MediaItem> = {}): MediaItem => ({ id, type: 'image', previewUrl: `https://m.test/${id}.jpg`, status: 'uploaded', progress: 100, ...extra });
const tray = (items: MediaItem[], props: Partial<React.ComponentProps<typeof MediaTray>> = {}) => render(<MediaTray appearance="step1" items={items} onPick={vi.fn()} onRemove={vi.fn()} {...props} />);
const px = (el: Element) => [(el as HTMLElement).style.width, (el as HTMLElement).style.height];
const viewer = () => document.body.querySelector<HTMLElement>('.fixed.inset-0');
const mount = async (items: StageMediaItem[]) => { h.media = items; const view = wrap(<StageComposer onClose={() => {}} />); await waitFor(() => expect(screen.getAllByTestId('strip-tile')).toHaveLength(items.length)); return view; };
const video = (extra: Partial<StageMediaItem> = {}) => media('v', { type: 'video', duration: 42, ...extra });
beforeEach(() => resetOverlayLayersForTests());

describe('Brief 175 §1 review wizard tiles', () => {
  it('one 1600×900 image is 360 tall and 360 wide', () => {
    const { container } = tray([shot('a', { width: 1600, height: 900 })]);
    expect(px(container.querySelector('.rw-tile')!)).toEqual(['360px', '360px']);
    expect(px(container.querySelector('[data-step1-add]')!)).toEqual(['110px', '360px']);
  });
  it('three images of unknown size are each 300×225 with a 120×300 Add tile', () => {
    const { container } = tray([shot('a'), shot('b'), shot('c')]);
    const tiles = [...container.querySelectorAll('.rw-tile')];
    expect(tiles).toHaveLength(3);
    for (const tile of tiles) expect(px(tile)).toEqual(['225px', '300px']);
    expect(px(container.querySelector('[data-step1-add]')!)).toEqual(['120px', '300px']);
  });
  it('a portrait shot is floored at 0.6 of the height', () => {
    const { container } = tray([shot('a', { width: 600, height: 1200 }), shot('b')]);
    expect(px(container.querySelector('.rw-tile')!)).toEqual(['180px', '300px']);
  });
  it('tiles and Add carry radius 18, the strip gap 10 and the dashed edge', () => {
    const { container } = tray([shot('a'), shot('b')]);
    expect((container.querySelector('.rw-tile') as HTMLElement).style.borderRadius).toBe('18px');
    expect((container.querySelector('.rw-strip') as HTMLElement).style.gap).toBe('10px');
    const add = container.querySelector('[data-step1-add]') as HTMLElement;
    expect(add.style.borderRadius).toBe('18px');
    expect(add.style.border).toBe('1.5px dashed rgba(255,255,255,0.22)');
    expect(add.style.gap).toBe('6px');
    expect(add.querySelector('svg')).toHaveAttribute('width', '22');
    const word = add.querySelector('span') as HTMLElement;
    expect(word.style.fontSize).toBe('13px');
    expect(word.style.fontWeight).toBe('600');
    expect(word.style.textTransform).toBe('none');
    expect(add.parentElement!.lastElementChild).toBe(add);
  });
  it('Add keeps its label, marker and picker tap', () => {
    const { container } = tray([shot('a')]);
    const add = screen.getByRole('button', { name: 'Add photo or video' });
    expect(add).toHaveAttribute('data-step1-add', 'more');
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    const click = vi.spyOn(input, 'click');
    fireEvent.click(add);
    expect(click).toHaveBeenCalledOnce();
  });
  it('keeps the hole chip, the remove button and the retry overlay on the larger tiles', () => {
    const remove = vi.fn(), retry = vi.fn(), open = vi.fn();
    const { container } = tray([shot('a'), shot('b', { status: 'failed', progress: 0 })], { onRemove: remove, onRetry: retry, onOpen: open, renderChip: it => <span data-chip-probe={it.id} /> });
    expect(container.querySelectorAll('[data-chip-probe]')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Retry upload' }));
    expect(retry).toHaveBeenCalledWith('b');
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
    expect(remove).toHaveBeenCalledWith('a');
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'View photo 2' }));
    expect(open).toHaveBeenCalledWith(1);
  });
  it('video tiles keep their duration and play marks', () => {
    const { container } = tray([shot('v', { type: 'video', durationSeconds: 75, posterUrl: 'https://m.test/p.jpg' })]);
    expect(container.querySelector('.rw-duration')).toHaveTextContent('1:15');
    expect(container.querySelector('.rw-play')).not.toBeNull();
  });
  it('the empty state is still the 92×116 Add with the aside', () => {
    const { container } = tray([], { emptyAside: <span data-aside /> });
    const add = container.querySelector('[data-step1-add]') as HTMLElement;
    expect(add).toHaveAttribute('data-step1-add', 'empty');
    expect(add.className).toBe('rw-add');
    expect(add.getAttribute('style')).toBeNull();
    expect(add.querySelector('svg')).toBeNull();
    expect(readFileSync('src/styles/review-wizard130.css', 'utf8')).toMatch(/\.rw-add\{[^}]*width:92px;height:116px/);
    expect(add.nextElementSibling?.querySelector('[data-aside]')).not.toBeNull();
    expect(container.querySelector('.rw-strip')).toBeNull();
  });
  it('the default appearance keeps its 72px tiles', () => {
    const { container } = render(<MediaTray items={[shot('a')]} onPick={vi.fn()} onRemove={vi.fn()} />);
    expect(container.querySelector('.rw-tile')).toBeNull();
    expect((container.querySelector('img')!.parentElement as HTMLElement).style.width).toBe('72px');
  });
});

describe('Brief 175 §2 one viewer for both wizards', () => {
  it('tapping photo 2 of 3 opens the viewer at 2 / 3 without the editor, and closing leaves the composer as it was', async () => {
    await mount(three());
    const before = screen.getByTestId('golf-strip').outerHTML.replace(/ data-shown="true"/g, '');
    expect(screen.queryByText('2 / 3')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(viewer()!.parentElement).toBe(document.body);
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(screen.queryByText('2 / 3')).toBeNull());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getAllByTestId('strip-tile')).toHaveLength(3);
    expect(screen.getByTestId('golf-strip').outerHTML.replace(/ data-shown="true"/g, '')).toBe(before);
    expect(screen.getAllByTestId('strip-tile')[1]).toHaveAttribute('data-shown', 'true');
  });
  it('the viewer draws above the composer', async () => {
    expect(MEDIA_PREVIEW_Z).toBeLessThan(POST_COMPOSER_Z);
    expect(POST_COMPOSER_VIEWER_Z).toBe(POST_COMPOSER_Z + 2);
    const view = await mount(three());
    fireEvent.click(screen.getByRole('button', { name: 'Photo 1' }));
    const composerZ = Number((view.container.querySelector('.pw128-root') as HTMLElement).style.zIndex);
    expect(composerZ).toBe(POST_COMPOSER_Z);
    expect(Number(viewer()!.style.zIndex)).toBeGreaterThan(composerZ + 1);
  });
  it('the pencil on photo 2 still opens the editor at photo 2', async () => {
    await mount(three());
    fireEvent.click(screen.getByRole('button', { name: 'Edit photo 2' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('2/3');
    expect(screen.queryByText('2 / 3')).toBeNull();
    expect(viewer()).toBeNull();
  });
  it('video composer: the tile opens the viewer and its pencil opens the editor', async () => {
    await mount([video()]);
    fireEvent.click(screen.getByRole('button', { name: 'Video 1' }));
    expect(viewer()).not.toBeNull();
    expect(viewer()!.querySelector('video')).not.toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(viewer()).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Edit video 1' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(viewer()).toBeNull();
  });
  it('a local video carries no hlsUrl', async () => {
    await mount([video({ previewUrl: 'blob:local', streamId: 'stream-1' })]);
    fireEvent.click(screen.getByRole('button', { name: 'Video 1' }));
    expect(viewer()!.querySelector('video')).toHaveAttribute('src', 'blob:local');
    expect(hls.attach).not.toHaveBeenCalled();
  });
  it('a video with no streamId carries no hlsUrl', async () => {
    await mount([video({ previewUrl: 'https://m.test/v.mp4' })]);
    fireEvent.click(screen.getByRole('button', { name: 'Video 1' }));
    expect(viewer()!.querySelector('video')).toHaveAttribute('src', 'https://m.test/v.mp4');
    expect(hls.attach).not.toHaveBeenCalled();
  });
  it('an uploaded video with a streamId carries its hlsUrl', async () => {
    await mount([video({ previewUrl: 'https://m.test/v.mp4', streamId: 'stream-1' })]);
    fireEvent.click(screen.getByRole('button', { name: 'Video 1' }));
    const el = viewer()!.querySelector('video')!;
    expect(el.hasAttribute('src')).toBe(false);
    expect(hls.attach).toHaveBeenCalledOnce();
    expect(hls.attach.mock.calls[0][0]).toBe(el);
    expect(hls.attach.mock.calls[0][1]).toBe(generateStreamHlsUrl('stream-1'));
  });
});
