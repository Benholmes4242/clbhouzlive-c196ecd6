/** Brief 160: runtime coverage for the seven scoped fixes; translated UI copy
 * is not asserted with the project-standard react-i18next mock. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { MediaItem } from '@/features/review-v2/types';
import type { BoardEntry } from '@/features/tourhub/leaderboard/BoardTable';
import type { SlotTournament } from '@/features/clubhouse-tour/tourSlotRules';
import type { CourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import en from '@/locales/en/tourhub.json';

const f = vi.hoisted(() => ({
  items: [] as MediaItem[], analysis: { data: null as CourseHoleAnalysis | null, isSuccess: true, isError: false },
  existing: [] as { id: string }[], from: vi.fn(), photo: vi.fn(), video: vi.fn(), source: vi.fn(), own: vi.fn(),
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/lib/routeChrome', () => ({ claimOverlayChrome: vi.fn(), releaseOverlayChrome: vi.fn(), applyRouteChrome: vi.fn() }));
vi.mock('@/lib/toast', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(), ratings: { modalOpened: vi.fn(), sliderChanged: vi.fn(), submitted: vi.fn() } } }));
vi.mock('@/utils/invalidateCourseRatingCaches', () => ({ invalidateCourseRatingCaches: vi.fn() }));
vi.mock('@/components/AccessControl', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'author' }, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'author' } }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => f.analysis }));
vi.mock('@/lib/courseMedia/holePhotoExif', () => ({ readHolePhotoExif: async () => ({ capturedAt: null, captureDay: null, latitude: null, longitude: null }) }));
vi.mock('@/lib/courseMedia/libraryPlaceMedia', () => ({ submitLibraryPlacePhoto: f.photo, submitLibraryPlaceVideo: f.video, libraryImageSize: async () => ({ width: null, height: null }) }));
vi.mock('@/lib/courseMedia/holePhotoData', async original => ({ ...await original<typeof import('@/lib/courseMedia/holePhotoData')>(), fetchOwnMediaSources: f.own }));
vi.mock('@/components/course-media-tab/hooks/useCoursePlaceMedia', async original => ({ ...await original<typeof import('@/components/course-media-tab/hooks/useCoursePlaceMedia')>(), submitCoursePlaceMedia: f.source }));
vi.mock('@/features/post-v2/lib/golfPostReads', () => ({ fetchPlayedWithSuggestions: async () => [], readWithCandidates: async () => [], searchMembers: async () => [] }));
vi.mock('@/features/review-v2/hooks/useReviewMediaPipeline', () => ({ useReviewMediaPipeline: () => ({ items: f.items, count: f.items.length, pickerError: null, addFiles: vi.fn(), removeItem: vi.fn(), retryItem: vi.fn(), clearPickerError: vi.fn(),
  pendingMediaCount: () => 0, writeUploadedHolePhotos: vi.fn(), attachToReview: async () => ({ failed: 0, held: 0 }), pendingRemovals: () => [], commitRemovals: vi.fn(), discardRemovals: vi.fn(), uploadKey: null, startBackgroundPublish: vi.fn() }) }));
vi.mock('@/features/review-v2/hooks/useReviewHeaderFacts', () => ({ useReviewHeaderFacts: () => ({ avg: null, count: 0 }), headerScore: () => null }));
vi.mock('@/features/review-v2/hooks/useMyRatedScores', async original => ({ ...await original<typeof import('@/features/review-v2/hooks/useMyRatedScores')>(), useMyRatedScores: () => ({ data: [] }) }));
vi.mock('@/hooks/top100/useTop100Config', () => ({ useTop100Config: () => ({ subscoreMinRatings: 3 }) }));
vi.mock('@/hooks/useCourseTop100Standing', () => ({ useCourseTop100Standing: () => ({ data: null }) }));
vi.mock('@/components/courses/course-detail/about/useHeroReferenceLine', () => ({ useHeroReferenceLine: () => null }));
vi.mock('@/components/mentions/MentionsComposerInput', () => ({ MentionsComposerInput: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <textarea value={value} onChange={e => onChange(e.target.value)} /> }));
vi.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: () => ({ isRecording: false, stream: null, duration: 0, error: null, audioBlob: null, startRecording: vi.fn(), stopRecording: vi.fn(), resetRecording: vi.fn() }) }));
vi.mock('@/lib/transcribeAudio', () => ({ transcribeAudio: async () => '' }));
vi.mock('@/components/shared/media/MediaPreviewViewer', () => ({ MediaPreviewViewer: ({ items, initialIndex, onClose, onSetCover }: { items: { id: string; hlsUrl?: string }[]; initialIndex: number; onClose: () => void; onSetCover?: unknown }) => <div data-testid="media-preview" data-index={initialIndex} data-items={JSON.stringify(items)} data-cover={!!onSetCover}><button onClick={onClose}>Close preview</button></div> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: f.from, rpc: async () => ({ data: null, error: null }), functions: { invoke: async () => ({ data: {}, error: null }) },
  auth: { getUser: async () => ({ data: { user: { id: 'author' } }, error: null }), getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }) },
} }));

import { TourSlotView } from '@/features/clubhouse-tour/TourSlot';
import { slotLead } from '@/features/clubhouse-tour/slotLeadRules';
import { PostTaggedSection } from '@/features/post-v2/components/golf/PostTaggedSection';
import { ShotTagSheet } from '@/features/post-v2/components/golf/GolfPostSections';
import { MediaTray } from '@/features/review-v2/components/MediaTray';
import ReviewComposerV2 from '@/features/review-v2/ReviewComposerV2';
import { useReviewHoleTags } from '@/features/review-v2/hooks/useReviewHoleTags';
import { writeComposerHolePhoto, type ComposerHoleJob } from '@/lib/courseMedia/composerHolePhotos';
import { generateStreamHlsUrl } from '@/config/cloudflareStream';

const photo: MediaItem = { id: 'photo', type: 'image', previewUrl: 'blob:photo', status: 'uploaded', progress: 100, file: new File(['p'], 'p.jpg', { type: 'image/jpeg' }) };
const video: MediaItem = { id: 'video', type: 'video', previewUrl: 'blob:video', posterUrl: '/poster.jpg', status: 'uploaded', progress: 100, file: new File(['v'], 'v.mp4', { type: 'video/mp4' }), streamId: 'stream' };
const event = { id: 'event', name: 'Test Open', status: 'inprogress', event_type: 'stroke', start_date: '2026-12-10', end_date: '2026-12-13', venue_par: 70, current_round: 3, season: { year: 2026 } } as SlotTournament;
const leader = { id: 'leader', position: 1, score: -15, round_1: -5, round_2: -6, round_3: -4, today_round: 3, thru: 18, player: { id: 'leader', full_name: 'A Leader' } } as BoardEntry;
const runner = { ...leader, id: 'runner', position: 2, score: -14, player: { id: 'runner', full_name: 'A Runner' } };
const t = (key: string, opts: Record<string, unknown> = {}) => {
  let value: unknown = en;
  for (const part of key.split('.')) value = value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined;
  return typeof value === 'string' ? value.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(opts[k] ?? '')) : '';
};
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client()}>{children}</QueryClientProvider>;
const node = (root: ParentNode, selector: string) => { const value = root.querySelector<HTMLElement>(selector); if (!value) throw new Error(`Missing ${selector}`); return value; };
function wizard() {
  const qc = client();
  qc.setQueryData(['rv2-course', 'course'], { id: 'course', name: 'Worplesdon Golf Club' });
  qc.setQueryData(['rv2-existing', 'course', 'author'], null);
  qc.setQueryData(['rv2-me', 'author'], { display_name: 'Ben' });
  qc.setQueryData(['rv2-rating-count', 'course'], 0);
  return render(<QueryClientProvider client={qc}><MemoryRouter initialEntries={['/courses/course/rate']}><Routes><Route path="/courses/:courseId/rate" element={<ReviewComposerV2 />} /></Routes></MemoryRouter></QueryClientProvider>);
}
function shotSheet(onEditPhoto?: () => void) {
  return render(<ShotTagSheet open item={null} thumb={<img src="/p.jpg" alt="" />} courses={[{ id: 'course', name: 'Worplesdon Golf Club' }]} courseIndex={0} onCourseIndex={vi.fn()} holes={[4]} pars={new Map([[4, 4]])} tag={null} onChoose={vi.fn()} onClose={vi.fn()} onEditPhoto={onEditPhoto} />);
}
beforeEach(() => {
  vi.clearAllMocks(); sessionStorage.clear(); f.items = []; f.existing = []; f.analysis = { data: null, isSuccess: true, isError: false }; f.own.mockResolvedValue([]);
  f.photo.mockResolvedValue({ id: 'place' }); f.video.mockResolvedValue({ id: 'place' }); f.source.mockResolvedValue({ id: 'place' });
  f.from.mockImplementation((table: string) => { const q: Record<string, unknown> = {}; for (const key of ['select', 'eq', 'neq', 'not', 'in', 'or', 'order', 'limit', 'maybeSingle', 'single', 'insert', 'update']) q[key] = () => q;
    q.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: table === 'course_place_media' ? f.existing : [], error: null, count: 0 }).then(resolve); return q; });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('feed lead', () => {
  it('renders no lead avatars even with a populated avatar payload', () => {
    const view = render(<TourSlotView selection={{ tournament: event, tour: 'pga', state: 'live' }} board={[leader, runner]} image={null} onOpen={vi.fn()} />);
    expect(node(view.container, '[data-tour-slot-lead-kind="leader"]')).toBeInTheDocument();
    expect(view.container.querySelectorAll('.tour-slot-avatar, .tour-slot-avatars')).toHaveLength(0);
  });
  it('finished leader uses gross today and the lead line', () => { expect(slotLead({ tournament: event, tour: 'pga', state: 'live' }, [leader, runner], t)).toMatchObject({ heading: 'LEADER', detail: '66 today · Leads by 1' }); });
  it('in-progress leader uses Thru only followed by the margin', () => { expect(slotLead({ tournament: event, tour: 'pga', state: 'live' }, [{ ...leader, thru: 12 }, { ...runner, score: -13 }], t)?.detail).toBe('Thru 12 · Leads by 2'); });
  it('leader without a gap keeps Thru without an invented margin', () => { expect(slotLead({ tournament: event, tour: 'pga', state: 'live' }, [{ ...leader, thru: 12 }], t)?.detail).toBe('Thru 12'); });
});
describe('played-with focus', () => {
  it('opening the tag sheet never scrolls or moves the field, on open or viewport resize', () => {
    const viewport = Object.assign(new EventTarget(), { height: 600 });
    vi.stubGlobal('visualViewport', viewport);
    const view = render(<div id="root"><PostTaggedSection suggestions={[]} tagged={[]} onToggle={vi.fn()} search={async () => []} selfId="author" /></div>);
    const root = node(view.container, '#root');
    const field = node(view.container, '.pw-field');
    vi.spyOn(field, 'getBoundingClientRect').mockImplementation(() => ({ x: 0, y: 300 - root.scrollTop, top: 300 - root.scrollTop, left: 16, right: 374, bottom: 346 - root.scrollTop, width: 358, height: 46, toJSON: () => ({}) }));
    // Brief 220: the field is a button that opens the sheet; nothing on the page is measured or moved.
    expect(view.container.querySelector('input')).toBeNull();
    fireEvent.click(screen.getByTestId('tagged-open'));
    expect(screen.getByTestId('tag-people-sheet')).toBeInTheDocument();
    expect(root.scrollTop).toBe(0); expect(field.style.top).toBe('');
    root.scrollTop = 100;
    act(() => { viewport.dispatchEvent(new Event('resize')); });
    expect(root.scrollTop).toBe(100);
    fireEvent.click(screen.getByTestId('tag-sheet-done')); root.scrollTop = 100;
    act(() => { viewport.dispatchEvent(new Event('resize')); });
    expect(root.scrollTop).toBe(100);
  });
  it('never pins the field; the list scrolls inside the sheet only while it is open', () => {
    const view = render(<PostTaggedSection suggestions={[{ id: 'p', name: 'Person', avatarUrl: null, username: null, sameRound: false, lastInteraction: '' }]} tagged={[]} onToggle={vi.fn()} search={async () => []} selfId="author" />);
    // Brief 220: no inline dropdown. The list lives in the sheet, which contains its own scrolling.
    fireEvent.click(screen.getByTestId('tagged-open'));
    expect(node(view.container, '.pw-field').style.position).toBe(''); expect(view.container.querySelector('.pw-tagged-results')).toBeNull();
    expect(screen.getByTestId('tag-list')).toHaveAttribute('data-sheet-no-swipe');
    expect(readFileSync('src/styles/post-wizard128.css', 'utf8')).toMatch(/\.pw-tag-list\{[^}]*overflow-y:auto;overscroll-behavior:contain/);
    fireEvent.click(screen.getByTestId('tag-sheet-done')); expect(node(view.container, '.pw-field').style.position).toBe(''); expect(screen.queryByTestId('tag-list')).toBeNull();
  });
  it('removes the review SubmitBar while active and restores it on Done', () => {
    const view = wizard(); expect(view.container.querySelector('[data-submit-appearance]')).not.toBeNull();
    fireEvent.click(node(view.container, '[data-testid="post-tagged"] [data-testid="tagged-open"]')); expect(view.container.querySelector('[data-submit-appearance]')).toBeNull();
    fireEvent.click(screen.getByTestId('tag-sheet-done')); expect(view.container.querySelector('[data-submit-appearance="step1"]')).not.toBeNull();
  });
});
describe('review preview tray', () => {
  it.each(['pending', 'uploading', 'failed', 'uploaded'] as const)('opens the local tile in %s status', status => {
    const onOpen = vi.fn(); const view = render(<MediaTray appearance="step1" items={[{ ...photo, status }]} onPick={vi.fn()} onRemove={vi.fn()} onOpen={onOpen} />);
    fireEvent.click(node(view.container, '.rw-tile')); expect(onOpen).toHaveBeenCalledWith(0);
  });
  it('chip, remove and Retry each stay isolated from preview', () => {
    const onOpen = vi.fn(), onRemove = vi.fn(), onRetry = vi.fn(), chip = vi.fn();
    render(<MediaTray appearance="step1" items={[{ ...photo, status: 'failed' }]} onPick={vi.fn()} onRemove={onRemove} onRetry={onRetry} onOpen={onOpen} renderChip={() => <button onClick={chip}>Tag</button>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tag' })); fireEvent.click(screen.getByRole('button', { name: 'Remove' })); fireEvent.click(screen.getByRole('button', { name: 'Retry upload' }));
    expect(chip).toHaveBeenCalledOnce(); expect(onRemove).toHaveBeenCalledWith(photo.id); expect(onRetry).toHaveBeenCalledWith(photo.id); expect(onOpen).not.toHaveBeenCalled();
  });
  it('numbers photos/videos independently and handles Enter and Space', () => {
    const onOpen = vi.fn(); render(<MediaTray appearance="step1" items={[photo, video, { ...photo, id: 'second' }]} onPick={vi.fn()} onRemove={vi.fn()} onOpen={onOpen} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'View video 1' }), { key: 'Enter' }); fireEvent.keyDown(screen.getByRole('button', { name: 'View photo 2' }), { key: ' ' });
    expect(onOpen.mock.calls).toEqual([[1], [2]]);
  });
  it('mounts the shared viewer at the tapped index without a cover action', () => {
    f.items = [photo, video]; const view = wizard(); fireEvent.click(node(view.container, '.rw-tile[aria-label="View video 1"]'));
    expect(screen.getByTestId('media-preview')).toHaveAttribute('data-index', '1'); expect(screen.getByTestId('media-preview')).toHaveAttribute('data-cover', 'false');
    expect(document.body.contains(screen.getByTestId('media-preview'))).toBe(true); fireEvent.click(screen.getByText('Close preview')); expect(screen.queryByTestId('media-preview')).toBeNull();
  });
  it('existing remote Stream video supplies HLS but a local blob does not', () => {
    f.items = [video, { ...video, id: 'existing', previewUrl: '/remote.mp4', status: 'existing', file: undefined }]; const view = wizard(); fireEvent.click(node(view.container, '.rw-tile'));
    const items = JSON.parse(screen.getByTestId('media-preview').getAttribute('data-items')!); expect(items[0].hlsUrl).toBeUndefined(); expect(items[1].hlsUrl).toBe(generateStreamHlsUrl('stream'));
  });
});
describe('shared shot tagging', () => {
  it('review chip offers places without holes, closes on Clubhouse and updates its label', async () => {
    f.items = [photo]; const view = wizard(); fireEvent.click(node(view.container, '[data-hole-chip="untagged"]'));
    const sheet = screen.getByTestId('shot-tag-sheet'); expect(sheet).toHaveTextContent("What's in this shot?"); expect(sheet).toHaveTextContent('Somewhere else'); expect(sheet).toHaveTextContent('Worplesdon Golf Club'); expect(screen.queryByText('Edit photo')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Clubhouse' })); expect(screen.queryByTestId('shot-tag-sheet')).toBeNull();
    await waitFor(() => expect(node(view.container, '[data-hole-chip="tagged"]')).toHaveTextContent('Clubhouse'));
  });
  it('omits the optional Edit photo control', () => { shotSheet(); expect(screen.queryByText('Edit photo')).toBeNull(); expect(screen.getByRole('button', { name: 'Hole 4' })).toHaveTextContent('Par 4'); });
  it('preserves Edit photo for the post caller', () => { const edit = vi.fn(); shotSheet(edit); fireEvent.click(screen.getByText('Edit photo')); expect(edit).toHaveBeenCalledOnce(); });
  it('hole/place choices are mutually exclusive in either direction', () => {
    f.analysis.data = { available: true, holes: [{ hole_no: 4, par: 4 }] } as CourseHoleAnalysis;
    const { result } = renderHook(() => useReviewHoleTags('course', 'author', [photo]), { wrapper });
    act(() => result.current.assign(photo.id, 4)); act(() => result.current.assignPlace(photo.id, 'clubhouse'));
    expect(result.current.assignments).toEqual({}); expect(result.current.places).toEqual({ photo: 'clubhouse' });
    act(() => result.current.assign(photo.id, 4)); expect(result.current.places).toEqual({}); expect(result.current.assignments).toEqual({ photo: 4 });
    act(() => result.current.unassign(photo.id)); expect(result.current.assignments).toEqual({}); expect(result.current.places).toEqual({});
  });
  it('place-only capture exists without holes and excludes removed shots', () => {
    const { result, rerender } = renderHook(({ items }) => useReviewHoleTags('course', 'author', items), { initialProps: { items: [photo, video] }, wrapper });
    act(() => { result.current.assignPlace(photo.id, 'clubhouse'); result.current.assignPlace(video.id, 'practice'); });
    expect(result.current.holes).toEqual([]); expect(result.current.capture()).toMatchObject({ assignments: {}, places: { photo: 'clubhouse', video: 'practice' }, proofScoreId: null });
    rerender({ items: [photo] }); expect(result.current.capture()?.places).toEqual({ photo: 'clubhouse' }); rerender({ items: [] }); expect(result.current.capture()).toBeUndefined();
  });
  it('uses sorted walk holes and positive pars only', () => {
    f.analysis.data = { available: true, holes: [{ hole_no: 4, par: 4 }, { hole_no: 2, par: 0 }] } as CourseHoleAnalysis;
    const { result } = renderHook(() => useReviewHoleTags('course', 'author', []), { wrapper }); expect(result.current.holes).toEqual([2, 4]); expect([...result.current.pars]).toEqual([[4, 4]]); expect(result.current.ready).toBe(true);
  });
});
describe('optional personal place publication', () => {
  const job: ComposerHoleJob = { courseId: 'course', assignments: {}, places: { photo: 'clubhouse', video: 'practice' }, knownHoles: [], proofScoreId: null };
  it('business place tags write nothing', async () => { await writeComposerHolePhoto({ ...job, personal: false }, 'author', photo, '/uploaded.jpg'); expect(f.from).not.toHaveBeenCalled(); expect(f.photo).not.toHaveBeenCalled(); });
  it('personal photo writes once and a duplicate callback writes no second row', async () => {
    await writeComposerHolePhoto({ ...job, personal: true }, 'author', photo, '/uploaded.jpg'); expect(f.photo).toHaveBeenCalledExactlyOnceWith(photo.file, '/uploaded.jpg', 'course', 'author', 'clubhouse');
    f.existing = [{ id: 'place' }]; await writeComposerHolePhoto({ ...job, personal: true }, 'author', photo, '/uploaded.jpg'); expect(f.photo).toHaveBeenCalledOnce();
  });
  it('personal video uses the Stream place writer', async () => { await writeComposerHolePhoto(job, 'author', video, generateStreamHlsUrl('stream')); expect(f.video).toHaveBeenCalledExactlyOnceWith(video.file, 'stream', 'course', 'author', 'practice'); });
  it('existing media reuses an owned source', async () => { const source = { url: '/uploaded.jpg', mediaType: 'image' }; f.own.mockResolvedValue([source]); await writeComposerHolePhoto(job, 'author', { ...photo, file: undefined }, '/uploaded.jpg'); expect(f.source).toHaveBeenCalledExactlyOnceWith('course', 'author', source, 'clubhouse'); });
  it('a failed place write never rejects review publication', async () => { f.photo.mockRejectedValue(new Error('offline')); await expect(writeComposerHolePhoto(job, 'author', photo, '/uploaded.jpg')).resolves.toBeUndefined(); });
});
describe('footer and pro gaps', () => {
  it('step one reserves measured footer height plus 24 and score keeps footer height', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) { return { x: 0, y: 0, top: 0, left: 0, right: 390, bottom: this.classList.contains('rw-footer') ? 100 : 0, width: 390, height: this.classList.contains('rw-footer') ? 100 : 0, toJSON: () => ({}) }; });
    const view = wizard(); expect(node(view.container, '[data-review-step]').style.paddingBottom).toBe('124px'); fireEvent.click(node(view.container, '[data-submit-appearance="step1"] button')); expect(node(view.container, '[data-review-step]').style.paddingBottom).toBe('0px');
  });
  it('receipt adds a 24px footer gap', () => { expect(readFileSync('src/features/review-v2/components/reviewReceipt.css', 'utf8')).toContain('.receipt-content{padding-bottom:calc(var(--receipt-footer-height,130px) + 24px)}'); });
  it('pro bag and Ask geometry stays scoped to tp114', () => { const css = readFileSync('src/features/pro-profile/tour-pro114.css', 'utf8'); expect(css).toContain('.tp114 .pro-bag-row:first-child { padding-top:11px; }'); expect(css).toContain('.tp114 [data-pro-ask] .pro-ask-card, .tp114 [data-pro-ask] .pro-ask-list, .tp114 [data-pro-ask] .pro-profile-add { margin:14px 16px 0; }'); });
});
