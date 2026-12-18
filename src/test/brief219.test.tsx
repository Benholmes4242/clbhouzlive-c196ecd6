/** Brief 219: Edit post keeps its course, course search by words, Played with
 * above the dots. Brief 171's composer mocks are copied whole; no network and
 * no translated-word assertions. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import type { EditablePost } from '@/hooks/useEditablePost';
import type { StageCourse } from '@/features/post-v2/hooks/useStageComposer';

const h = vi.hoisted(() => ({
  snapshot: null as unknown,
  invite: vi.fn(),
  /** undefined = the real hook runs against the mocked client. */
  editable: undefined as unknown,
  tables: {} as Record<string, { data: unknown; error: unknown }>,
  calls: [] as { table: string; ops: [string, ...unknown[]][] }[],
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'me' } }) }));
const actor = { type: 'personal', id: 'me', name: 'Me' };
vi.mock('@/features/post-v2/hooks/useComposerActor', () => ({ useComposerActor: () => ({ activeActor: actor, selectActor: vi.fn(), applyDraftActor: vi.fn() }) }));
vi.mock('@/features/post-v2/hooks/usePostSubmit', () => ({ usePostSubmit: () => ({ submit: vi.fn(), submitting: false }) }));
vi.mock('@/features/post-v2/hooks/useDrafts', () => ({ useDrafts: () => ({ drafts: [], save: vi.fn(), remove: vi.fn() }) }));
vi.mock('@/hooks/useEditablePost', async original => {
  const actual = await original<typeof import('@/hooks/useEditablePost')>();
  return { ...actual, useEditablePost: (id: string | null | undefined) => (h.editable !== undefined ? { data: h.editable, isFetched: true } : actual.useEditablePost(id)) };
});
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
/* The course sheet's two outcomes the brief names: Done with nothing selected,
   and Done with a different course. The real sheet is exercised below. */
vi.mock('@/features/post-v2/components/CourseTagSheet', () => ({ default: ({ onDone }: { onDone: (c: StageCourse[]) => void }) => <>
  <button type="button" data-testid="sheet-remove" onClick={() => onDone([])} />
  <button type="button" data-testid="sheet-replace" onClick={() => onDone([{ id: 'c9', name: 'Other' }, { id: 'c1', name: 'Sundridge Park Golf Club (East Course)' }])} />
</> }));
vi.mock('@/features/post-v2/components/ActorSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ScheduleSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/DraftsSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/ScheduledPostsSheetV2', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/CoverFrameSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/AdjustSheet', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/golf/PostPreview', () => ({ PostPreview: () => null, buildDraftFeedPost: () => ({}) }));
vi.mock('@/features/post-v2/components/golf/ShareFooter', () => ({ ShareFooter: ({ onShare, disabled }: { onShare: () => void; disabled: boolean }) => <button type="button" data-testid="save" disabled={disabled} onClick={onShare} /> }));
vi.mock('@/integrations/supabase/client', () => {
  const from = (table: string) => {
    const call = { table, ops: [] as [string, ...unknown[]][] };
    h.calls.push(call);
    const result = () => h.tables[table] ?? { data: [], error: null };
    const b: unknown = new Proxy(function () {}, {
      get(_t, key: string) {
        if (key === 'then') return (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) => Promise.resolve(result()).then(resolve, reject);
        if (key === 'maybeSingle' || key === 'single') return () => { const r = result(); return Promise.resolve({ data: Array.isArray(r.data) ? r.data[0] ?? null : r.data, error: r.error }); };
        return (...args: unknown[]) => { call.ops.push([key, ...args]); return b; };
      },
    });
    return b;
  };
  return { supabase: { rpc: vi.fn(async () => ({ data: [], error: null })), from, functions: { invoke: vi.fn(async () => ({ data: null, error: null })) }, auth: { getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } } };
});
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ session: { user: { id: 'me' } }, user: { id: 'me' }, loading: false }) }));
vi.mock('@/hooks/useInviteSheet', () => ({ useInviteSheet: () => ({ openInviteSheet: h.invite }) }));
vi.mock('@/context/ActiveActorContext', () => { const setActiveActor = vi.fn(); return { useActiveActor: () => ({ activeActor: actor, setActiveActor, availableActors: [actor], listedActors: [actor], isLoading: false }) }; });
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ handleShare: vi.fn() }) }));

