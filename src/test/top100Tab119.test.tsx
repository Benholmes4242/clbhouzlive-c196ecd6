import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import type { CareerRow } from '@/hooks/top100/useTop100Race';
import type { StatBrowseRow } from '@/components/courses/useStatBrowse';
import type { Top100Enrichment } from '@/hooks/top100/useTop100Enrichment';
import type { ArgumentRow } from '@/components/courses/top100/theArgument';

const f = vi.hoisted(() => ({ user: undefined as { id: string } | undefined, board: [] as CareerRow[], courses: [] as object[], enrichment: new Map<string, Top100Enrichment>(), progress: [] as { listSlug: string; played: number; rated: number; total: number }[], placeholder: false, loading: false, boardError: false, career: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useSupabaseSession', async original => ({ ...(await original<typeof import('@/hooks/useSupabaseSession')>()), useSupabaseSession: () => ({ user: f.user }) }));
vi.mock('@/hooks/useGolfCoursesInfinite', async original => ({ ...(await original<typeof import('@/hooks/useGolfCoursesInfinite')>()), useGolfCoursesInfinite: () => ({ data: { pages: [f.courses] }, isLoading: f.loading, isError: false, isPlaceholderData: f.placeholder, refetch: vi.fn() }) }));
vi.mock('@/hooks/top100/useTop100Enrichment', async original => ({ ...(await original<typeof import('@/hooks/top100/useTop100Enrichment')>()), useTop100Enrichment: () => ({ data: f.enrichment, isLoading: f.loading }) }));
vi.mock('@/hooks/useTop100ProgressForUser', async original => ({ ...(await original<typeof import('@/hooks/useTop100ProgressForUser')>()), useTop100ProgressForUser: () => ({ data: { lists: f.progress }, isLoading: false, isFetchedAfterMount: true, dataUpdatedAt: Date.now() }) }));
vi.mock('@/hooks/top100/useTop100GolferBaseline', async original => ({ ...(await original<typeof import('@/hooks/top100/useTop100GolferBaseline')>()), useTop100GolferBaseline: () => new Map() }));
vi.mock('@/components/courses/useCourseRecordHolders', async original => ({ ...(await original<typeof import('@/components/courses/useCourseRecordHolders')>()), useCourseRecordHolders: () => ({ map: new Map() }) }));
vi.mock('@/hooks/top100/useTop100Race', async original => ({ ...(await original<typeof import('@/hooks/top100/useTop100Race')>()), useCareerBoard: (...args: unknown[]) => { f.career(...args); return { data: f.board, isPlaceholderData: f.placeholder, isError: f.boardError, isFetched: true, status: 'success' }; } }));
vi.mock('@/hooks/played/usePlayedCourses', async original => ({ ...(await original<typeof import('@/hooks/played/usePlayedCourses')>()), usePlayedCourses: () => ({ entries: [], userId: undefined }) }));
vi.mock('@/components/courses/browse/PageLoadGate', async original => ({ ...(await original<typeof import('@/components/courses/browse/PageLoadGate')>()), PageLoadGate: ({ children }: { children: React.ReactNode }) => <>{children}</>, usePageRevealed: () => true, useSectionReady: () => {} }));
vi.mock('@/features/played/PlayedTick', async original => {
  const actual = await original<typeof import('@/features/played/PlayedTick')>();
  return { ...actual, WithPlayedTick: ({ render: draw }: { render: (tick: typeof actual.OFF_TICK) => React.ReactNode }) => draw(actual.OFF_TICK) };
});
vi.mock('@/components/explore-tab-new/courseled/CourseImageFallback', async original => ({ ...(await original<typeof import('@/components/explore-tab-new/courseled/CourseImageFallback')>()), CourseImageFallback: () => <span data-course-image /> }));
vi.mock('@/features/pro-verification/InlineProMemberName', async original => ({ ...(await original<typeof import('@/features/pro-verification/InlineProMemberName')>()), InlineProMemberName: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));

import Top100CoursesHubPanel, { mostPlayedList } from '@/components/courses/Top100CoursesHubPanel';
import { BrowseCourseCard } from '@/components/courses/BrowseCourseCard';
import { Top100CompareChart, chartRows } from '@/components/courses/top100/Top100CompareChart';
import { Top100OneRatingAway } from '@/components/courses/top100/Top100OneRatingAway';
import { Top100Leaderboard } from '@/components/courses/top100/Top100Leaderboard';
import { comparisonLead, hasTop100Rating, hundredBar, top100Behind, top100CardLead, top100ControlCount, top100ViewerRow } from '@/components/courses/top100/top100Tab119Rules';
import { Top100PageShell } from '@/components/courses/top100/top100Shells';
import { MIN_RATINGS } from '@/components/courses/top100/theArgument';
import { RATED_RANK_MIN } from '@/components/courses/courseListCardRules';

const career = (value = 5, rated: number | null = 2): CareerRow => ({ pos: 2, is_tie: false, user_id: 'me', display_name: 'Member', photo_url: null, home_club: null, value, rated, field_avg: null, last_course_name: null, total_members: 2, is_viewer: true });
const course = (id: string, rank: number) => ({ id, name: `Course ${id}`, country: 'England', region: null, sub_country: null, thumbnail_image: null, list_memberships: ['global','gb-i','europe','usa'].map(list_slug => ({ list_slug, rank })) });
const enriched = (id: string, ratingCount: number, roundsTracked = 0): Top100Enrichment => ({ courseId: id, rating: ratingCount ? 8.1 : null, ratingCount, roundsTracked, allRounds: roundsTracked, playedMembers: roundsTracked ? 1 : 0, avgOverPar: null, yourRounds: 0, yourBest: null, ratedByYou: false, yourRating: null, yourActivity: false, harderThanPct: null, subScores: { design: ratingCount ? 8.4 : null, condition: ratingCount ? 7.6 : null, clubhouse: ratingCount ? 7.9 : null, facilities: ratingCount ? 7.2 : null }, playerCount: roundsTracked ? 1 : 0, recordGross: null, recordHolder: null, players: [] });
const browse = (ratingCount = 6, allRounds = 0): StatBrowseRow => ({ course_id: 'c', name: 'Carnoustie', country: 'Scotland', region: null, sub_country: null, image_url: null, community_rating: ratingCount ? 8.1 : null, review_count: ratingCount, global_rank: 9, regional_rank: null, rounds: allRounds, members: allRounds ? 1 : 0, all_rounds: allRounds, played_members: allRounds ? 1 : 0, avg_to_par: null, total_yards: null, tee_label: null, course_record: null, open_crowns: 0, total_count: 1, design_score: 8.4, condition_score: 7.6, clubhouse_score: 7.9, facilities_score: 7.2, difficulty_percentile: null, memberships: [] });
const rows = (n: number): ArgumentRow[] => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, name: `Course ${i}`, imageUrl: null, publishedRank: i+1, rating: 8, ratingCount: i+2, listRank: i+1, memberRank: n-i, divergence: i+1-(n-i) }));
function Probe() { return <output data-location>{useLocation().pathname}</output>; }
function wrap(node: React.ReactNode) { return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}<Probe /></MemoryRouter></QueryClientProvider>; }
const mount = () => render(wrap(<Top100CoursesHubPanel />));
const leaderboard = () => wrap(<Top100Leaderboard viewerId={f.user?.id} list="gb-i" listSize={100} />);

