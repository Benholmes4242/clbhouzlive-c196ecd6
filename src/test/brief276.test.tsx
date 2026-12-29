/** Brief 276: passports on the Top 100 tab (strip, card stamps, collect filter) and the chart's Biggest movers, top 5. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'fs';
import { compareRows, type ArgumentInput } from '@/components/courses/top100/theArgument';
import { Top100CompareChart, chartRows, defaultCompareView, moverRows } from '@/components/courses/top100/Top100CompareChart';
import { comparisonLead } from '@/components/courses/top100/top100Tab119Rules';
import { Top100PassportStrip, passportStripLine, top100PassportRoute } from '@/components/courses/top100/Top100PassportStrip';
import { cardStamps, passesCollectFilter, stampMonth, stampWord, collectFilterEmpty } from '@/components/courses/top100/top100PassportRules';
import type { CollectionPayload } from '@/features/top100-collection/collectionRules';
import { gbi19 } from './top100GolfersVersus.fixture';

const p = vi.hoisted(() => ({ collection: null as unknown, extras: null as unknown, waiting: null as unknown }));
vi.mock('@/features/top100-collection/useTop100Collection', () => ({ useTop100Collection: (uid: string | null) => uid ? ({ data: p.collection, isPending: false, isFetched: true, isError: false }) : ({ data: undefined, isPending: true, isFetched: false, isError: false }) }));
vi.mock('@/features/top100-collection/useTop100Card', async (orig) => ({ ...(await orig<Record<string, unknown>>()), useTop100Extras: () => ({ data: p.extras }), useTop100NewCounts: () => ({ data: p.waiting }) }));

const f=vi.hoisted(()=>({ placeholder:false, gateRevealed:true, user:{id:'me'} as {id:string}|null }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/components/explore-tab-new/courseled/CourseImageFallback',()=>({CourseImageFallback:()=>null}));
vi.mock('@/components/ui/BottomSheet',()=>({BottomSheet:({children}: {children:React.ReactNode})=><div role="dialog">{children}</div>}));
vi.mock('@/components/courses/browse/PageLoadGate',()=>({PageLoadGate:({children,fallback}:{children:React.ReactNode;fallback?:React.ReactNode})=><>{f.gateRevealed?children:fallback}</>,usePageRevealed:()=>f.gateRevealed,useSectionReady:()=>{},settled:(q:{isFetched?:boolean;isError?:boolean;status?:string})=>q.isFetched===true||q.isError===true||q.status==='success'||q.status==='error'}));
vi.mock('@/components/courses/BrowseCourseCard',()=>({default:()=>null,TOP100_PHOTO_H:178}));
vi.mock('@/hooks/useSupabaseSession',()=>({useSupabaseSession:()=>({user:f.user})}));
vi.mock('@/hooks/useGolfCoursesInfinite',()=>({useGolfCoursesInfinite:()=>({data:{pages:[gbi19.map(c=>({...c,country:'England',thumbnail_image:null,list_memberships:[{list_slug:'gb-i',rank:c.publishedRank},{list_slug:'global',rank:c.publishedRank}]}))]},isLoading:false,isError:false,isPlaceholderData:f.placeholder})}));
vi.mock('@/hooks/top100/useTop100Enrichment',()=>({useTop100Enrichment:()=>({data:new Map(gbi19.map(c=>[c.id,{rating:c.rating,ratingCount:c.ratingCount,subScores:c.subScores}])),isLoading:false})}));
vi.mock('@/hooks/useTop100ProgressForUser',()=>({useTop100ProgressForUser:()=>({data:{lists:[{listSlug:'gb-i',played:23,total:100},{listSlug:'global',played:8,total:100}]},isLoading:false,isFetchedAfterMount:true})}));
vi.mock('@/hooks/top100/useTop100GolferBaseline',()=>({useTop100GolferBaseline:()=>new Map()}));
vi.mock('@/hooks/top100/useTop100Race',()=>({useTop100Race:()=>({data:[{user_id:'me',is_viewer:true,pos:3,total_members:35}],isPending:false,isError:false,isPlaceholderData:false}),useCareerBoard:()=>({data:[],isPending:false,isError:false,isPlaceholderData:false,isFetched:true,status:'success'}),TOP100_METRIC:{'gb-i':'top_100_gbni_distinct',global:'top_100_worldwide_distinct',europe:'top_100_europe_distinct',usa:'top_100_usa_distinct'}}));
vi.mock('@/hooks/gam/useTop100ListProgress',()=>({useTop100ListProgress:()=>({data:[],isPending:false})}));
vi.mock('@/components/courses/top100/Top100RaceSection',()=>({Top100RaceSection:()=> <div data-top100-race /> }));
vi.mock('@/components/courses/top100/YourHundredSection',()=>({YourCoursesDropdown:()=> <div data-your-courses /> }));
import Top100CoursesHubPanel from '@/components/courses/Top100CoursesHubPanel';

const pointer = (el: Element, type: 'pointerdown' | 'pointerup') => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); }); };
const press = (el: Element) => { pointer(el, 'pointerdown'); pointer(el, 'pointerup'); };
const input = (id: string, publishedRank: number, rating: number, ratingCount = 5): ArgumentInput => ({ id, name: id, imageUrl: null, publishedRank, rating, ratingCount });
function wrapper({ children }: { children: React.ReactNode }) { return <MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider></MemoryRouter>; }
const course = (id: string, rank: number, collected: boolean, how: 'played' | 'rated' | 'ticked' | null = 'played', date: string | null = '2025-03-14') => ({ course_id: id, rank, name: id, short_name: id, logo_url: null, lat: null, lng: null, nation: 'Scotland', collected, date: collected ? date : null, how: collected ? how : null });
const payload = (courses: ReturnType<typeof course>[]): CollectionPayload => ({ visible: true, own: true, list: { slug: 'gb-i', name: 'GB&I Top 100' }, holder: { name: 'Me', avatar_url: null }, total: 100, collected: courses.filter(c => c.collected).length, since: null, latest: null, tier: null, bronze: 25, silver: 50, gold: 75, nations: [], courses, intro_seen: true, new_course_ids: [] });
afterEach(cleanup);
beforeEach(() => { sessionStorage.clear(); localStorage.clear(); f.placeholder = false; f.gateRevealed = true; f.user = { id: 'me' }; p.collection = null; p.extras = null; p.waiting = null; sessionStorage.setItem('top100-last-filters', JSON.stringify({ list: 'gb-i', ranking: 'official' })); });

describe('Brief 276 movers rules', () => {
  /* a 1->6 (5 ratings), b 2->1, c 3->2, d 4->3, e 5->4, f 6->5 with 2 ratings */
  const rows = compareRows([input('a', 1, 7.0), input('b', 2, 9.5), input('c', 3, 9.4), input('d', 4, 9.3), input('e', 5, 9.2), input('f', 6, 9.1, 2)]);
  it('T1 movers: a gap, 3 or more ratings, biggest gap first, then more ratings, then official order', () => {
    const m = moverRows(rows);
    expect(m[0].id).toBe('a');
    expect(m.every(r => r.divergence !== 0 && r.ratingCount >= 3)).toBe(true);
    expect(m.map(r => r.id)).not.toContain('f');
    const tie = compareRows([input('x', 1, 8, 3), input('y', 2, 9, 6)]);
    expect(moverRows(tie).map(r => r.id)).toEqual(['y', 'x']);
  });
  it('T2 the page opens on movers when there is one; otherwise official', () => {
    expect(defaultCompareView(rows)).toBe('movers');
    expect(defaultCompareView(compareRows([input('p', 1, 9), input('q', 2, 8)]))).toBe('official');
    expect(defaultCompareView(compareRows([input('p', 1, 8, 2), input('q', 2, 9, 2)]))).toBe('official');
  });
  it('T3 every view caps at 5', () => {
    const big = compareRows(gbi19);
    for (const v of ['movers', 'official', 'golfers'] as const) expect(chartRows(big, v).length).toBeLessThanOrEqual(5);
    expect(chartRows(big, 'official')).toHaveLength(5);
  });
  it('T4 movers lead', () => {
    expect(comparisonLead(19, 'GB&I', 'movers', 7)).toBe('The 5 courses where golfers and the official list disagree most, from the GB&I courses with 3 or more golfer ratings. Tap a course to see why.');
    expect(comparisonLead(19, 'GB&I', 'movers', 3)).toBe('The 3 courses where golfers and the official list disagree most, from the GB&I courses with 3 or more golfer ratings. Tap a course to see why.');
    expect(comparisonLead(19, 'GB&I', 'movers', 1)).toBe('The course where golfers and the official list disagree most, from the GB&I courses with 3 or more golfer ratings. Tap a course to see why.');
  });
});