import StageComposer from '@/features/post-v2/StageComposer';
import { useEditablePost } from '@/hooks/useEditablePost';
import { editCourseWrite, editCoursesToStage, orderEditCourseIds } from '@/features/post-v2/lib/editCourses';
import { COURSE_SEARCH_MAX_WORDS, courseMatchesWords, courseSearchWords, courseWordFilter, nameParts, rankCourseSearch } from '@/features/post-v2/lib/postFlowRules';
import { PLAYED_WITH_PANEL_Z, PlayedWithMediaOverlay, PlayedWithViewerChip } from '@/components/feed/PostGolfTags';

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
const wrap = (ui: React.ReactNode) => render(<MemoryRouter><QueryClientProvider client={client()}>{ui}</QueryClientProvider></MemoryRouter>);
const SUNDRIDGE = { id: 'c1', name: 'Sundridge Park Golf Club (East Course)', country: 'Britain & Ireland', sub_country: 'England', thumbnail_image: '/east.jpg' };
const WEST = { id: 'c2', name: 'Sundridge Park Golf Club (West Course)', country: 'Britain & Ireland', sub_country: 'England', thumbnail_image: '/west.jpg' };
const postRow = (extra: Record<string, unknown> = {}) => ({ id: 'p1', user_id: 'me', content: 'A round', visibility: 'anyone', actor_type: 'personal', actor_id: 'me', source_review_id: null, course_id: null, tagged_course_ids: [], ...extra });
const editable = (extra: Partial<EditablePost> = {}): EditablePost => ({
  id: 'p1', caption: 'A round', visibility: 'anyone', actorType: 'personal', actorId: 'me', userId: 'me', sourceReviewId: null, media: [],
  courses: [{ courseId: 'c1', courseName: SUNDRIDGE.name, country: SUNDRIDGE.country, subCountry: SUNDRIDGE.sub_country, thumbnail: SUNDRIDGE.thumbnail_image, displayOrder: 0 }],
  coursesLoaded: true, canManage: true, blockedReason: null, ...extra,
});
const writes = (table: string, op: string) => h.calls.filter(c => c.table === table).flatMap(c => c.ops.filter(o => o[0] === op).map(o => o[1]));
const postPatch = () => writes('posts', 'update')[0] as Record<string, unknown>;
const loadPost = async () => {
  const { result } = renderHook(() => useEditablePost('p1'), { wrapper: ({ children }) => <QueryClientProvider client={client()}>{children}</QueryClientProvider> });
  await waitFor(() => expect(result.current.isFetched).toBe(true));
  return result.current.data as EditablePost;
};
const openEdit = async (data: EditablePost) => {
  h.editable = data;
  h.tables.posts = { data: [{ id: 'p1' }], error: null };
  wrap(<StageComposer editPostId="p1" onClose={vi.fn()} />);
  await waitFor(() => expect(screen.getByTestId('save')).not.toBeDisabled());
};
const save = async () => {
  h.calls.length = 0;
  await act(async () => { fireEvent.click(screen.getByTestId('save')); });
  await waitFor(() => expect(writes('posts', 'update')).toHaveLength(1));
  await act(async () => { await Promise.resolve(); });
};

