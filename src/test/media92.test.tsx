import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { readFileSync, readdirSync } from 'node:fs';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import type { HolePhoto } from '@/lib/courseMedia/holePhotoData';
import type { PlaceMedia } from '@/components/course-media-tab/hooks/useCoursePlaceMedia';

const f = vi.hoisted(() => ({
  user: { id: 'me' } as { id: string } | null, admin: false, countsReady: true, analysisPending: false,
  counts: { total: 40, photos: 32, videos: 8 }, analysis: null as unknown, holeTags: [] as unknown[], placeTags: [] as unknown[],
  addOpen: vi.fn(), adminRows: [] as unknown[],
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(async () => ({ data: null, error: null })), from: () => ({ select: () => ({ eq: () => ({ single: vi.fn() }) }) }) } }));
vi.mock('@/hooks/useIsAdmin', () => ({ useIsAdmin: () => f.admin }));
vi.mock('@/hooks/useAdminUntaggedCourseMedia', () => ({ useAdminUntaggedCourseMedia: () => ({ isSuccess: true, data: f.adminRows }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => ({ isSuccess: !f.analysisPending, isPending: f.analysisPending, isError: false, data: f.analysisPending ? undefined : f.analysis }) }));
vi.mock('@/uploads/hooks/useMediaUpload', () => ({ useMediaUpload: () => ({ upload: vi.fn() }) }));
vi.mock('@/lib/courseMedia/holePhotoData', async (orig) => ({ ...(await orig<typeof import('@/lib/courseMedia/holePhotoData')>()), fetchOwnMediaSources: async () => [] }));
vi.mock('@/components/course-media-tab/hooks/useCourseMedia', () => ({ useCourseMedia: () => ({ posts: [], postsForFullscreen: [], mediaCounts: f.counts, countsReady: f.countsReady, isLoading: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn(), resetSeen: vi.fn() }) }));
vi.mock('@/components/course-media-tab/hooks/useHolePhotoTagging', () => ({ useHolePhotoTagging: () => ({ ready: true, sources: { data: [], isSuccess: true }, tags: { isSuccess: true, data: f.holeTags }, taggedUrls: new Set(), submit: { reset: vi.fn() }, retag: { reset: vi.fn() }, remove: {} }) }));
vi.mock('@/components/course-media-tab/hooks/useCoursePlaceMedia', () => ({ useCoursePlaceMedia: () => ({ tags: { isSuccess: true, data: f.placeTags }, submit: {}, remove: {} }) }));
vi.mock('@/components/course-media-tab/CourseMediaAddShot', () => ({ useAddShotFlow: () => ({ open: f.addOpen, node: null }) }));
vi.mock('@/components/course-media-tab/CourseMediaCanonGrid', () => ({ CourseMediaCanonGrid: () => <div data-media-grid /> }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));

import CourseMediaTabNew from '@/components/course-media-tab/CourseMediaTabNew';
import { HoleWalk } from '@/components/course-media-tab/HoleWalk';
import { CoursePlaceTiles } from '@/components/course-media-tab/CoursePlaceTiles';
import { AdminHoleTagging } from '@/components/course-media-tab/AdminHoleTagging';
import { CourseMediaNotLive } from '@/components/course-media-tab/CourseMediaEmptyStates';
import { isWideMedia, railTileWidth } from '@/components/courses/browse/railTileHeights';
import { everythingTitle, hardestCaption, holeCardWidth, holeSectionTitle, mediaHeadTitle, numericOrdinal, PLACE_TITLES, placeList, placesTitle, summaryTiles } from '@/lib/courseMedia/media92Rules';

const hole = (n: number, avg = 0.1, par = 4): CourseHole => ({ hole_no: n, par, yards: 400, stroke_index: n, avg_to_par: avg, avg_gross: 5, rounds: 10, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 5, bogey: 5, double: 0 } });
const holes18 = (hardest7 = 0.6) => Array.from({ length: 18 }, (_, i) => hole(i + 1, i + 1 === 7 ? hardest7 : 0.1));
const shot = (id: string, n: number, extra: Partial<HolePhoto> = {}) => ({ id, hole_no: n, status: 'approved', user_id: 'x', course_id: 'course', media_type: 'image', media_url: `/${id}.jpg`, ...extra }) as HolePhoto;
const place = (id: string, p: string) => ({ id, place: p, status: 'approved', user_id: 'x', course_id: 'course', added_at: '2026-10-01', media_type: 'image', media_url: `/${id}.jpg` }) as PlaceMedia;