describe('Brief 276 chart', () => {
  const big = compareRows(gbi19);
  it('T5 movers first with long and short labels; the sheet keeps official and golfers only', () => {
    const { container } = render(<Top100CompareChart rows={big} onOpenCourse={vi.fn()} initialView="movers" />);
    const views = [...container.querySelectorAll('[data-compare-togglerow] [data-compare-view]')].map(b => b.getAttribute('data-compare-view'));
    expect(views).toEqual(['movers', 'official', 'golfers']);
    const mv = container.querySelector('[data-compare-view="movers"]')!;
    expect(mv.getAttribute('aria-pressed')).toBe('true');
    expect(mv.querySelector('.t100b-long')?.textContent).toBe('Biggest movers'); expect(mv.querySelector('.t100b-short')?.textContent).toBe('Movers');
    expect([...container.querySelectorAll('[data-compare-row]')].map(r => r.getAttribute('data-compare-row'))).toEqual(moverRows(big).slice(0, 5).map(r => r.id));
    fireEvent.click(screen.getByRole('button', { name: /ALL 19/ }));
    const sheet = document.querySelector('[data-compare-sheet]')!;
    expect([...sheet.querySelectorAll('[data-compare-view]')].map(b => b.getAttribute('data-compare-view'))).toEqual(['official', 'golfers']);
    expect(sheet.querySelector('[data-compare-view="official"]')!.getAttribute('aria-pressed')).toBe('true');
  });
  it('T6 See all shortens to All on small phones', () => {
    const { container } = render(<Top100CompareChart rows={big} onOpenCourse={vi.fn()} />);
    expect(container.querySelector('.t100b-see-all .t100b-long')?.textContent).toBe('SEE ');
    expect(container.querySelector('.t100b-see-all')?.textContent).toBe('SEE ALL 19');
  });
});