beforeEach(() => { h.editable = undefined; h.tables = {}; h.calls.length = 0; h.snapshot = null; Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: vi.fn(() => 'blob:owned') }); Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: vi.fn() }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 219 §1: Edit loads the post\'s course', () => {
  it('reads the course from the post itself when post_courses has no rows, in tagged order, with region and photo', async () => {
    h.tables.posts = { data: [postRow({ course_id: 'c1', tagged_course_ids: ['c2', 'c1'] })], error: null };
    h.tables.post_courses = { data: [], error: null };
    h.tables.golf_courses = { data: [SUNDRIDGE, WEST], error: null };
    const post = await loadPost();
    expect(post.coursesLoaded).toBe(true);
    expect(post.courses).toEqual([
      { courseId: 'c2', courseName: WEST.name, country: 'Britain & Ireland', subCountry: 'England', thumbnail: '/west.jpg', displayOrder: 0 },
      { courseId: 'c1', courseName: SUNDRIDGE.name, country: 'Britain & Ireland', subCountry: 'England', thumbnail: '/east.jpg', displayOrder: 1 },
    ]);
  });
  it('adds course_id when the tagged list does not hold it', async () => {
    h.tables.posts = { data: [postRow({ course_id: 'c1', tagged_course_ids: [] })], error: null };
    h.tables.golf_courses = { data: [SUNDRIDGE], error: null };
    expect((await loadPost()).courses.map(c => c.courseId)).toEqual(['c1']);
  });
  it('older posts that only have post_courses still load', async () => {
    h.tables.posts = { data: [postRow()], error: null };
    h.tables.post_courses = { data: [{ course_id: 'c2', display_order: 0 }, { course_id: 'c1', display_order: 1 }], error: null };
    h.tables.golf_courses = { data: [SUNDRIDGE, WEST], error: null };
    const post = await loadPost();
    expect(post.courses.map(c => c.courseId)).toEqual(['c2', 'c1']);
    expect(post.coursesLoaded).toBe(true);
  });
  it('orders tagged, then course_id, then older rows, each once', () => {
    expect(orderEditCourseIds(['a', 'b'], 'c', ['b', 'd', null])).toEqual(['a', 'b', 'c', 'd']);
    expect(orderEditCourseIds(['a'], 'a', ['a'])).toEqual(['a']);
    expect(orderEditCourseIds(null, null, null)).toEqual([]);
  });
  it('a failed course read marks the courses as not loaded instead of empty-and-loaded', async () => {
    h.tables.posts = { data: [postRow({ course_id: 'c1', tagged_course_ids: ['c1'] })], error: null };
    h.tables.golf_courses = { data: null, error: { message: 'boom' } };
    const post = await loadPost();
    expect(post.coursesLoaded).toBe(false);
    expect(post.courses).toEqual([]);
  });
  it('maps the loaded course onto the composer course with region and photo', () => {
    expect(editCoursesToStage(editable().courses)).toEqual([{ id: 'c1', name: SUNDRIDGE.name, country: 'Britain & Ireland', sub_country: 'England', thumbnail: '/east.jpg' }]);
  });
  it('Edit hydrate puts that course on the edit screen: name, place line and Change', async () => {
    await openEdit(editable());
    const block = screen.getByTestId('composer-course');
    expect(block.querySelector('.pw-title')?.textContent).toBe(SUNDRIDGE.name);
    expect(block.querySelector('.pw-lead')?.textContent).toBe('England · Britain & Ireland');
    expect(block.querySelector('button.pw-meta')).not.toBeNull();
  });
});