function tab() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const make = () => <MemoryRouter initialEntries={['/c']}><QueryClientProvider client={client}><Routes>
    <Route path="/c" element={<CourseMediaTabNew courseId="course" courseName="Hollow Down" />} />
    <Route path="/auth" element={<div data-route="auth" />} />
    <Route path="/courses/course/rate" element={<div data-route="rate" />} />
  </Routes></QueryClientProvider></MemoryRouter>;
  const view = render(make());
  return { ...view, again: () => view.rerender(make()) };
}
beforeEach(() => {
  f.user = { id: 'me' }; f.admin = false; f.countsReady = true; f.analysisPending = false;
  // Nine hole and one place tag-only rows join the server counts (shownCounts): 30 + 10 = 40.
  f.counts = { total: 30, photos: 22, videos: 8 };
  f.analysis = { available: true, total_rounds: 10, holes: holes18() };
  f.holeTags = [1, 2, 3, 4, 5, 6, 8, 9, 10].map(n => shot(`h${n}`, n));
  f.placeTags = [place('p1', 'practice')];
  f.adminRows = []; f.addOpen.mockReset();
});
afterEach(cleanup);

describe('Brief 92 summary tiles', () => {
  it('a photographed course shows shots, holes and places tiles', () => {
    const view = tab();
    const cells = [...view.container.querySelectorAll('[data-media-tiles] .cp86-tile')].map(cell => [...cell.children].map(child => child.textContent));
    expect(cells).toEqual([['40', 'Shots', '8 videos'], ['9', 'Of 18 holes', '9 to go'], ['1', 'Places', 'Practice']]);
  });
  it('no shots means no tiles', () => {
    f.counts = { total: 0, photos: 0, videos: 0 }; f.holeTags = []; f.placeTags = [];
    expect(tab().container.querySelector('[data-media-tiles]')).toBeNull();
  });
});

