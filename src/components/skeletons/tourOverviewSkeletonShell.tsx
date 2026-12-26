/** Skeleton-only Tour overview markup. Imports are limited to tokens and its
 * own CSS; mounted overview components and readiness gates stay out of launch. */
import React, { type CSSProperties } from 'react';
import { heroBandSpacing, HERO_BAND_ATTR } from '@/lib/heroHeights';
import { MEMBER_CELL, MEMBER_PANEL, PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { WHITE_ALPHA_06, WHITE_ALPHA_08 } from '@/features/tourhub/_shared/tokens';
import './TourHubOverviewSkeleton.css';

export const OVERVIEW_SHAPE_MAX_AGE = 12 * 60 * 60 * 1000;
export type NewsItemShape = { headline: 1 | 2 | 3; details: 1 | 2 };
export type AlsoEventShape = { rows: number; sitLines: 1 | 2 };
export type PicksShape = { sentenceLines: 1 | 2 | 3; recordLines: 1 | 2 };
export type ComingNextShape = { lastLines: 1 | 2 | 3; nameLines: 1 | 2 | 3 };
export type OverviewShape = {
  bigOnes: boolean;
  hybridPhase?: 'live' | 'completed' | 'upcoming' | 'recap';
  hybridComingRows?: number;
  chips: boolean; movers: boolean; boardRows: number; fullLeaderboard: boolean;
  picks: PicksShape | null; leadersRows: number; storyBand: boolean; alsoEvents: AlsoEventShape[];
  comingNext: ComingNextShape | null; comingMonths: Array<Array<1 | 2>>; rankingsRows: number; climb: boolean;
  newsLead: boolean; newsPair: [NewsItemShape, NewsItemShape] | null; newsList: NewsItemShape[]; at?: number;
};
export const EMPTY_OVERVIEW_SHAPE: OverviewShape = {
  bigOnes: false, chips: false, movers: false, boardRows: 0, fullLeaderboard: false, picks: null,
  leadersRows: 0, storyBand: false, alsoEvents: [], comingNext: null, comingMonths: [],
  rankingsRows: 0, climb: false, newsLead: false, newsPair: null, newsList: [],
};
const shapeKey = (lens: string | null) => `tour-overview-shape:v5:${lens ?? 'all'}`;
const countBounds = { boardRows: 10, leadersRows: 3, rankingsRows: 5 } as const;
const flags = ['chips', 'movers', 'fullLeaderboard', 'storyBand', 'climb', 'newsLead'] as const;
const emptyShape = (): OverviewShape => ({ ...EMPTY_OVERVIEW_SHAPE, alsoEvents: [], comingMonths: [], newsList: [] });
const validCount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);
const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
export function readOverviewShape(lens: string | null = 'all', now = Date.now()): OverviewShape {
  try {
    const value = JSON.parse(localStorage.getItem(shapeKey(lens)) ?? 'null');
    if (!value || typeof value !== 'object' || !Number.isFinite(value.at) || value.at > now || now - value.at > OVERVIEW_SHAPE_MAX_AGE) return emptyShape();
    const shape = emptyShape();
    if (value.bigOnes !== undefined && typeof value.bigOnes !== 'boolean') return emptyShape();
    shape.bigOnes = value.bigOnes === true;
    if (value.hybridPhase !== undefined) {
      if (!['live', 'completed', 'upcoming', 'recap'].includes(value.hybridPhase)) return emptyShape();
      shape.hybridPhase = value.hybridPhase;
    }
    if (value.hybridComingRows !== undefined) {
      if (!validCount(value.hybridComingRows) || value.hybridComingRows < 0 || value.hybridComingRows > 5) return emptyShape();
      shape.hybridComingRows = value.hybridComingRows;
    }
    for (const flag of flags) {
      if (typeof value[flag] !== 'boolean') return emptyShape();
      shape[flag] = value[flag];
    }
    for (const key of Object.keys(countBounds) as Array<keyof typeof countBounds>) {
      if (!validCount(value[key])) return emptyShape();
      shape[key] = clamp(value[key], countBounds[key]);
    }
    const inRange = (n: unknown, min: number, max: number) => validCount(n) && n >= min && n <= max;
    if (value.picks !== null && (!value.picks || typeof value.picks !== 'object' || Array.isArray(value.picks) || !inRange(value.picks.sentenceLines, 1, 3) || !inRange(value.picks.recordLines, 1, 2))) return emptyShape();
    if (value.comingNext !== null && (!value.comingNext || typeof value.comingNext !== 'object' || Array.isArray(value.comingNext) || !inRange(value.comingNext.lastLines, 1, 3) || !inRange(value.comingNext.nameLines, 1, 3))) return emptyShape();
    shape.picks = value.picks;
    shape.comingNext = value.comingNext;
    const newsItem = (item: unknown): item is NewsItemShape => !!item && typeof item === 'object' && inRange((item as NewsItemShape).headline, 1, 3) && inRange((item as NewsItemShape).details, 1, 2);
    if (!Array.isArray(value.alsoEvents) || value.alsoEvents.length > 3 || !value.alsoEvents.every((item: AlsoEventShape) => item && typeof item === 'object' && inRange(item.rows, 0, 4) && inRange(item.sitLines, 1, 2))) return emptyShape();
    if (!Array.isArray(value.comingMonths) || value.comingMonths.length > 3 || !value.comingMonths.every((month: unknown) => Array.isArray(month) && month.length <= 6 && month.every(n => inRange(n, 1, 2)))) return emptyShape();
    if (!Array.isArray(value.newsList) || value.newsList.length > 3 || !value.newsList.every(newsItem)) return emptyShape();
    if (value.newsPair !== null && (!Array.isArray(value.newsPair) || value.newsPair.length !== 2 || !value.newsPair.every(newsItem))) return emptyShape();
    shape.alsoEvents = value.alsoEvents;
    shape.comingMonths = value.comingMonths;
    shape.newsList = value.newsList;
    shape.newsPair = value.newsPair;
    return { ...shape, at: value.at };
  } catch { return emptyShape(); }
}