describe('Brief 276 passport rules', () => {
  it('T7 stamp words, months, rarity and the filter', () => {
    expect([stampWord('played'), stampWord('ticked'), stampWord('rated')]).toEqual(['PLAYED', 'PLAYED', 'REVIEWED']);
    expect(stampMonth('2025-03-14')).toBe('MAR 2025'); expect(stampMonth('2026-12-01T10:00:00Z')).toBe('DEC 2026'); expect(stampMonth(null)).toBeNull(); expect(stampMonth('2026-13-01')).toBeNull();
    const data = payload([course('a', 1, true), course('b', 2, true, 'rated', '2024-08-02'), course('c', 3, false)]);
    const s = cardStamps(data, { a: 3, b: 40 }, 64);
    expect([...s.keys()]).toEqual(['a', 'b']); expect(s.get('a')).toEqual({ how: 'played', date: '2025-03-14', rare: true }); expect(s.get('b')!.rare).toBe(false);
    expect(cardStamps(data, { a: 3 }, 19).get('a')!.rare).toBe(false);
    expect(passesCollectFilter('to', 'c', s)).toBe(true); expect(passesCollectFilter('to', 'a', s)).toBe(false); expect(passesCollectFilter('got', 'a', s)).toBe(true); expect(passesCollectFilter('all', 'c', s)).toBe(true);
    expect(collectFilterEmpty('to')).toBe('Nothing left to collect on this list.'); expect(collectFilterEmpty('got')).toBe('No stamps on this list yet.');
    expect(passportStripLine('GB&I', 25, 100)).toBe('Your GB&I passport · 75 to collect'); expect(passportStripLine('GB&I', 100, 100)).toBe('Your GB&I passport · complete');
    expect(top100PassportRoute('europe')).toBe('/profile?tab=overview&honour=top100:europe');
  });
});

describe('Brief 276 passport strip', () => {
  function Where() { return <span data-where={useLocation().pathname + useLocation().search} />; }
  it('T8 stamps: cover at its stage, the count, what is left, the waiting badge; a tap opens the passport', () => {
    const data = payload(Array.from({ length: 30 }, (_, i) => course(`c${i}`, i + 1, i < 25)));
    render(<MemoryRouter><Top100PassportStrip slug="gb-i" label="GB&I" data={data} waiting={3} /><Where /></MemoryRouter>);
    const strip = document.querySelector('[data-top100-passport]')!;
    expect(strip.getAttribute('data-top100-passport')).toBe('3');
    expect(strip.querySelector('.t276-big')!.textContent).toBe('25/100');
    expect(strip.querySelector('.t276-line')!.textContent).toBe('Your GB&I passport · 75 to collect');
    expect(strip.querySelector('[data-top100-passport-waiting]')!.textContent).toBe('+3');
    expect(strip.querySelector('.t276-mini')!.classList.contains('t100c-s3')).toBe(true);
    expect(strip.querySelector('.t100c-crest-foil')).not.toBeNull();
    press(screen.getByRole('button', { name: 'Open your GB&I passport, 25 of 100' }));
    expect(document.querySelector('[data-where]')!.getAttribute('data-where')).toBe('/profile?tab=overview&honour=top100:gb-i');
  });
  it('T9 no stamps yet: the start line; no data: nothing', () => {
    const { container, rerender } = render(<MemoryRouter><Top100PassportStrip slug="europe" label="Europe" data={payload([course('a', 1, false)])} waiting={0} /></MemoryRouter>);
    expect(container.querySelector('[data-top100-passport="empty"] .t276-start')!.textContent).toBe('Start your Europe passport');
    expect(container.querySelector('[data-top100-passport-waiting]')).toBeNull();
    rerender(<MemoryRouter><Top100PassportStrip slug="europe" label="Europe" data={null} waiting={0} /></MemoryRouter>);
    expect(container.querySelector('[data-top100-passport]')).toBeNull();
  });
});