describe('Brief 92 hole cards', () => {
  const walk = (rows: HolePhoto[], extra: Record<string, unknown> = {}) => render(<HoleWalk available scored holes={[hole(4)]} rows={rows} totalMedia={rows.length} onAddFirst={vi.fn()} {...extra} />);
  const card = (c: HTMLElement) => c.querySelector<HTMLElement>('.media-v2-hole-card') as HTMLElement;
  it.each([[4032, 3024, '187px'], [3024, 4032, '118px'], [null, null, '118px']])('cover %s × %s is %s wide', (width, height, expected) => {
    const view = walk([shot('a', 4, { width, height } as Partial<HolePhoto>)]);
    expect(card(view.container).style.width).toBe(expected);
  });
  it('the width follows the shot shown after the first cover errors, and loads never change it', () => {
    const view = walk([shot('a', 4, { width: 3024, height: 4032 } as Partial<HolePhoto>), shot('b', 4, { width: 4032, height: 3024 } as Partial<HolePhoto>)]);
    expect(card(view.container).style.width).toBe('118px');
    fireEvent.error(view.container.querySelector('img') as HTMLImageElement);
    expect(view.container.querySelector('img')).toHaveAttribute('src', '/b.jpg');
    expect(card(view.container).style.width).toBe('187px');
    fireEvent.load(view.container.querySelector('img') as HTMLImageElement);
    expect(card(view.container).style.width).toBe('187px');
  });
  it('a scored hole shows its par and shot count; an unscored one only the count', () => {
    const scored = walk([shot('a', 4), shot('b', 4)]);
    expect(within(card(scored.container)).getByText('Par 4')).toBeInTheDocument();
    expect(card(scored.container).querySelector('.media-v2-hole-count')?.textContent).toBe('2 shots');
    scored.unmount();
    const unscored = render(<HoleWalk available scored={false} holes={[hole(4, Number.NaN, 0)]} rows={[shot('a', 4)]} totalMedia={1} onAddFirst={vi.fn()} />);
    expect(card(unscored.container).textContent).not.toContain('Par');
  });
  it('names the hardest open hole and links to its add flow; nothing when it is photographed', () => {
    const add = vi.fn();
    const view = render(<HoleWalk available scored holes={holes18()} rows={[shot('a', 1)]} totalMedia={1} onAddFirst={add} />);
    expect(view.container.querySelector('[data-media-hardest]')?.textContent?.startsWith('The 7th plays hardest here, 0.6 over par a round,')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Add the first shot of the 7th ›' })); expect(add).toHaveBeenCalledWith(7);
    view.unmount();
    const covered = render(<HoleWalk available scored holes={holes18()} rows={[shot('a', 7)]} totalMedia={1} onAddFirst={add} />);
    expect(covered.container.querySelector('[data-media-hardest]')).toBeNull();
  });
});

describe('Brief 92 titles', () => {
  it('page head follows shots, no shots and signed out', () => {
    const shots = tab(); expect(shots.container.querySelector('.media-v2-top h2')?.textContent).toBe('How Hollow Down really looks'); shots.unmount();
    f.counts = { total: 0, photos: 0, videos: 0 }; f.holeTags = []; f.placeTags = [];
    const none = tab(); expect(none.container.querySelector('.media-v2-top h2')?.textContent).toBe('Nobody has shown Hollow Down yet'); none.unmount();
    f.user = null; const out = tab(); expect(out.container.querySelector('.media-v2-top h2')?.textContent).toBe('How Hollow Down really looks');
  });
  it('hole by hole title counts photographed holes', () => {
    expect(holeSectionTitle(9, 18)).toBe('9 of 18 holes photographed'); expect(holeSectionTitle(18, 18)).toBe('All 18 holes photographed');
    const view = tab(); expect(view.container.querySelector('.hole-walk h2')?.textContent).toBe('9 of 18 holes photographed');
  });
  it('around the club names one place or counts several', () => {
    const one = render(<CoursePlaceTiles rows={[place('a', 'practice')]} onOpen={vi.fn()} />);
    expect(one.container.querySelector('.media-v2-places h2')?.textContent).toBe('The practice ground'); one.unmount();
    const three = render(<CoursePlaceTiles rows={[place('a', 'practice'), place('b', 'views'), place('c', 'clubhouse')]} onOpen={vi.fn()} />);
    expect(three.container.querySelector('.media-v2-places h2')?.textContent).toBe('Three places, 3 shots');
  });
});

describe('Brief 92 Everything', () => {
  it('+ opens the add flow and never the review composer', () => {
    const view = tab(); fireEvent.click(view.container.querySelector('.media-v3-add') as HTMLElement);
    expect(f.addOpen).toHaveBeenCalledOnce(); expect(view.container.querySelector('[data-route="rate"]')).toBeNull();
  });
  it('titles follow filter and tags', () => {
    const view = tab(); const title = () => view.container.querySelector('[data-media-everything] h2')?.textContent;
    expect(title()).toBe('40 shots'); fireEvent.click(screen.getByRole('tab', { name: 'Videos 8' })); expect(title()).toBe('8 videos'); view.unmount();
    f.holeTags = []; f.placeTags = []; const untagged = tab();
    expect(untagged.container.querySelector('[data-media-everything] h2')?.textContent).toBe('All shots');
  });
});

describe('Brief 92 rows and cards', () => {
  it('admin row is labelled Admin, counts in words and offers exactly Tag them', async () => {
    f.admin = true; f.adminRows = [{ media_id: 'a', media_url: '/a.jpg', created_at: '2026-10-01', owner_id: 'o', owner_name: 'O', source: 'post', media_type: 'image' }, { media_id: 'b', media_url: '/b.jpg', created_at: '2026-10-02', owner_id: 'o', owner_name: 'O', source: 'post', media_type: 'image' }];
    const view = render(<QueryClientProvider client={new QueryClient()}><AdminHoleTagging courseId="course" knownHoles={[1]} /></QueryClientProvider>);
    const row = view.container.querySelector('[data-admin-untagged]') as HTMLElement;
    expect(within(row).getByText('Admin')).toBeInTheDocument();
    expect(within(row).getByRole('heading', { name: 'Two untagged shots here' })).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Tag them' })).toBeInTheDocument();
  });
  it('not-live rows carry the status label and the retag link, with no thumbnail strip', () => {
    const rejected = { id: 'r', course_id: 'here', user_id: 'me', hole_no: 12, status: 'rejected', media_url: '/r.jpg', reject_reason: 'other', reviewed_at: null } as HolePhoto;
    const view = render(<CourseMediaNotLive rows={[rejected]} memberId="me" courseId="here" onRetag={vi.fn()} />);
    const status = screen.getByRole('status');
    expect(within(status).getByText('Not published')).toBeInTheDocument();
    expect(within(status).getByRole('button', { name: 'Retag the 12th' })).toBeInTheDocument();
    expect(view.container.querySelector('.media-empty-thumbnails')).toBeNull();
  });
  it('signed out shows one sign-in card that goes to /auth and no camera block', () => {
    f.user = null; const view = tab();
    const card = view.container.querySelector('.yt89-cta') as HTMLElement; expect(card).not.toBeNull();
    expect(card.querySelector('svg')).toBeNull();
    fireEvent.click(within(card).getByRole('button', { name: 'Sign in' }));
    expect(view.container.querySelector('[data-route="auth"]')).not.toBeNull();
  });
  it('loading shows the final-shape shell until counts settle', () => {
    f.countsReady = false; const view = tab();
    const shell = view.container.querySelector('[aria-busy="true"]'); expect(shell).not.toBeNull();
    expect(view.container.querySelectorAll('[data-shell-tiles] > i')).toHaveLength(3);
    expect(view.container.querySelectorAll('[data-shell-rail] > i')).toHaveLength(3);
    expect(readFileSync('src/components/course-media-tab/media92.css', 'utf8')).toMatch(/\.md92-shell-rail > i \{[^}]*width:118px; height:160px; border-radius:18px/);
    f.countsReady = true; view.again(); expect(view.container.querySelector('[aria-busy="true"]')).toBeNull();
  });
  it('grid error renders one CTA card whose button refetches', async () => {
    const { CourseMediaCanonGrid } = await vi.importActual<typeof import('@/components/course-media-tab/CourseMediaCanonGrid')>('@/components/course-media-tab/CourseMediaCanonGrid');
    const refetch = vi.fn();
    const view = render(<MemoryRouter><QueryClientProvider client={new QueryClient()}><CourseMediaCanonGrid posts={[]} isLoading={false} isError hasNextPage={false} isFetchingNextPage={false} fetchNextPage={vi.fn()} refetch={refetch} /></QueryClientProvider></MemoryRouter>);
    const card = view.container.querySelector('.yt89-cta') as HTMLElement;
    expect(card.querySelector('h3')).not.toBeNull(); expect(card.querySelector('p')).not.toBeNull();
    const buttons = within(card).getAllByRole('button'); expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]); expect(refetch).toHaveBeenCalledOnce();
  });
});

