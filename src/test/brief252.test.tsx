/** Brief 252 — course badges only on the course page and club profile, the
 * honour sheet on phones, record holders open profiles, the squircle badge
 * shape, full names on the played tiles, Top 10% removed, attaching a round.
 * Structure only: no translated-word assertions; no request reaches the database. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync, readdirSync } from 'node:fs';
import type { StageMediaItem, StageCourse } from '@/features/post-v2/hooks/useStageComposer';
import type { ComposerRound } from '@/features/post-v2/lib/composerGolfRules';

const h = vi.hoisted(() => ({
  media: [] as unknown[], rounds: [] as unknown[], roundReads: 0, courses: {} as Record<string, string>,
  detail: null as unknown, photos: 0, videos: 0, track: vi.fn(), pro: false,
}));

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
vi.mock('@/features/post-v2/lib/composerGolfReads', () => ({
  readComposerRounds: async () => { h.roundReads += 1; return h.rounds; }, readComposerRound: async () => null,
  readClaimedCourse: async () => null, readNearbyCourse: async () => null,
  readGolfCourse: async (id: string) => (h.courses[id] ? { id, name: h.courses[id] } : null),
}));
vi.mock('@/features/post-v2/lib/postUploadController', () => ({ startPostUpload: vi.fn(), getJobSnapshot: () => null, subscribeToJob: () => () => {} }));
vi.mock('@/hooks/useMedianStatusBar', () => ({ setStatusBarStyleColor: vi.fn() }));
vi.mock('@/lib/routeChrome', () => ({ applyRouteChrome: vi.fn() }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/features/post-v2/lib/videoPoster', () => ({ extractPoster: async () => '/frame.jpg', getCachedPoster: () => '/frame.jpg' }));
vi.mock('@/features/post-v2/components/MediaStageV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/FramePills', () => ({ default: () => null }));
/* The course sheet's one outcome this brief names: the member changes the course. */
vi.mock('@/features/post-v2/components/CourseTagSheet', () => ({ default: ({ onDone }: { onDone: (c: StageCourse[]) => void }) => <button type="button" data-testid="sheet-replace" onClick={() => onDone([{ id: 'elsewhere', name: 'Somewhere Else Golf Club' }])} /> }));
vi.mock('@/features/post-v2/components/ActorSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ScheduleSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/DraftsSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ScheduledPostsSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/CoverFrameSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/AdjustSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/golf/PostPreview', () => ({ PostPreview: () => null, buildDraftFeedPost: () => ({}) }));
vi.mock('@/features/post-v2/hooks/useStageComposer', async original => {
  const actual = await original<typeof import('@/features/post-v2/hooks/useStageComposer')>();
  const { useEffect } = await import('react');
  return { ...actual, useStageComposer: () => { const composer = actual.useStageComposer(); const { hydrate } = composer; useEffect(() => { hydrate({ media: h.media as never, caption: '' }); }, [hydrate]); return composer; } };
});
vi.mock('@/integrations/supabase/client', () => {
  const chain: unknown = new Proxy(function () {}, { get(_t, key) { if (key === 'then') return (resolve: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(resolve); return () => chain; } });
  return { supabase: { rpc: vi.fn(async (name: string) => (name === 'get_honour_detail' ? { data: h.detail, error: null } : { data: [], error: null })), from: () => chain, functions: { invoke: vi.fn(async () => ({ data: null, error: null })) }, auth: { getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } } };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ session: { user: { id: 'me' } }, user: { id: 'me' }, loading: false }) }));