describe('Brief 276 panel', () => {
  const ids = gbi19.map(c => c.id);
  it('T10 a member with stamps: the strip, then the filter replaces the count and filters the list', () => {
    p.collection = payload(ids.map((id, i) => course(id, i + 1, i < 4)));
    p.waiting = { 'gb-i': 2 };
    const { container } = render(<Top100CoursesHubPanel />, { wrapper });
    expect(container.querySelector('[data-top100-passport] .t276-big')!.textContent).toBe('4/100');
    expect(container.querySelector('[data-top100-passport-waiting]')!.textContent).toBe('+2');
    const strip = container.querySelector('[data-top100-passport]')!; const versus = container.querySelector('[data-golfers-versus]')!;
    expect(strip.compareDocumentPosition(versus) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('.t119-control-count')).toBeNull();
    const opts = [...container.querySelectorAll('[data-collect-filter-option]')].map(b => b.textContent);
    expect(opts).toEqual([`All${ids.length}`, `To collect${ids.length - 4}`, 'Collected4']);
    expect(container.querySelector('[data-collect-filter-option="all"]')!.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(container.querySelector('[data-collect-filter-option="got"]')!);
    expect(container.querySelector('[data-collect-filter-option="got"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('[id^="top100-card-"]')).toHaveLength(4);
    fireEvent.click(container.querySelector('[data-collect-filter-option="to"]')!);
    expect(container.querySelectorAll('[id^="top100-card-"]')).toHaveLength(ids.length - 4);
  });
  it('T11 everything collected: To collect says nothing is left', () => {
    p.collection = payload(ids.map((id, i) => course(id, i + 1, true)));
    const { container } = render(<Top100CoursesHubPanel />, { wrapper });
    fireEvent.click(container.querySelector('[data-collect-filter-option="to"]')!);
    expect(container.querySelector('[data-collect-filter-empty]')!.textContent).toBe('Nothing left to collect on this list.');
  });
  it('T12 no stamps on the list: the start strip and the count line, no filter', () => {
    p.collection = payload(ids.map((id, i) => course(id, i + 1, false)));
    const { container } = render(<Top100CoursesHubPanel />, { wrapper });
    expect(container.querySelector('[data-top100-passport="empty"]')).not.toBeNull();
    expect(container.querySelector('[data-collect-filter]')).toBeNull();
    expect(container.querySelector('.t119-control-count')).not.toBeNull();
  });
  it('T13 signed out: no strip, no filter, no shell', () => {
    f.user = null;
    const { container } = render(<Top100CoursesHubPanel />, { wrapper });
    expect(container.querySelector('[data-top100-passport]')).toBeNull(); expect(container.querySelector('[data-top100-passport-shell]')).toBeNull(); expect(container.querySelector('[data-collect-filter]')).toBeNull();
  });
  it('T14 the page opens the chart on Biggest movers', () => {
    const { container } = render(<Top100CoursesHubPanel />, { wrapper });
    expect(container.querySelector('[data-golfers-versus] [data-compare-view="movers"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('[data-golfers-versus] [data-compare-row]').length).toBeLessThanOrEqual(5);
  });
});

describe('Brief 276 source and CSS', () => {
  const panel = readFileSync('src/components/courses/Top100CoursesHubPanel.tsx', 'utf8');
  const card = readFileSync('src/components/courses/BrowseCourseCard.tsx', 'utf8');
  const css = readFileSync('src/components/courses/top100/top100Passport.css', 'utf8');
  it('T15 the card swaps the pill for the stamp; the gate waits for the passport; the shell draws the strip', () => {
    expect(card).toContain('<PlayedPill status={stamp ? null : tick.pill} />');
    expect(card).toContain('{stamp ? <CardStampMark stamp={stamp} /> : null}');
    expect(panel).toContain('<GateReport id="passport" ready={!memberId || passport.isFetched || passport.isError} />');
    expect(panel).toContain('passport={Boolean(memberId)}');
  });
  it('T16 CSS: the stamp sits left of the tick, rare is red, weights 400-700, nothing scales', () => {
    expect(css).toContain('.t276-stamp { position:absolute; top:12px; right:58px;');
    expect(css).toContain('.t276-stamp[data-rare] { border-color:#E5484D; color:#E5484D;');
    for (const m of css.matchAll(/font-weight:(\d+)/g)) expect([400, 500, 600, 700]).toContain(Number(m[1]));
    expect(css).not.toMatch(/scale\(|#F5A524/i);
  });
});