describe('Brief 92 rules', () => {
  it('ordinals keep the 11–13 exception', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 111].map(numericOrdinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '111th']);
  });
  it('hardest caption: over, under, level and absent', () => {
    expect(hardestCaption({ hole_no: 7, avg_to_par: 0.62 })?.lead).toBe('The 7th plays hardest here, 0.6 over par a round,');
    expect(hardestCaption({ hole_no: 12, avg_to_par: -0.25 })?.lead).toBe('The 12th plays hardest here, 0.3 under par a round,');
    expect(hardestCaption({ hole_no: 3, avg_to_par: 0 })?.lead).toBe('The 3rd plays hardest here, level par a round,');
    expect(hardestCaption({ hole_no: 3, avg_to_par: 0 })?.rest).toBe(' and nobody has shown it yet.');
    expect(hardestCaption(null)).toBeNull();
  });
  it('summary tiles at their boundaries', () => {
    const base = { walk: { photographed: 18, openCount: 0 }, holesTotal: 18, groups: [] };
    expect(summaryTiles({ ...base, counts: { total: 1, photos: 1, videos: 0 } }).map(t => t.small)).toEqual(['No videos', 'All shown', 'None yet']);
    expect(summaryTiles({ ...base, counts: { total: 2, photos: 0, videos: 2 } })[0].small).toBe('No photos');
    expect(summaryTiles({ ...base, counts: { total: 2, photos: 1, videos: 1 } })[0].small).toBe('1 video');
    expect(summaryTiles({ ...base, counts: { total: 1234, photos: 1, videos: 1233 } })[0].value).toBe('1,234');
    expect(summaryTiles({ ...base, walk: null, counts: { total: 1, photos: 1, videos: 0 } })[1]).toMatchObject({ value: '–', label: 'Holes', small: 'No rounds yet' });
  });
  it('place list capitalises only the first label', () => {
    expect(placeList(['Practice'])).toBe('Practice'); expect(placeList(['Views', 'Clubhouse'])).toBe('Views, clubhouse');
  });
  it('places, head, Everything and width rules', () => {
    expect(PLACE_TITLES.food_drink).toBe('Food and drink');
    expect(placesTitle([{ id: 'views', shots: [1] }, { id: 'stay', shots: [1] }])).toBe('Two places, 2 shots');
    expect(placesTitle([{ id: 'views', shots: [1] }])).toBe('The views');
    expect(mediaHeadTitle('none', 'X')).toBe('Nobody has shown X yet'); expect(mediaHeadTitle('signedOut', 'X')).toBe('How X really looks');
    expect(everythingTitle({ hasTags: true, filter: 'all', counts: { total: 1, photos: 1, videos: 0 } })).toBe('1 photo');
    expect(everythingTitle({ hasTags: true, filter: 'all', counts: { total: 1, photos: 0, videos: 1 } })).toBe('1 video');
    expect(everythingTitle({ hasTags: true, filter: 'photos', counts: { total: 3, photos: 2, videos: 1 } })).toBe('2 photos');
    expect(everythingTitle({ hasTags: false, filter: 'videos', counts: { total: 3, photos: 2, videos: 1 } })).toBe('All shots');
    expect([holeCardWidth({ width: 100, height: 100 }), holeCardWidth({ width: 94, height: 100 }), holeCardWidth(null)]).toEqual([187, 118, 118]);
  });
  it('isWideMedia is railTileWidth’s old condition at the 0.95 boundary', () => {
    expect(isWideMedia(95, 100)).toBe(true); expect(isWideMedia(94.9, 100)).toBe(false);
    expect([isWideMedia(0, 100), isWideMedia(Number.NaN, 1), isWideMedia(null, 1), isWideMedia(100, Number.POSITIVE_INFINITY)]).toEqual([false, false, false, false]);
    expect([railTileWidth(95, 100), railTileWidth(94.9, 100), railTileWidth(null, null)]).toEqual([252, 156, 156]);
  });
});

describe('Brief 92 source guard', () => {
  it('no amber or medal gold on the tab; retired count labels are gone', () => {
    const dir = 'src/components/course-media-tab';
    for (const name of readdirSync(dir).filter(n => /\.(tsx?|css)$/.test(n))) {
      const source = readFileSync(`${dir}/${name}`, 'utf8');
      expect(source, name).not.toMatch(/A\.AMBER|MEDAL_GOLD/);
    }
    for (const name of ['HoleWalk.tsx', 'CoursePlaceTiles.tsx']) expect(readFileSync(`${dir}/${name}`, 'utf8')).not.toContain('media-v2-label');
  });
});