beforeEach(() => { sessionStorage.clear(); localStorage.clear(); f.user = undefined; f.board = []; f.courses = [course('a',1),course('b',2),course('c',3)]; f.enrichment = new Map(['a','b','c'].map(id => [id,enriched(id,2)])); f.progress = []; f.placeholder = false; f.loading = false; f.boardError = false; f.career.mockClear(); });
afterEach(cleanup);

describe('Brief 119 pure data rules', () => {
  it('both tab rankers retain the one two-rating floor', () => { expect(MIN_RATINGS).toBe(2); expect(RATED_RANK_MIN).toBe(MIN_RATINGS); });
  it.each([undefined,0])('no rating at %s suppresses sub-score eligibility', n => { expect(hasTop100Rating(n)).toBe(false); });
  it.each([1,2,6])('%s ratings enables sub-score eligibility independently of rounds', n => { expect(hasTop100Rating(n)).toBe(true); });
  it('only sets above five cap the comparison at five', () => { expect(chartRows(rows(5))).toHaveLength(5); expect(chartRows(rows(12))).toHaveLength(5); }); /* Brief 276 */
  it('lead figures identify five of nineteen in the capped set', () => { expect(comparisonLead(19,'GB&I').match(/\d+/g)).toEqual(['5','19','2']); }); /* Brief 276 */
  it('lead figures identify all twelve in the uncapped set', () => { expect(comparisonLead(5,'Global').match(/\d+/g)).toEqual(['5','2']); }); /* Brief 276 */
  it('rated Official card takes its rating rather than rounds', () => { expect(top100CardLead(browse(6,3)).value).toBe('8.1'); });
  it('optional golfers place comes only from the supplied comparison position', () => { expect(top100CardLead(browse(),38).label.match(/\d+/g)).toEqual(['6','38']); });
  it('a one-rating card still leads with rating but has no invented place', () => { expect(top100CardLead(browse(1)).value).toBe('8.1'); expect(top100CardLead(browse(1)).label.match(/\d+/g)).toEqual(['1']); });
  it('unrated cards retain the existing all-rounds figure', () => { expect(top100CardLead(browse(0,7)).value).toBe('7'); });
  it('guests never get a viewer row from a server viewer flag', () => { expect(top100ViewerRow([career()],undefined)).toBeUndefined(); });
  it('server viewer flag remains authoritative for members', () => { expect(top100ViewerRow([career()],'other')?.value).toBe(5); });
  it('matching user id remains the viewer-row fallback', () => { expect(top100ViewerRow([{...career(),is_viewer:false}],'me')?.rated).toBe(2); });
  it('count adds only the board value, not progress figures', () => { expect(top100ControlCount(100,career(24)).match(/\d+/g)).toEqual(['100','24']); });
  it('guest count has no viewer figure', () => { expect(top100ControlCount(100).match(/\d+/g)).toEqual(['100']); });
  it('bar uses played and list size directly', () => { expect(hundredBar(24,40,100)).toEqual({fill:24,tick:40,showZero:true,showSize:true,labelSide:'middle'}); });
  it('leader below eighteen percent drops zero and left-aligns', () => { expect(hundredBar(5,17)).toMatchObject({showZero:false,showSize:true,labelSide:'left'}); });
  it('eighteen percent retains zero and centres', () => { expect(hundredBar(5,18)).toMatchObject({showZero:true,labelSide:'middle'}); });
  it('eighty-two percent retains size and centres', () => { expect(hundredBar(5,82)).toMatchObject({showSize:true,labelSide:'middle'}); });
  it('leader above eighty-two percent drops size and right-aligns', () => { expect(hundredBar(5,83)).toMatchObject({showSize:false,labelSide:'right'}); });
  it('bar bounds impossible or empty denominators without overflow', () => { expect(hundredBar(120,130,100).fill).toBe(100); expect(hundredBar(5,5,0)).toMatchObject({fill:0,tick:0}); });
  it('most-played default is still the unique leader or global for a tie', () => { expect(mostPlayedList([{listSlug:'gb-i',played:19},{listSlug:'global',played:8}])).toBe('gb-i'); expect(mostPlayedList([{listSlug:'gb-i',played:12},{listSlug:'global',played:12}])).toBe('global'); });
});