vi.mock('@/hooks/useInviteSheet', () => ({ useInviteSheet: () => ({ openInviteSheet: vi.fn() }) }));
vi.mock('@/context/ActiveActorContext', () => { const setActiveActor = vi.fn(); return { useActiveActor: () => ({ activeActor: actor, setActiveActor, availableActors: [actor], listedActors: [actor], isLoading: false }) }; });
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ handleShare: vi.fn() }) }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: ({ size }: { size: number }) => <span data-face="" data-face-size={size} /> }));
vi.mock('@/hooks/useCourseMediaCounts', () => ({ useCourseMediaCounts: () => ({ data: { photos: h.photos, videos: h.videos } }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Set(h.pro ? ['alex'] : []), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useStatusMembers', () => ({ useStatusMembers: () => ({ members: new Map(), isLoading: false }) }));

import StageComposer from '@/features/post-v2/StageComposer';
import Pressable from '@/components/ui/Pressable';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HonourSheet } from '@/features/honours/HonourSheet';
import { honoursKeys } from '@/features/honours/useHonours';
import { boardRowProfile } from '@/components/profile/handicap/whs/sections/course-legends/flat/boardRowProfile';
import { HeroCourseRecord } from '@/components/courses/course-detail/about/HeroCourseRecord';
import { heroRecordDestination } from '@/components/courses/course-detail/about/heroRecordRules';
import { PlayedCard } from '@/components/courses/browse/RegionRails';
import { groupActivity } from '@/components/courses/browse/WhoPlayingSection';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';
import { STATUS_TIERS, isStatusTier, nextLineState } from '@/features/status/statusRules';
import { COURSE_STATUS_TIERS, teamCopy } from '@/features/course-status/courseStatusRules';
import { isRemovedStatusNotice, withoutRetiredActivity } from '@/features/activity-v2/retiredActivityKinds';
import { calendarDay, canAttachRound, daysBefore, roundCardDay, roundDay, roundSheetGroups } from '@/features/post-v2/lib/composerGolfRules';
import type { CourseLegendRow } from '@/lib/gam/types';

const read = (path: string) => readFileSync(path, 'utf8');
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const PART1 = [
  'src/features/search-v2/components/CourseRow.tsx', 'src/components/courses/CourseSearchSheet.tsx', 'src/components/courses/CourseDirectorySheet.tsx',
  'src/components/courses/CourseListRow.tsx', 'src/components/courses/BrowseCourseCard.tsx', 'src/components/courses/browse/ClbhouzTenSection.tsx',
  'src/components/courses/browse/ClbhouzTenSheet.tsx', 'src/components/courses/browse/RegionRails.tsx',
  'src/components/courses/top100/Top100CompareChart.tsx', 'src/components/courses/top100/YourHundredSection.tsx',
];
function Where() { const l = useLocation(); return <span data-testid="where">{l.pathname}{l.search}</span>; }
/** A pointer event as a phone or a mouse sends it; jsdom has no PointerEvent of its own. */
function pointer(el: Element, type: string, kind: 'touch' | 'mouse', x: number, y: number) {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(ev, 'pointerType', { value: kind });
  Object.defineProperty(ev, 'pointerId', { value: 1 });
  act(() => { el.dispatchEvent(ev); });
}
const tap = (el: Element, kind: 'touch' | 'mouse', x = 100, y = 200) => { pointer(el, 'pointerdown', kind, x, y); pointer(el, 'pointerup', kind, x, y); };
const clickAt = (el: Element, x: number, y: number) => { const ev = new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }); act(() => { el.dispatchEvent(ev); }); return ev; };

beforeEach(() => { h.media = []; h.rounds = []; h.roundReads = 0; h.courses = {}; h.detail = null; h.photos = 0; h.videos = 0; h.track.mockClear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 252 §1 course badges only on the course page and the club profile', () => {
  it('none of the ten list files renders a course status mark', () => {
    for (const path of PART1) {
      const text = read(path);
      expect(text, path).not.toMatch(/CourseNameStatus|CourseStatusMark|course-status\/|data-course-status-mark/);
    }
    expect(read('src/components/golf-club/GolfClubView.tsx')).toContain('<CourseHeroStatus');
    expect(read('src/pages/BusinessProfilePage.tsx')).toContain('<ClubHeroStatus');
  });
});

describe('Brief 252 §2 the sheet that flicked up and closed on phones', () => {
  function Opener() {
    const [open, setOpen] = React.useState(false);
    return <>
      <Pressable as="button" data-testid="tile" onPress={() => setOpen(true)}>Open</Pressable>
      <BottomSheet open={open} onClose={() => setOpen(false)}><div data-testid="sheet-body">Sheet</div></BottomSheet>
    </>;
  }
  const backdrop = () => document.querySelector('div.fixed.inset-0[aria-hidden="true"]') as HTMLElement;
  it('a touch tap opens the sheet and the follow-up click on the backdrop leaves it open', async () => {
    render(<Opener />);
    tap(screen.getByTestId('tile'), 'touch');
    await waitFor(() => expect(screen.getByTestId('sheet-body')).toBeInTheDocument());
    const ghost = clickAt(backdrop(), 104, 203);
    expect(ghost.defaultPrevented).toBe(true);
    expect(screen.getByTestId('sheet-body')).toBeInTheDocument();
    /* One shot: the next click on the backdrop is the member's own and closes it. */
    clickAt(backdrop(), 104, 203);
    await waitFor(() => expect(screen.queryByTestId('sheet-body')).toBeNull());
  });
  it('a mouse click still closes it from the backdrop', async () => {
    render(<Opener />);
    tap(screen.getByTestId('tile'), 'mouse');
    await waitFor(() => expect(screen.getByTestId('sheet-body')).toBeInTheDocument());
    const click = clickAt(backdrop(), 104, 203);
    expect(click.defaultPrevented).toBe(false);
    await waitFor(() => expect(screen.queryByTestId('sheet-body')).toBeNull());
  });
  it('a click inside the Pressable, further than 30px away, or after 500ms is untouched', () => {
    const outside = vi.fn();
    render(<div><Pressable as="button" data-testid="tile" onPress={() => {}}><span data-testid="inner">Open</span></Pressable><button type="button" data-testid="far" onClick={outside} /></div>);
    tap(screen.getByTestId('tile'), 'touch');
    expect(clickAt(screen.getByTestId('inner'), 100, 200).defaultPrevented).toBe(false);
    tap(screen.getByTestId('tile'), 'touch');
    expect(clickAt(screen.getByTestId('far'), 100, 231).defaultPrevented).toBe(false);
    expect(outside).toHaveBeenCalledTimes(1);
    vi.useFakeTimers();
    tap(screen.getByTestId('tile'), 'touch');
    act(() => { vi.advanceTimersByTime(501); });
    expect(clickAt(screen.getByTestId('far'), 100, 200).defaultPrevented).toBe(false);
    expect(outside).toHaveBeenCalledTimes(2);
  });
  it('the guard is touch and pen only, added only after onPress', () => {
    const src = read('src/components/ui/Pressable.tsx');
    expect(src).toMatch(/onPress\(e\);\s*if \(e\.pointerType === 'touch' \|\| e\.pointerType === 'pen'\) guardFollowUpClick\(/);
    expect(src).toContain("document.addEventListener('click', onClick, true)");
    expect(src).toMatch(/FOLLOW_UP_CLICK_MS = 500;[\s\S]*FOLLOW_UP_CLICK_PX = 30;/);
  });
});

describe('Brief 252 §2b the honour sheet and an earlier failed read', () => {
  const seed = { kind: 'eagles', scope_key: '', label: 'Eagles', value: 3, tier: 'bronze', bronze: 1, silver: 5, gold: 10, next_tier: 'silver', next_at: 5, holders: null, rarity_pct: null };
  const mount = (qc: QueryClient, onClose: () => void) => render(<MemoryRouter><QueryClientProvider client={qc}><HonourSheet userId="u1" kind="eagles" scope="" seed={seed as never} isSelf onClose={onClose} /></QueryClientProvider></MemoryRouter>);
  it('does not close on mount from a failed read cached by an earlier open', async () => {
    const qc = client();
    qc.setQueryData(honoursKeys.detail('u1', 'eagles', '', false), null);
    const onClose = vi.fn();
    mount(qc, onClose);
    await act(async () => { await Promise.resolve(); });
    expect(onClose).not.toHaveBeenCalled();
    expect(document.querySelector('[data-honour-medal], .hon-medal')).not.toBeNull();
  });
  it('a failed read in this open still closes it', async () => {
    const onClose = vi.fn();
    mount(client(), onClose);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});

describe('Brief 252 §3 a record holder opens their profile', () => {
  it('a Legends row with a user id but no username goes to /profile/{id}; a username wins; neither is not tappable', () => {
    expect(boardRowProfile({ username: null, userId: 'u-7' })).toBe('/profile/u-7');
    expect(boardRowProfile({ username: 'ben', userId: 'u-7' })).toBe('/profile/ben');
    expect(boardRowProfile({ username: null, userId: null })).toBeNull();
    const dir = 'src/components/profile/handicap/whs/sections/course-legends/';
    const drill = read(`${dir}CourseLegendsDrilldown.tsx`);
    expect(drill.match(/const to = boardRowProfile\(row\);/g)).toHaveLength(2);
    expect(drill.match(/navigate\(to\);/g)).toHaveLength(2);
    expect(drill.match(/analyticsEvents\.track\('champions_row_tapped'/g)).toHaveLength(2);
    expect(read(`${dir}flat/BoardSection.tsx`).match(/boardRowProfile\(/g)).toHaveLength(2);
    expect(read(`${dir}flat/FlatBoardSheet.tsx`)).toContain('onRowPress && boardRowProfile(row) ?');
    const hook = read('src/hooks/gam/useBoardMemberUsernames.ts');
    expect(hook).toContain(".from('public_profiles')");
    expect(hook).not.toContain(".from('user_profiles')");
  });
  const holder = (id: string, name: string): CourseLegendRow => ({ user_id: id, user_display_name: name, user_photo_url: null, value: 66, is_self: false } as unknown as CourseLegendRow);
  const mountRecord = (holders: CourseLegendRow[], rounds: number | null = 12) => render(
    <MemoryRouter initialEntries={['/courses/c1']}><Routes><Route path="*" element={<><HeroCourseRecord holders={holders} rounds={rounds} viewerId="me" courseId="c1" /><Where /></>} /></Routes></MemoryRouter>);
  it('the hero record with one holder opens that profile and records the tap', () => {
    const { container } = mountRecord([holder('u-9', 'Alexa Reid')]);
    const card = container.querySelector('[data-hero-course-record]') as HTMLElement;
    expect(card.getAttribute('data-record-tap')).toBe('profile');
    tap(card, 'mouse');
    expect(screen.getByTestId('where').textContent).toBe('/profile/u-9');
    expect(h.track).toHaveBeenCalledWith('course_record_holder_tap', { course_id: 'c1', holders: 1 });
  });
  it('joint holders open the Legends tab on the Lowest gross board; the empty card is not tappable', () => {
    const { container } = mountRecord([holder('a', 'Alexa Reid'), holder('b', 'Ben Holmes')]);
    tap(container.querySelector('[data-hero-course-record]') as HTMLElement, 'mouse');
    expect(screen.getByTestId('where').textContent).toBe('/courses/c1?tab=legends&cat=lowest_gross_all_time');
    expect(h.track).toHaveBeenCalledWith('course_record_holder_tap', { course_id: 'c1', holders: 2 });
    cleanup();
    const empty = mountRecord([], 0).container.querySelector('[data-hero-course-record]') as HTMLElement;
    expect(empty.hasAttribute('data-record-empty')).toBe(true);
    expect(empty.hasAttribute('data-record-tap')).toBe(false);
    expect(heroRecordDestination([])).toBeNull();
  });
  it('nothing changes size when the card is pressed', () => {
    const src = read('src/components/courses/course-detail/about/HeroCourseRecord.tsx');
    expect(src).not.toMatch(/scale\(|whileTap|active:scale|transform:/);
    expect(src).not.toContain('Not tappable by brief');
  });
});

describe('Brief 252 §4 every glass badge takes the squircle shape', () => {
  const rule = (css: string, selector: string) => { const line = css.split('\n').find((l) => l.startsWith(`${selector} {`) || l.startsWith(`${selector}{`)); if (!line) throw new Error(`No rule ${selector}`); return line; };
  it('the PRO label', () => {
    const css = read('src/features/pro-verification/pro-label.css');
    expect(rule(css, '.pro-label')).toContain('height:16px; padding:0 5px; border-radius:5.4px; border:0;');
    expect(css).toContain('.pro-label[data-size="small"] { --lg-h:12px; height:12px; padding:0 4px; border-radius:4.1px; }');
    expect(rule(css, '.pro-inline-name[data-flow="text"] .pro-label')).toContain('padding:2.5px 5px;');
    expect(rule(css, '.pro-label-text::before')).toContain('border-radius:3px;');
  });
  it('the status plate, with no bronze rule', () => {
    const css = read('src/features/honours/statusPlate.css');
    expect(rule(css, '.st-plate')).toContain('height:16px; padding:0 5px; border-radius:5.4px; border:0;');
    expect(css).toContain('.st-plate[data-size="large"] { --lg-h:20px; height:20px; padding:0 7px; border-radius:6.5px; }');
    expect(css).toContain('.st-plate[data-size="big"] { --lg-h:34px; height:34px; padding:0 12px; border-radius:10px; }');
    expect(rule(css, '.st-foil::before')).toContain('border-radius:3px;');
    expect(css).not.toContain('data-kind="bronze"');
  });
  it('the status mark beside a name and the island PRO', () => {
    const mark = read('src/features/pro-verification/status-mark.css');
    expect(mark).toContain('.st-mark[data-size="small"] .st-plate { --lg-h:12px; height:12px; padding:0 4px; border-radius:4.1px; }');
    expect(rule(mark, '.pro-inline-name[data-flow="text"] .st-mark .st-plate')).toContain('padding:2.5px 5px;');
    expect(read('src/features/pro-verification/pro-status-controls.css')).toContain('.pro-island-cell .pro-label[data-size]{--lg-h:18px;height:18px;padding:0 6px;border-radius:6.1px;justify-content:center}');
  });
  it('the Top coach plate keeps its 13px square, and the review tags', () => {
    const coach = read('src/features/top-coach/topCoach.css');
    expect(rule(coach, '.tc-plate')).toContain('height:16px; padding:0 5px; border-radius:5.4px; border:0;');
    expect(coach).toContain('.tc-plate[data-size="large"] { --lg-h:20px; height:20px; padding:0 7px; border-radius:6.5px; }');
    expect(rule(coach, '.tc-foil::before')).toContain('border-radius:3px;');
    expect(rule(coach, '.tc-sq')).toContain('border-radius:13px;');
    const tag = read('src/components/shared/glassTag.css');
    expect(rule(tag, '.glass-tag')).toContain('height:18px; padding:0 6px; border-radius:6.1px; border:0;');
    expect(rule(tag, '.glass-tag::after')).toContain('border-radius:3px;');
  });
  it('no glass badge keeps a pill corner, and nothing moves when pressed', () => {
    for (const file of ['src/features/pro-verification/pro-label.css', 'src/features/honours/statusPlate.css', 'src/features/pro-verification/status-mark.css', 'src/features/top-coach/topCoach.css', 'src/components/shared/glassTag.css']) {
      const css = read(file).split('\n').filter((l) => /^\.(pro-label|st-plate|st-foil|st-mark|tc-plate|tc-foil|glass-tag)/.test(l)).join('\n');
      expect(css, file).not.toContain('border-radius:999px');
      expect(css, file).not.toMatch(/:active|scale\(|transition|animation/);
    }
  });
});

describe('Brief 252 §5 full names on the played tiles', () => {
  const course: PlayedCourse = { id: 'c', name: 'Royal St George\'s Golf Club', imageUrl: null, region: 'Kent', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null };
  const round = (gross: number | null = 78, par: number | null = 70): PlayedRoundRow => ({ whs_score_id: 'r', course_id: 'c', course_name: null, play_date: '2026-12-01', user_id: 'alex', display_name: 'Alexander Fitzgerald-Hughes', profile_photo_url: null, gross_score: gross as number, course_par: par, total_count: 1 });
  const review = { id: 'v', course_id: 'c', user_id: 'dan', rating: 8.5, review: 'Stays in the sheet.', created_at: '2026-12-01T12:00:00Z' };
  const post = { id: 'p', course_id: 'c', user_id: 'tom', actor_type: 'personal', tagged_course_ids: [], created_at: '2026-12-01T13:00:00Z' };
  const faces = new Map([['dan', { displayName: 'Daniel Smith', username: null, photoUrl: null }], ['tom', { displayName: 'Thomas Muchmore', username: null, photoUrl: null }]]);
  const group = (rows: PlayedRoundRow[] = [], reviews = [] as typeof review[], posts = [] as typeof post[]) => groupActivity(rows, posts, reviews, faces)[0];
  const card = (g: ReturnType<typeof group>) => render(<QueryClientProvider client={client()}><MemoryRouter><PlayedCard group={g} course={course} homeCountry="England" autoplayGroup="252" onOpen={() => {}} /></MemoryRouter></QueryClientProvider>).container;
  const noFigures = (c: HTMLElement) => expect(c.querySelector('[data-card-figures], [data-card-figure], .played206-figures, .played206-figure')).toBeNull();
  it('a round: the full name, then "{gross} gross · {to par}" with the gross emphasised', () => {
    const c = card(group([round()]));
    const row = c.querySelector('[data-card-row]') as HTMLElement;
    expect(row.firstElementChild?.getAttribute('data-face-size')).toBe('22');
    expect(row.querySelector('.played206-whob b')?.textContent).toBe('Alexander Fitzgerald-Hughes');
    expect(row.querySelector('.played206-whob .pro-inline-name')?.getAttribute('data-flow')).toBe('text');
    const stat = row.querySelector('.played206-stat') as HTMLElement;
    expect(stat.textContent).toBe('78 gross · +8');
    expect([...stat.querySelectorAll('em')].map((e) => e.textContent)).toEqual(['78']);
    noFigures(c);
  });
  it('a round with no known par drops the to par; with no gross there is no stat line', () => {
    expect(card(group([round(78, null)])).querySelector('.played206-stat')?.textContent).toBe('78 gross');
    cleanup();
    const c = card(group([round(null)]));
    expect(c.querySelector('.played206-stat')).toBeNull();
    expect(c.querySelector('.played206-whob b')?.textContent).toBe('Alexander Fitzgerald-Hughes');
  });
  it('a review reads "Rated {rating}/10"', () => {
    const c = card(group([], [review]));
    expect(c.querySelector('.played206-whob b')?.textContent).toBe('Daniel Smith');
    const stat = c.querySelector('.played206-stat') as HTMLElement;
    expect(stat.textContent).toBe('Rated 8.5/10');
    expect(stat.querySelector('em')?.textContent).toBe('8.5');
    noFigures(c);
  });
  it('posts read "{n} video(s) · {n} photo(s)": singular at 1, a zero part dropped, none when both are zero', () => {
    const posts = group([], [], [post]);
    const stat = () => card(posts).querySelector('.played206-stat')?.textContent ?? null;
    h.videos = 1; h.photos = 21; expect(stat()).toBe('1 video · 21 photos');
    cleanup(); h.videos = 2; h.photos = 1; expect(stat()).toBe('2 videos · 1 photo');
    cleanup(); h.videos = 0; h.photos = 5; expect(stat()).toBe('5 photos');
    cleanup(); h.videos = 3; h.photos = 0; expect(stat()).toBe('3 videos');
    cleanup(); h.videos = 0; h.photos = 0;
    const c = card(posts);
    expect(c.querySelector('.played206-stat')).toBeNull();
    expect(c.querySelector('.played206-whob b')?.textContent).toBe('Thomas Muchmore');
    noFigures(c);
  });
  it('follow-up 2: the clamped b holds the name alone; the PRO label is drawn outside it, straight after', () => {
    h.pro = true;
    const row = card(group([round()])).querySelector('[data-card-member]') as HTMLElement;
    expect(row.className).toBe('played206-nm');
    const b = row.querySelector('b') as HTMLElement;
    expect(b.textContent).toBe('Alexander Fitzgerald-Hughes');
    expect(b.children).toHaveLength(0);
    const mark = row.querySelector('.pro-label') as HTMLElement;
    expect(mark).not.toBeNull();
    expect(b.contains(mark)).toBe(false);
    expect(b.parentElement?.className).toBe('pro-inline-text');
    expect(b.parentElement?.nextElementSibling?.contains(mark) || b.parentElement?.nextElementSibling === mark).toBe(true);
    h.pro = false;
  });
  it('the row and its rules are the signed-off ones; the old figure rules are gone', () => {
    const css = read('src/index.css');
    expect(css).toContain('.played206-row { display:flex; align-items:center; gap:8px; margin-top:12px; padding-top:11px; border-top:1px solid rgba(255,255,255,.16); }');
    expect(css).toContain('.played206-whob { min-width:0; flex:1; }');
    expect(css).toContain('.played206-whob b { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; font-size:13px; font-weight:600; line-height:1.3; }');
    expect(css).toContain('.played206-stat { display:block; margin-top:1px; font-size:12px; font-weight:600; color:rgba(255,255,255,.72); font-variant-numeric:tabular-nums; }');
    expect(css).toContain('.played206-stat em { font-style:normal; color:#FFFFFF; font-weight:700; }');
    expect(css).not.toMatch(/\.played206-(who|member|figures|figure)\b[ {]/);
    expect(css).not.toContain('[data-card-narrow] .played206-');
  });
});

describe('Brief 252 §6 Top 10% removed', () => {
  it('the tiers are Top 1% and Top 5% only, for golfers and courses', () => {
    expect(STATUS_TIERS).toEqual(['top1', 'top5']);
    expect(COURSE_STATUS_TIERS).toEqual(['top1', 'top5']);
    expect(isStatusTier('top10')).toBe(false);
    expect(isStatusTier('top5')).toBe(true);
  });
  it('a golfer with no status aims at Top 5%, and an unrated course reads Top 5% next', () => {
    expect(nextLineState({ visible: true, ranked: true, own: true, tier: null, pool_live: true } as never)).toBe('e');
    const next = read('src/features/status/YourNextLine.tsx');
    expect(next).toContain('<StatusPlate tier="top5" size="large" dim />} title="Top 5% next"');
    expect(next).toContain('under="Top 5%" end="right"');
    expect(next).toContain('and you hold Top 5%.');
    expect(next).toContain('The Top 1% and 5% switch on by themselves the day');
    expect(teamCopy({ course_id: 'c', rated: false } as never, 'unrated', '').title).toBe('Top 5% next');
    expect(teamCopy({ course_id: 'c', rated: true, tier: null } as never, 'not_in', '').title).toBe('Top 5% next');
    expect(read('src/features/course-status/CourseStatusTeam.tsx')).toContain('<StatusPlate tier="top5" size="large" dim />');
  });
  it('old Top 10% notices are left out of Activity; Top 1% and Top 5% notices stay', () => {
    const row = (notif_type: string, data: Record<string, unknown>) => ({ notif_type, data }) as never;
    const rows = [
      row('status_earned', { tier: 'top10' }), row('status_risk', { pct: '10%' }), row('course_status_earned', { tier: 'top10', pct: '10%' }), row('course_status_risk', { tier: 'top10' }),
      row('status_earned', { tier: 'top5', pct: '5%' }), row('status_risk', { tier: 'top1' }), row('course_status_earned', { tier: 'top5' }), row('new_follower', { pct: '10%' }),
    ];
    expect(withoutRetiredActivity(rows).map((r) => [r.notif_type, (r.data as { tier?: string }).tier ?? null])).toEqual([
      ['status_earned', 'top5'], ['status_risk', 'top1'], ['course_status_earned', 'top5'], ['new_follower', null],
    ]);
    expect(isRemovedStatusNotice({ notif_type: 'new_follower', data: { tier: 'top10' } })).toBe(false);
  });
  it('no status code path offers the removed tier', () => {
    const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === '__tests__' ? [] : walk(`${dir}/${e.name}`)) : /\.(ts|tsx|css)$/.test(e.name) && !/\.test\./.test(e.name) ? [`${dir}/${e.name}`] : []));
    const hits: string[] = [];
    for (const dir of ['src/features/status', 'src/features/course-status', 'src/features/honours', 'src/features/pro-verification', 'src/features/activity-v2']) {
      for (const file of walk(dir)) read(file).split('\n').forEach((line, i) => { if (/\btop10\b|Top 10%|'10%'/.test(line)) hits.push(`${file}:${i + 1}`); });
    }
    /* The one place left names the removed tier in order to leave its old notices out. */
    expect(hits.map((x) => x.replace(/:\d+$/, ''))).toEqual(['src/features/activity-v2/retiredActivityKinds.ts']);
  });
});

describe('Brief 252 §7 attaching a round to a post', () => {
  const NAMES: Record<string, string> = { rsg: "Royal St George's Golf Club", spe: 'Sundridge Park Golf Club (East Course)', swf: 'Swinley Forest Golf Club', raf: 'Royal Ashdown Forest Golf Club' };
  const IDS = Object.keys(NAMES);
  /** Twenty rounds across four courses, newest first; the newest is 30 days old. */
  const twenty = (): ComposerRound[] => Array.from({ length: 20 }, (_, i) => ({ whs_score_id: `r${i}`, course_id: IDS[i % 4], course_name: NAMES[IDS[i % 4]], play_date: daysBefore(30 + i * 9), gross_score: 78 + i, course_par: 70, holes_played: 18 }));
  const image: StageMediaItem = { id: 'a', type: 'image', previewUrl: '/a.jpg', frame: 'original' } as StageMediaItem;
  const mount = async () => {
    h.media = [image]; h.rounds = twenty(); h.courses = NAMES;
    render(<MemoryRouter><QueryClientProvider client={client()}><StageComposer onClose={() => {}} /></QueryClientProvider></MemoryRouter>);
    await waitFor(() => expect(screen.getByTestId('composer-add-round')).toBeInTheDocument());
  };
  const rows = () => [...screen.getByTestId('rounds-sheet').querySelectorAll('.composer-rounds-row')] as HTMLElement[];
  const openSheet = async (trigger: HTMLElement) => { await act(async () => { fireEvent.click(trigger); }); await waitFor(() => expect(screen.getByTestId('rounds-sheet')).toBeInTheDocument()); };
  const pick = async (index: number) => { await act(async () => { fireEvent.click(rows()[index]); }); await waitFor(() => expect(screen.getByTestId('composer-round')).toBeInTheDocument()); };
  const courseTitle = () => screen.getByTestId('composer-course').querySelector('.pw-title')?.textContent;

  it('Add your round shows with no course tagged and a round 30 days old, read once', async () => {
    await mount();
    expect(courseTitle()).not.toBe(NAMES.rsg);
    expect(screen.getByTestId('composer-course').querySelector('.pw-course-source')).toBeNull();
    expect(screen.queryByTestId('composer-round')).toBeNull();
    const line = screen.getByTestId('composer-add-round').querySelector('[data-round-line]') as HTMLElement;
    expect(line.getAttribute('data-round-line')).toBe('r0');
    expect(line.querySelector('em')?.textContent).toBe('78');
    expect(h.roundReads).toBe(1);
  });
  it('the sheet lists 20 rounds across courses; picking one attaches it and tags its course', async () => {
    await mount();
    await openSheet(screen.getByTestId('composer-add-round').querySelector('button') as HTMLElement);
    expect(rows()).toHaveLength(20);
    expect(new Set(rows().map((r) => r.querySelector('.composer-rounds-course b')?.textContent)).size).toBe(4);
    await pick(1);
    await waitFor(() => expect(courseTitle()).toBe(NAMES.spe));
    expect(screen.getByTestId('composer-course').querySelector('.pw-course-source')).not.toBeNull();
    expect(screen.queryByTestId('composer-course-note')).toBeNull();
    expect(screen.queryByTestId('composer-add-round')).toBeNull();
    expect(screen.getByTestId('composer-round').querySelector('[data-round-course]')).not.toBeNull();
    expect(h.roundReads).toBe(1);
  });
  it('a round at another course swaps the course and says so; a mismatched course change takes the round off', async () => {
    await mount();
    await openSheet(screen.getByTestId('composer-add-round').querySelector('button') as HTMLElement);
    await pick(1);
    await waitFor(() => expect(courseTitle()).toBe(NAMES.spe));
    await openSheet(within(screen.getByTestId('composer-round')).getAllByRole('button').at(-1) as HTMLElement);
    expect(rows()[1].getAttribute('data-selected')).not.toBeNull();
    await pick(2);
    await waitFor(() => expect(courseTitle()).toBe(NAMES.swf));
    const note = screen.getByTestId('composer-course-note');
    expect(note.querySelector('b')?.textContent).toBe(NAMES.swf);
    expect(screen.getByTestId('composer-round')).toBeInTheDocument();
    /* The member changes the course to one the round was not played at. */
    await act(async () => { fireEvent.click(screen.getByTestId('composer-course').querySelector('.pw-meta') as HTMLElement); });
    await act(async () => { fireEvent.click(await screen.findByTestId('sheet-replace')); });
    await waitFor(() => expect(screen.queryByTestId('composer-round')).toBeNull());
    expect(screen.queryByTestId('composer-course-note')).toBeNull();
    /* Add your round is back, naming the round that was picked rather than the latest. */
    expect(screen.getByTestId('composer-add-round').querySelector('[data-round-line]')?.getAttribute('data-round-line')).toBe('r2');
  });
  it('the rules: any round on file can be attached by a golfer, never by a business; the sheet groups by week, this month, then month', () => {
    const old = [{ whs_score_id: 'x', course_id: 'c', course_name: 'C', play_date: daysBefore(300), gross_score: 80, course_par: 70 }];
    expect(canAttachRound(true, old)).toBe(true);
    expect(canAttachRound(false, old)).toBe(false);
    expect(canAttachRound(true, [])).toBe(false);
    const now = new Date(2026, 11, 22, 12);
    const day = (d: Date) => calendarDay(d);
    const groups = roundSheetGroups([{ play_date: day(new Date(2026, 11, 20)) }, { play_date: day(new Date(2026, 11, 7)) }, { play_date: day(new Date(2026, 10, 29)) }, { play_date: day(new Date(2025, 10, 2)) }], now);
    expect(groups.map((g) => [g.key, g.rows.length])).toEqual([['week', 1], ['earlier', 1], ['2026-11', 1], ['2025-11', 1]]);
    const src = read('src/features/post-v2/StageComposer.tsx');
    expect(src).not.toContain('roundIsRecent');
    expect(read('src/features/post-v2/lib/composerGolfReads.ts')).toMatch(/COMPOSER_ROUNDS_LIMIT=20;/);
  });
});

describe('Brief 252 follow-up: four rulings and one line from the mock', () => {
  const rule = (css: string, selector: string) => css.split('\n').find((l) => l.startsWith(`${selector} {`)) ?? '';
  it('1. the status plate in a line of text is sized by 7.5px text, like PRO', () => {
    const plate = rule(read('src/features/pro-verification/status-mark.css'), '.pro-inline-name[data-flow="text"] .st-mark .st-plate');
    expect(plate).toBe('.pro-inline-name[data-flow="text"] .st-mark .st-plate { display:inline; font-size:7.5px; height:auto; line-height:1; padding:2.5px 5px; vertical-align:3px; -webkit-box-decoration-break:clone; box-decoration-break:clone; }');
    const pro = rule(read('src/features/pro-verification/pro-label.css'), '.pro-inline-name[data-flow="text"] .pro-label');
    for (const part of ['font-size:7.5px;', 'line-height:1;', 'padding:2.5px 5px;', 'height:auto;']) { expect(plate).toContain(part); expect(pro).toContain(part); }
  });
  it('2. the played tile clamps the name alone; the badge is a non-shrinking item after it, level with the last line', () => {
    const css = read('src/index.css');
    const name = rule(css, '.played206-whob b');
    expect(name).toContain('-webkit-line-clamp:2;'); expect(name).toContain('overflow:hidden;');
    const line = rule(css, '.played206-nm');
    expect(line).toContain('display:flex;'); expect(line).toContain('align-items:flex-end;'); expect(line).toContain('min-width:0;');
    expect(line).not.toMatch(/line-clamp|overflow/);
    expect(rule(css, '.played206-nm .pro-inline-name[data-flow="text"]')).toContain('display:contents;');
    expect(rule(css, '.played206-nm .pro-inline-name[data-flow="text"] .pro-inline-text')).toContain('min-width:0;');
    expect(rule(css, '.played206-nm .pro-inline-name[data-flow="text"] > :not(.pro-inline-text)')).toContain('flex:none;');
  });
  it('3. the key\'s Double and Triple take the scorecard colours; #3B82F6 has left the file', () => {
    const css = read('src/features/explore-magazine/watch/lately-tile.css');
    expect(css).not.toMatch(/3B82F6/i);
    const double = rule(css, '.lately-key i[data-key="double"]'); const triple = rule(css, '.lately-key i[data-key="triple"]');
    // Brief 290: the scorecard colours are now the bright --score-mark-* set, named by variable.
    expect(double).toContain('border: 1.4px solid var(--score-mark-double);'); expect(double).toContain('background: var(--score-mark-double-fill);');
    expect(triple).toContain('background: var(--score-mark-triple-fill);'); expect(triple).toContain('border: 1.4px solid var(--score-mark-double);');
    const nineDouble = rule(css, '.lately-nine i[data-mark="double"]'); const nineTriple = rule(css, '.lately-nine i[data-mark="triple"]');
    expect(nineDouble).toContain('var(--score-mark-double)'); expect(nineTriple).toContain('background: var(--score-mark-triple-fill);'); expect(nineTriple).toContain('solid var(--score-mark-double);');
  });
  it('5. the attached round card reads "SUN 20 DEC" for an older round; today and yesterday stay words; roundDay is unchanged', () => {
    const now = new Date(2026, 11, 24, 12);
    expect(roundCardDay('2026-12-20', now)).toBe('SUN 20 DEC');
    expect(roundCardDay('2026-12-22', now)).toBe('TUE 22 DEC');
    expect(roundCardDay('2026-11-01', now)).toBe('SUN 1 NOV');
    expect(roundCardDay('2026-12-24', now)).toBe('TODAY');
    expect(roundCardDay('2026-12-23', now)).toBe('YESTERDAY');
    expect(roundDay('2026-12-20', now)).toBe('Sunday');
    expect(roundDay('2026-12-01', now)).toBe('1 Dec');
    expect(roundDay('2026-12-24', now)).toBe('today');
    const card = read('src/features/post-v2/components/golf/ComposerGolf.tsx');
    expect(card).toContain('<span>YOUR ROUND · {roundCardDay(round.play_date)}</span>');
    expect(card).not.toMatch(/\broundDay\b/);
  });
});