function HybridBar({ width = '65%', font = 13 }: { width?: string | number; font?: number }) { return <span data-shell-bar className="clb-shimmer-dark" style={{ display: 'block', width, maxWidth: '100%', height: Math.round(font * .62), borderRadius: 4, background: 'var(--ov48-shell-bar)' }} />; }
function HybridLine({ width, font = 13 }: { width?: string | number; font?: number }) { return <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, height: font * 1.4, overflow: 'hidden' }}><HybridBar width={width} font={font} /></div>; }
function HybridHead() { return <div style={{ padding: '28px 20px 12px' }}><HybridLine width={110} font={11} /><div style={{ marginTop: 5 }}><HybridLine width="65%" font={21} /></div></div>; }
function HybridTiles({ count = 3 }: { count?: number }) { return <div className="ov48-tiles" data-tour-shell="tiles" style={{ gridTemplateColumns: `repeat(${count},minmax(0,1fr))` }}>{Array.from({ length: count }, (_, i) => <div className="ov48-tile" key={i}><HybridLine font={24} width={36} /><HybridLine font={9} width="75%" /></div>)}</div>; }
function HybridRows({ count }: { count: number }) { return <div className="ov48-card" style={{ '--ov48-columns': '28px minmax(0,1fr) 44px 32px 42px', '--ov48-narrow-columns': '26px minmax(0,1fr) 40px 30px 40px' } as CSSProperties}><div className="ov48-board-header"><HybridLine width="80%" font={10} /></div>{Array.from({ length: count }, (_, i) => <div key={i} data-shell-board-row className="ov48-board-grid ov48-board-row"><HybridLine width={15} font={12} /><HybridLine width="85%" font={14} /><HybridLine width={18} font={12} /><HybridLine width={16} font={12} /><HybridLine width={28} font={17} /></div>)}</div>; }
function HybridOverviewShell({ shape, children }: { shape: OverviewShape; children?: React.ReactNode }) {
  const phase = shape.hybridPhase ?? 'live';
  return <>
    <div className="ov48-photo" {...HERO_BAND_ATTR} style={heroBandSpacing()} data-tour-shell="hero" data-overview-skeleton-hero><div className="ov48-photo-content"><HybridLine width="55%" font={11} /><div style={{ marginTop: 8 }}><HybridLine width="95%" font={30} /><HybridLine width="70%" font={30} /></div>{phase !== 'recap' ? <div style={{ marginTop: 6 }}><HybridLine width="85%" font={13} /></div> : null}<div className="ov48-glass"><div className="ov48-glass-left"><span style={{ width: 48, height: 48, borderRadius: 15, background: 'var(--ov48-shell-bar)', flex: 'none' }} /><div style={{ minWidth: 0, flex: 1 }}><HybridLine width="55%" font={9.5} /><HybridLine width="85%" font={16} /><HybridLine width="95%" font={12} /></div></div><HybridLine width={42} font={34} /></div>{phase === 'recap' ? <div className="ov48-next-up"><div style={{ minWidth: 0, flex: 1 }}><HybridLine width={55} font={9.5} /><HybridLine width="80%" font={14} /><HybridLine width="70%" font={11.5} /></div><HybridLine width={25} font={22} /></div> : null}</div></div>
    <div className="ov48-switcher" data-tour-shell="chips">{[23, 30, 52, 44, 17].map((w, i) => <div key={i} style={{ padding: '8px 0', display: 'flex', justifyContent: 'center', minWidth: 0 }}><HybridBar width={w} font={12.5} /></div>)}</div>
    <HybridTiles />
    {phase === 'upcoming' ? <><section data-tour-shell="yourPlayers"><HybridHead /><HybridRows count={3} /></section><section data-tour-shell="lastYear"><HybridHead /><div className="ov48-card ov48-shell-chart" /></section></> : <section data-tour-shell="board"><HybridHead /><HybridRows count={phase === 'recap' ? 5 : shape.boardRows || 10} /></section>}
    {phase !== 'upcoming' && phase !== 'recap' ? <section data-tour-shell="movers"><HybridHead /><div className="ov48-movers">{[0, 1, 2].map(i => <div key={i} className="ov48-mover" data-shell-mover-card><HybridLine width={48} font={20} /><HybridLine width="90%" font={14} /><HybridLine width={45} font={12} /></div>)}</div></section> : null}
    {phase === 'completed' ? <section data-tour-shell="won"><HybridHead /><div className="ov48-card ov48-shell-chart" /></section> : null}
    {phase === 'recap' ? <><section data-tour-shell="cards"><HybridHead /><div className="ov48-card ov48-recap-cards">{Array.from({ length: 12 }, (_, i) => <HybridLine key={i} width="90%" font={12.5} />)}</div></section><section data-tour-shell="picks"><HybridHead /><HybridTiles /></section></> : <><section data-tour-shell="course"><HybridHead />{phase === 'upcoming' ? <>{[0, 1].map(n => <div key={n} className="ov48-card ov48-shell-scorecard">{Array.from({ length: 3 }, (_, i) => <HybridLine key={i} width="98%" font={11} />)}</div>)}</> : <div className="ov48-card ov48-heat-card"><div className="ov48-heat-grid">{Array.from({ length: 18 }, (_, i) => <div className="ov48-heat-hole" key={i}><i /><HybridLine width="65%" font={10} /></div>)}</div><div className="ov48-heat-split">{[0, 1].map(i => <div key={i}><HybridLine width="90%" font={9.5} />{[0, 1, 2].map(n => <HybridLine key={n} width="90%" font={13} />)}</div>)}</div></div>}</section><section data-tour-shell="picks"><HybridHead /><div className="ov48-rail">{[0, 1, 2].map(i => <div key={i} className="ov48-tile" style={{ width: 140, flex: 'none' }}><span style={{ width: 40, height: 40, borderRadius: 13, background: 'var(--ov48-shell-bar)' }} /><HybridLine width="95%" font={14} /><HybridLine width="70%" font={12} /></div>)}</div></section></>}
    {children}
  </>;
}