describe('Brief 119 page interactions and data', () => {
  it('choosing a segment persists the list with paired selected states', () => { mount(); fireEvent.click(screen.getByRole('tab',{name:'GB&I'})); const tab=screen.getByRole('tab',{name:'GB&I'}); expect(tab).toHaveAttribute('aria-pressed','true'); expect(tab).toHaveAttribute('aria-selected','true'); expect(JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}').list).toBe('gb-i'); });
  it('default list still waits for the member progress and picks most played', () => { f.user={id:'me'}; f.progress=[{listSlug:'gb-i',played:19,rated:3,total:100},{listSlug:'global',played:8,rated:2,total:100}]; mount(); expect(screen.getByRole('tab',{name:'GB&I'})).toHaveAttribute('aria-selected','true'); });
  it('search filters just the list and closing it clears the query', () => { const {container}=mount(); const initial=container.querySelectorAll('.t100b-crow').length; fireEvent.click(screen.getByRole('button',{name:'Search this list'})); fireEvent.change(screen.getByPlaceholderText('Search these courses'),{target:{value:'a'}}); expect(container.querySelectorAll('.t119-course-card')).toHaveLength(1); expect(container.querySelectorAll('.t100b-crow')).toHaveLength(initial); fireEvent.click(screen.getByRole('button',{name:'Search this list'})); expect(container.querySelectorAll('.t119-course-card')).toHaveLength(3); });
  it('list count shares exactly the card board query and excludes progress values', () => { f.user={id:'me'}; f.board=[career(24)]; f.progress=[{listSlug:'global',played:90,rated:90,total:100}]; const {container}=mount(); expect(container.querySelector('.t119-control-count')?.textContent?.match(/\d+/g)).toEqual(['3','24']); expect(f.career.mock.calls.every(a => JSON.stringify(a)===JSON.stringify(['me','top_100_worldwide_distinct',100]))).toBe(true); });
  it('rated no-rounds enrichment now reaches all four sub-score cells', () => { const {container}=mount(); const score=container.querySelector('.t119-course-card [data-course-breakdown]'); expect(score?.children).toHaveLength(4); expect(container.querySelector('.t119-rated-no-rounds')).not.toBeNull(); expect(container.querySelector('.course-list-record')).toBeNull(); });
  it('no comparison or near items leaves no section node', () => { f.enrichment=new Map(); const {container}=mount(); expect(container.querySelector('[data-golfers-versus]')).toBeNull(); expect(container.querySelector('[data-t119-near]')).toBeNull(); });
  it('community divider follows the rated group without changing ranking inputs', () => { f.enrichment.set('c',enriched('c',0)); const {container}=mount(); fireEvent.click(screen.getByRole('button',{name:"Golfers'"})); expect(container.querySelectorAll('.t119-unrated-cards .t119-course-card')).toHaveLength(1); expect(container.querySelector('[data-ct118-divider]')).not.toBeNull(); });
  it('the retired standalone hundred block is not mounted', () => { f.user={id:'me'}; f.board=[career(9)]; f.progress=[{listSlug:'global',played:9,rated:7,total:100}]; const {container}=mount(); expect(container.querySelector('[data-your-hundred]')).toBeNull(); expect(container.querySelector('[data-t119-hundred]')).toBeNull(); });
  it('chart counts follow every rendered row and the full sheet', () => { const {container}=render(<Top100CompareChart rows={rows(19)} onOpenCourse={vi.fn()} />); expect(container.querySelectorAll('[data-t119-rating-count]')).toHaveLength(5); fireEvent.click(screen.getByRole('button',{name:/SEE ALL/})); expect(document.querySelectorAll('[data-t119-rating-count]')).toHaveLength(24); }); /* Brief 276 */
  it('near cards include every eligible item and no viewer-rated course', () => { const data=rows(19).map(r => ({...r,ratingCount:1,ratedByYou:r.id==='c0'})); const {container}=render(<Top100OneRatingAway courses={data} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={vi.fn()} />); expect(container.querySelectorAll('.t100b-near-card')).toHaveLength(18); expect(container.querySelectorAll('.t119-pips i')).toHaveLength(36); });
  it('rate action receives the eligible course id unchanged', () => { const rate=vi.fn(); render(<Top100OneRatingAway courses={[{...rows(1)[0],ratingCount:1}]} listLabel="GB&I" onOpenCourse={vi.fn()} onRate={rate} />); fireEvent.click(screen.getByRole('button',{name:'Rate it'})); expect(rate).toHaveBeenCalledWith('c0'); });
  it('rated card without rounds still retains rating and has no record row', () => { const {container}=render(<BrowseCourseCard row={browse()} variant="top100" onClick={vi.fn()} />); expect(container.querySelector('.course-list-figure')?.textContent).toBe('8.1'); expect(container.querySelector('.t119-rated-no-rounds')).not.toBeNull(); expect(container.querySelector('.course-list-record')).toBeNull(); });
});

describe('Brief 119 hundred arrival and remembered shapes', () => {
  it.each([1,4])('placed viewer on %s has no behind clause', value => { f.user={id:'me'}; f.board=[{...career(40),user_id:'leader',display_name:'Andrew Yetzes',pos:1,is_viewer:false},career(value)]; const {container}=render(leaderboard()); expect(top100Behind(f.board[0],f.board[1])).toBeNull(); expect(container.querySelector('.t100b-lb-copy')?.textContent).toBe("Andrew Yetzes leads on 40. You're 2nd of 2."); });
  it.each([5,24])('placed non-leader on %s gets the exact behind figure', value => { f.user={id:'me'}; f.board=[{...career(40),user_id:'leader',display_name:'Andrew Yetzes',pos:1,is_viewer:false},career(value)]; const {container}=render(leaderboard()); expect(top100Behind(f.board[0],f.board[1])).toBe(40-value); expect(container.querySelector('.t100b-lb-copy')?.textContent).toBe(`Andrew Yetzes leads on 40. You're 2nd of 2, ${40-value} behind.`); });
  it.each([false,true])('first place has no behind figure (tie %s)', is_tie => { expect(top100Behind(career(40),{...career(40),pos:1,is_tie})).toBeNull(); });
  it('card avatar callers opt into the traced hairline without altering the frozen sheet', () => { const source=readFileSync('src/components/courses/top100/Top100Leaderboard.tsx','utf8'); const card=source.slice(source.indexOf('export function Top100Leaderboard')); expect(card).toMatch(/size=\{34\} hairlineRing/); expect(card).not.toContain('hideRing'); expect(source.slice(0,source.indexOf('export function Top100Leaderboard'))).toContain('size={40} hideRing'); f.board=[career()]; const {container}=render(leaderboard()); expect(container.querySelectorAll('.t100b-lb-stack > .t100b-lb-av')).toHaveLength(1); });
  it.each([undefined,4])('hundred stays absent for guest or %s played', value => { f.user=value===undefined ? undefined : {id:'me'}; f.board=[career(value ?? 9)]; const {container}=render(leaderboard()); expect(container.querySelector('[data-t119-hundred]')).toBeNull(); });
  it('five played reveals the board figures, and null rated omits that figure', () => { f.user={id:'me'}; f.board=[career(5,null)]; const {container}=render(leaderboard()); expect(container.querySelectorAll('.t119-hundred-row b')).toHaveLength(1); expect(container.querySelector('.t119-hundred-row b')?.textContent).toBe('5'); });
  it('below-five first arrival remains absent when the value later grows', () => { f.user={id:'me'}; f.board=[career(4)]; const {container,rerender}=render(leaderboard()); f.board=[career(9)]; rerender(leaderboard()); expect(container.querySelector('[data-t119-hundred]')).toBeNull(); });
  it('eligible first arrival stays visible when the value later falls', () => { f.user={id:'me'}; f.board=[career(5)]; const {container,rerender}=render(leaderboard()); f.board=[career(4)]; rerender(leaderboard()); expect(container.querySelector('[data-t119-hundred]')).not.toBeNull(); });
  it('an errored board suppresses the card and viewer figures', () => { f.user={id:'me'}; f.board=[career(9)]; f.boardError=true; const {container}=render(leaderboard()); expect(container.querySelector('.t119-lb-card')).toBeNull(); });
  it('a list remembered without comparison and near omits both shells', () => { const {container}=render(<Top100PageShell comparison={false} />); expect(container.querySelector('[data-comparison-shell]')).toBeNull(); expect(container.querySelector('[data-near-shell]')).toBeNull(); });
});