describe('Brief 219 §1: Edit save never clears a course by accident', () => {
  it('a caption-only edit sends no course_id, tagged_course_ids or post_courses writes', async () => {
    await openEdit(editable());
    await save();
    expect(postPatch()).toHaveProperty('content');
    expect(postPatch()).not.toHaveProperty('course_id');
    expect(postPatch()).not.toHaveProperty('tagged_course_ids');
    expect(writes('post_courses', 'delete')).toHaveLength(0);
    expect(writes('post_courses', 'insert')).toHaveLength(0);
  });
  it('removing the course and saving sends course_id null and tagged_course_ids [], and deletes post_courses', async () => {
    await openEdit(editable());
    fireEvent.click(screen.getByTestId('sheet-remove'));
    await save();
    expect(postPatch().course_id).toBeNull();
    expect(postPatch().tagged_course_ids).toEqual([]);
    expect(h.calls.filter(c => c.table === 'post_courses' && c.ops.some(o => o[0] === 'delete'))).toHaveLength(1);
    expect(writes('post_courses', 'insert')).toHaveLength(0);
  });
  it('choosing different courses replaces them and writes the full ordered post_courses list', async () => {
    await openEdit(editable());
    fireEvent.click(screen.getByTestId('sheet-replace'));
    await save();
    expect(postPatch().course_id).toBe('c9');
    expect(postPatch().tagged_course_ids).toEqual(['c9', 'c1']);
    expect(writes('post_courses', 'insert')).toEqual([[
      { post_id: 'p1', course_id: 'c9', display_order: 0 },
      { post_id: 'p1', course_id: 'c1', display_order: 1 },
    ]]);
  });
  it('a failed course load blocks course writes, even after the sheet is used', async () => {
    await openEdit(editable({ courses: [], coursesLoaded: false }));
    fireEvent.click(screen.getByTestId('sheet-replace'));
    await save();
    expect(postPatch()).not.toHaveProperty('course_id');
    expect(postPatch()).not.toHaveProperty('tagged_course_ids');
    expect(h.calls.filter(c => c.table === 'post_courses')).toHaveLength(0);
  });
  it('the rule itself: unchanged and not-loaded write nothing; a change writes all three', () => {
    expect(editCourseWrite(['a', 'b'], ['a', 'b'])).toBeNull();
    expect(editCourseWrite(null, ['a'])).toBeNull();
    expect(editCourseWrite(null, [])).toBeNull();
    expect(editCourseWrite(['a'], [])).toEqual({ course_id: null, tagged_course_ids: [], rows: [] });
    expect(editCourseWrite(['a', 'b'], ['b', 'a'])).toEqual({ course_id: 'b', tagged_course_ids: ['b', 'a'], rows: [{ course_id: 'b', display_order: 0 }, { course_id: 'a', display_order: 1 }] });
    expect(editCourseWrite([], ['a'])?.course_id).toBe('a');
  });
});