const SHELL_BAR_ON_PANEL = '#26262C';
const SHELL_OUTLINE = `1px solid ${WHITE_ALPHA_08}`;
const SHELL_SEPARATOR = `1px solid ${WHITE_ALPHA_06}`;
function Bar({ width = '65%', font = 13, panel = false }: { width?: string | number; font?: number; panel?: boolean }) {
  return <span data-shell-bar className="clb-shimmer-dark" style={{ display: 'block', width, maxWidth: '100%', flexShrink: 1, height: Math.round(.62 * font), borderRadius: 6, background: panel ? SHELL_BAR_ON_PANEL : MEMBER_CELL }} />;
}
function Line({ width, font = 13, line = 1.5, panel = false }: { width?: string | number; font?: number; line?: number; panel?: boolean }) {
  return <span style={{ height: font * line, display: 'flex', alignItems: 'center', minWidth: 0, overflow: 'hidden' }}><Bar width={width} font={font} panel={panel} /></span>;
}
function Lines({ widths, font, line, panel = false }: { widths: Array<number | string>; font: number; line: number; panel?: boolean }) {
  return <>{widths.map((width, i) => <Line key={i} width={width} font={font} line={line} panel={panel} />)}</>;
}
function Avatar({ size, height = size, radius = '34%' }: { size: number; height?: number; radius?: string | number }) {
  return <span style={{ display: 'block', flex: 'none', width: size, height, borderRadius: radius, background: MEMBER_CELL }} />;
}
function Head({ width = 142 }: { width?: number }) {
  return <div style={{ minHeight: 28, margin: '0 24px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}><Line width={width} font={20} line={1.2} /><Line width={60} font={12} /></div>;
}
function ChipsShell({ rankings = false }: { rankings?: boolean }) {
  return <div data-tour-shell={rankings ? undefined : 'chips'} className={rankings ? undefined : 'overview-tour-chips'} style={{ display: 'flex', gap: rankings ? 6 : 'var(--rail-chip-gap, 6px)', overflow: 'hidden', minWidth: 0, ...(rankings ? { padding: '0 24px' } : {}) }}>
    {(rankings ? [33, 78, 30, 60] : [23, 30, 52, 65, 50]).map((width, i) => <div key={i} style={{ flex: '1 1 auto', minWidth: 0, height: rankings ? 32 : 'calc(var(--rail-chip-font, 12px) * 1.5 + 14px)', borderRadius: 11, border: SHELL_OUTLINE, padding: rankings ? '6px 11px' : '6px var(--rail-chip-pad-x, 11px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bar width={width} font={11} /></div>)}
  </div>;
}
function StoryShell() { return <div data-tour-shell="story" style={{ position: 'relative', height: 340, marginTop: 26, overflow: 'hidden', background: MEMBER_PANEL }}><div style={{ position: 'absolute', top: 13, left: 24, right: 24 }}><Line width={183} font={9} line={1.2} panel /></div><div style={{ position: 'absolute', left: 24, right: 24, bottom: 14 }}><Lines widths={['99%', '66%']} font={25} line={1.13} panel /><div style={{ marginTop: 9 }}><Lines widths={['92%', '94%', '38%']} font={13.5} line={1.48} panel /></div></div></div>; }
const RANK_GRID = '26px minmax(0,1fr) 58px 48px';
function RankingsShell({ rows = 0, climb = false }: { rows?: number; climb?: boolean }) {
  return <section data-tour-shell="rankings"><Head width={149} /><ChipsShell rankings /><div style={{ margin: '16px 24px 0' }}><Lines widths={['95%', '20%']} font={13.5} line={1.4} /></div><div style={{ display: 'grid', gridTemplateColumns: RANK_GRID, columnGap: 10, alignItems: 'end', margin: '16px 24px 0', paddingBottom: 6, borderBottom: SHELL_SEPARATOR }}>{[27, 37, 68, 36].map((width, i) => <Line key={i} width={width} font={9} line={1.5} />)}</div>{Array.from({ length: rows }, (_, i) => <div key={i} data-shell-rank-row style={{ width: '100%', minHeight: 58, padding: '9px 24px', display: 'grid', gridTemplateColumns: RANK_GRID, columnGap: 10, alignItems: 'center' }}><Line width={10} font={14} /><div style={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 11 }}><Avatar size={34} height={36} /><div style={{ minWidth: 0, flex: 1 }}><Line width={[115, 86, 108, 110, 110][i]} font={14.5} /><div style={{ marginTop: 6 }}><Bar width={i ? '50%' : '100%'} font={5} /></div></div></div><div style={{ display: 'flex', justifyContent: 'flex-end' }}><Line width={10} font={12} /></div><div style={{ display: 'flex', justifyContent: 'flex-end' }}><Line width={27} font={15} /></div></div>)}{climb && <div data-shell-climb style={{ margin: '14px 16px 0', padding: '12px 14px', borderRadius: 14, background: MEMBER_PANEL, border: SHELL_OUTLINE, display: 'flex', alignItems: 'center', gap: 12, width: 'calc(100% - 32px)', minHeight: 85 }}><div style={{ minWidth: 0 }}><Line width={169} font={9} /><div style={{ marginTop: 3 }}><Lines widths={[204, 86]} font={14} line={1.5} /></div></div></div>}</section>;
}
function NewsStoryShell({ kind, item = { headline: 3, details: 1 } }: { kind: 'hero' | 'pair' | 'row'; item?: NewsItemShape }) {
  const panel = kind === 'hero';
  return <div data-shell-news-shape={kind} className={`overview-news-story overview-news-${kind}`}><div className="overview-news-photo" style={{ background: MEMBER_PANEL, ...(kind === 'row' ? { order: 2 } : {}) }} /><div className="overview-news-copy"><div className="overview-news-kicker"><Line width={kind === 'row' ? 140 : 100} font={10} line={1.5} panel={panel} /></div><h3><Lines widths={kind === 'hero' ? ['88%', '82%', '20%'] : ['90%', '98%', '40%'].slice(0, item.headline)} font={kind === 'hero' ? 27 : kind === 'pair' ? 15 : 15.5} line={kind === 'hero' ? 1.12 : kind === 'pair' ? 1.28 : 1.3} panel={panel} /></h3>{panel && <p><Lines widths={['96%', '82%', '61%']} font={14.5} line={1.45} panel /></p>}<div className="overview-news-details"><Lines widths={[132, 80].slice(0, item.details)} font={11.5} line={1.5} panel={panel} /></div></div></div>;
}
function NewsShell({ lead = false, pair = null, list = [] }: { lead?: boolean; pair?: [NewsItemShape, NewsItemShape] | null; list?: NewsItemShape[] }) {
  return <section data-tour-shell="news" className="overview-news"><Head width={54} />{lead && <NewsStoryShell kind="hero" />}<div style={{ padding: '0 24px' }}>{pair && <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 14, marginTop: 24 }}>{pair.map((item, i) => <NewsStoryShell key={i} kind="pair" item={item} />)}</section>}{list.length > 0 && <section style={{ marginTop: 10 }}>{list.map((item, i) => <div key={i} data-shell-news-list style={{ borderTop: i === 0 ? 'none' : SHELL_SEPARATOR }}><NewsStoryShell kind="row" item={item} /></div>)}</section>}</div></section>;
}
/** Brief 256: remembered rail geometry; independent launch shell keeps no read hooks. */
function BigOnesShell() {
  return <section data-tour-shell="bigOnes" style={{ minWidth: 0 }}>
    <div style={{ margin: '0 24px 10px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}><div style={{ minWidth: 0 }}><Line width={150} font={11 / .62} line={.62} panel={false} /><div style={{ marginTop: 8 }}><Line width={250} font={24 / .62} line={.62} panel={false} /></div></div><Line width={64} font={14 / .62} line={.62} panel={false} /></div>
    <div style={{ display: 'flex', gap: 10, padding: '0 16px', overflow: 'hidden' }}>{[0, 1].map(i => <div key={i} style={{ flex: '0 0 268px', height: 380, borderRadius: 18, background: MEMBER_PANEL }} />)}</div>
    <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 14 }}>{[0, 1, 2, 3, 4, 5].map(i => <span key={i} style={{ width: i === 0 ? 16 : 6, height: 6, borderRadius: 3 }}><Bar width={i === 0 ? 16 : 6} font={6 / .62} panel={false} /></span>)}</div>
  </section>;
}
export function TourOverviewShell({ shape }: { shape: OverviewShape }) {
  const below = shape.bigOnes || shape.alsoEvents.length > 0 || shape.comingNext || shape.comingMonths.length > 0 || shape.rankingsRows > 0 || shape.climb || shape.newsLead || shape.newsPair || shape.newsList.length > 0;
  return <div data-tour-overview-fallback aria-hidden style={{ minHeight: '100vh', background: PAGE_CANVAS }}><style>{`
[data-tour-overview-fallback] .coming-row,
[data-tour-overview-fallback] .also-event { border-bottom: ${SHELL_SEPARATOR}; }
[data-tour-overview-fallback] .coming-row:last-child,
[data-tour-overview-fallback] .also-event:last-child { border-bottom: 0; }
[data-tour-overview-fallback] .coming-photo::after,
[data-tour-overview-fallback] .overview-news-photo::after { content: none; }
[data-tour-overview-fallback] .overview-news-hero .overview-news-copy { bottom: 22px; }
@media (max-width:340px) {
 [data-tour-overview-fallback] { --shell-head-1:83px; --shell-head-2:185px; --shell-head-3:167px; --shell-venue:218px; }
}
`}</style><HybridOverviewShell shape={shape}><div data-shell-below-column style={{ display: 'flex', flexDirection: 'column', gap: 32, paddingTop: below ? 32 : 0 }}>
{shape.alsoEvents.length > 0 ? <section data-tour-shell="alsoThisWeek"><Head /><div className="ov48-rail" data-shell-also-events>{shape.alsoEvents.map((_, i) => <div className="ov48-also-card ov48-also-card" key={i} data-shell-also-event><Line width={110} font={9.5} /><Line width="90%" font={15} /><Line width="70%" font={15} /><Line width="95%" font={13} /><Line width="80%" font={13} /></div>)}</div></section> : null}
{(shape.hybridComingRows || shape.comingNext || shape.comingMonths.length > 0) ? <section data-tour-shell="comingUp"><Head /><div className="ov48-card ov48-list-card">{Array.from({ length: shape.hybridComingRows ?? Math.min(5, (shape.comingNext ? 1 : 0) + shape.comingMonths.flat().length) }, (_, i) => <div key={i} className="ov48-list-row" data-shell-coming-row><div style={{ minWidth: 0, flex: 1 }}><Line width={90} font={9.5} /><Line width="90%" font={14.5} /><Line width="75%" font={11.5} /></div><Line width={45} font={15} /></div>)}</div></section> : null}
{shape.bigOnes ? <BigOnesShell /> : null}
{shape.storyBand ? <StoryShell /> : null}{(shape.newsLead || shape.newsPair || shape.newsList.length > 0) && <NewsShell lead={shape.newsLead} pair={shape.newsPair} list={shape.newsList} />}{(shape.rankingsRows > 0 || shape.climb) && <RankingsShell rows={shape.rankingsRows} climb={shape.climb} />}</div></HybridOverviewShell></div>;
}