describe('Brief 219 §2: course search matches word by word', () => {
  const name = 'Sundridge Park Golf Club (East Course)';
  it('"Sundridge Park East Course" is four words, and a name containing every word matches', () => {
    const words = courseSearchWords('Sundridge Park East Course');
    expect(words).toEqual(['Sundridge', 'Park', 'East', 'Course']);
    expect(courseMatchesWords({ name }, words)).toBe(true);
    expect(courseMatchesWords({ name: 'Sundridge Park Golf Club (West Course)' }, words)).toBe(false);
    expect(courseMatchesWords({ name: 'Park East', sub_country: 'Sundridge course county' }, words)).toBe(true);
  });
  it('each word filters the name or the region', () => {
    expect(courseWordFilter('East')).toBe('name.ilike.%East%,sub_country.ilike.%East%');
  });
  it('punctuation is ignored and one-letter words are dropped', () => {
    expect(courseSearchWords('  Sundridge, Park (East) - a %_ ')).toEqual(['Sundridge', 'Park', 'East']);
    expect(courseSearchWords('...')).toEqual([]);
    expect(courseSearchWords('')).toEqual([]);
  });
  it('at most six words are used', () => {
    expect(COURSE_SEARCH_MAX_WORDS).toBe(6);
    expect(courseSearchWords('aa bb cc dd ee ff gg hh')).toEqual(['aa', 'bb', 'cc', 'dd', 'ee', 'ff']);
  });
  it('names starting with the first word come first, then the rest, each alphabetically', () => {
    const rows = ['The Sundridge Park East', 'Sundridge Park West East', 'Abbey Sundridge Park East', 'Sundridge Park East'].map((n, i) => ({ id: String(i), name: n }));
    expect(rankCourseSearch(rows, 'sundridge park east', new Map([['0', '2026-10-28']])).map(c => c.name))
      .toEqual(['Sundridge Park East', 'Sundridge Park West East', 'Abbey Sundridge Park East', 'The Sundridge Park East']);
  });
  it('several words: every matched word is marked, each occurrence, whatever the case', () => {
    expect(nameParts(name, 'sundridge park east course')).toEqual([
      { text: 'Sundridge', hit: true }, { text: ' ', hit: false }, { text: 'Park', hit: true }, { text: ' Golf Club (', hit: false },
      { text: 'East', hit: true }, { text: ' ', hit: false }, { text: 'Course', hit: true }, { text: ')', hit: false },
    ]);
    expect(nameParts('Park Hill Park', 'PARK hill').filter(p => p.hit).map(p => p.text)).toEqual(['Park', 'Hill', 'Park']);
    expect(nameParts('Royal Lytham', 'royal zz')).toEqual([{ text: 'Royal', hit: true }, { text: ' Lytham', hit: false }]);
    expect(nameParts('Parkstone', 'park stone')).toEqual([{ text: 'Parkstone', hit: true }]);
    expect(nameParts('Eastbourne', 'east astb')).toEqual([{ text: 'Eastb', hit: true }, { text: 'ourne', hit: false }]);
  });
  it('one word marks exactly as before', () => {
    expect(nameParts(name, 'park')).toEqual([{ text: 'Sundridge ', hit: false }, { text: 'Park', hit: true }, { text: ' Golf Club (East Course)', hit: false }]);
    expect(nameParts(name, '')).toEqual([{ text: name, hit: false }]);
    expect(nameParts('St Andrews', 'st a')).toEqual([{ text: 'St A', hit: true }, { text: 'ndrews', hit: false }]);
    expect(nameParts(name, 'zz')).toEqual([{ text: name, hit: false }]);
  });
  it('the sheet draws each matched word in the same mark as a single match', async () => {
    const src = readFileSync('src/features/post-v2/components/CourseTagSheet.tsx', 'utf8');
    expect(src).toContain('nameParts(row.name,query).map((p,i)=>p.hit?<mark key={i}>{p.text}</mark>:<span key={i}>{p.text}</span>)');
  });
  describe('the sheet', () => {
    const search = async (text: string) => {
      const { default: Sheet } = await vi.importActual<typeof import('@/features/post-v2/components/CourseTagSheet')>('@/features/post-v2/components/CourseTagSheet');
      wrap(<Sheet open selected={[]} onDone={vi.fn()} onClose={vi.fn()} />);
      const input = document.querySelector('.pf-search input') as HTMLInputElement;
      h.calls.length = 0;
      fireEvent.change(input, { target: { value: text } });
      await waitFor(() => expect(h.calls.some(c => c.table === 'golf_courses' && c.ops.some(o => o[0] === 'or'))).toBe(true));
      return h.calls.find(c => c.table === 'golf_courses' && c.ops.some(o => o[0] === 'or'))!.ops;
    };
    it('builds four AND-ed word filters and keeps the limit of 50', async () => {
      const ops = await search('Sundridge Park East Course');
      expect(ops.filter(o => o[0] === 'or').map(o => o[1])).toEqual(['Sundridge', 'Park', 'East', 'Course'].map(courseWordFilter));
      expect(ops.find(o => o[0] === 'limit')).toEqual(['limit', 50]);
    });
    it('an all-punctuation query searches the phrase exactly as before', async () => {
      const ops = await search('(.)');
      expect(ops.filter(o => o[0] === 'or').map(o => o[1])).toEqual(['name.ilike.%   %,sub_country.ilike.%   %']);
    });
  });
});

describe('Brief 219 §3: Played with sits above the carousel dots', () => {
  const people = [{ userId: 'u1', name: 'Alex Park', username: 'alex', avatarUrl: null }];
  const carousel = readFileSync('src/components/feed/MediaCarousel.tsx', 'utf8');
  const dotsZ = Number(/data-feed-carousel-dots[\s\S]*?zIndex: (\d+)/.exec(carousel)![1]);
  it('the dots keep their place', () => expect(dotsZ).toBe(30));
  it('feed card: the open panel is above the dots and the closed chip keeps its place', () => {
    render(<div style={{ position: 'relative' }}><PlayedWithMediaOverlay people={people} onOpenProfile={vi.fn()} /></div>);
    const chip = screen.getByTestId('played-with-chip');
    expect(chip.style.zIndex).toBe('20');
    fireEvent.click(chip);
    const z = Number(screen.getByTestId('played-with-panel').style.zIndex);
    expect(z).toBe(PLAYED_WITH_PANEL_Z);
    expect(z).toBeGreaterThan(dotsZ);
  });
  it('fullscreen: the open panel is above the dots', () => {
    render(<PlayedWithViewerChip people={people} onOpenProfile={vi.fn()} />);
    fireEvent.click(screen.getByTestId('played-with-chip'));
    expect(Number(screen.getByTestId('played-with-panel').style.zIndex)).toBeGreaterThan(dotsZ);
  });
});
