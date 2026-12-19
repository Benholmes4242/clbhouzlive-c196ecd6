import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * Region rails under the tile (BRIEF_WHATS_BEEN_PLAYED §4, signed-off
 * region-rails mock, revised by BRIEF_WHATS_BEEN_PLAYED_V3: home nation, one
 * rest-of-grouping rail, Abroad; no top-ups). Rail plans come from playedRings.buildRails. Since BRIEF_WHATS_BEEN_PLAYED_V2 rails hold every active
 * course outside the first tab, so a course may sit in a tab and a rail. Since
 * BRIEF_WHATS_BEEN_PLAYED_V4 §4 a card opens that course's tile in a sheet
 * (onOpen, owned by WhoPlayingSection) and never navigates itself; "See all ›" opens section 08 on the Played board scoped to the
 * nation, the way ByRegionSection's tiles write the country param.
 */
import { useSearchParams } from 'react-router-dom';
import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import type React from 'react';
import { HoleInlineVideo } from '@/components/course-media-tab/HoleInlineVideo';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { cardMediaKey, useCardMediaRows, type CardMediaItem } from './useNewestCourseMedia';
import { useActiveActor } from '@/context/ActiveActorContext';
import { windowStartIso } from './usePlayedRounds';
import { formatRatingValue } from '@/utils/formatters';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { useCourseMediaCounts } from '@/hooks/useCourseMediaCounts';
import { shortCoursePart } from '@/lib/courseMedia/memberShotPosts';
import { ALL_COURSES_ANCHOR } from './ByRegionSection';
import { fmtCount } from './format';
import { cardSummary, pickCardBackground, playedCardLocation, railShowsSeeAll, roundsLately, toParText, type RailPlan, type SeenMap } from './playedRings';
import type { PlayedCourse } from './usePlayedRounds';
import { MemberFace } from './playedParts';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import './coursesTab118.css';
import type { CourseGroup } from './WhoPlayingSection';
import { isWideMedia, PLAYED_CARD_H, PLAYED_CARD_W, PLAYED_CARD_W_WIDE } from './railTileHeights';
import { sizedImageSrc } from '@/utils/imageSrc';

/** Retired by Brief 206 (the played rails now take the clbhouz Ten's card size).
 *  Nothing in the app reads these; they stay exported only until the frozen
 *  tests that import them are updated under that brief's approval. */
export const RAIL_CARD_W = 156;
export const RAIL_CARD_H = 216;
/** Brief 78: rail heads sit 26px apart; each rail scrolls 14px below its head. */
export const RAIL_HEAD_TOP = 26;
export const RAIL_ROW_TOP = 14;
/** Brief 222 §1: the rail gap, as Latest shots. */
export const RAIL_CARD_GAP = 8;
/** §4 step 4: the course's own image is drawn muted. */
export const STOCK_FILTER = 'saturate(.75) brightness(.85)';
/** Brief 206 §2.6: the clbhouz Ten's fade, restated here because PLAYED_SCRIM still serves the sheet's tiles. */
export const PLAYED_CARD_FADE = 'linear-gradient(0deg, rgba(4,6,4,.88) 0%, rgba(4,6,4,.45) 34%, rgba(4,6,4,0) 58%)';
/** Brief 206 §2.4: the ground a card shows while its media loads. */
export const PLAYED_CARD_GROUND = '#1C1C21';
/** Brief 206 §4.6: below this card width the figures row tightens so the golfer's name keeps 40px.
 *  Since Brief 222 every portrait card (220) is under it; the square (293) is not. */
export const NARROW_CARD_W = 240;

const LAYER: React.CSSProperties = { transform: 'translateZ(0)' };
const cardStyle: React.CSSProperties = { flex: 'none', borderRadius: 20, overflow: 'hidden', position: 'relative', padding: 0, border: 0, cursor: 'pointer', textAlign: 'left', color: '#FFFFFF', background: PLAYED_CARD_GROUND, scrollSnapAlign: 'start' };
/** Brief 222 §1: every card is 293 tall; portrait media 220 wide, landscape or square media 293 wide.
 *  The clbhouz Ten's card size no longer feeds these rails. */
type CardMediaBox = { width?: number | null; height?: number | null } | null;
export function playedCardBox(media: CardMediaBox): { width: number; height: number; wide: boolean };
/** Retired two-argument form (Brief 206 passed the Ten's measured size first). The size is ignored;
 *  it stays accepted only until the frozen tests that still call it are updated under approval. */
export function playedCardBox(retiredSize: { width: number; height: number }, media: CardMediaBox): { width: number; height: number; wide: boolean };
export function playedCardBox(...args: [CardMediaBox] | [{ width: number; height: number }, CardMediaBox]): { width: number; height: number; wide: boolean } {
  const media = args.length === 2 ? args[1] : args[0];
  const wide = !!media && isWideMedia(media.width, media.height);
  return { width: wide ? PLAYED_CARD_W_WIDE : PLAYED_CARD_W, height: PLAYED_CARD_H, wide };
}
/** Brief 79A: ONE latest golfer owns each card's row and preferred media. */
export function namedOnCard(group: CourseGroup): string[] {
  const lead = cardSummary(group).lead;
  if (lead === 'rounds') return roundsLately(group.rows, 1).map((r) => r.user_id);
  if (lead === 'review') return group.reviews[0]?.user_id ? [group.reviews[0].user_id] : [];
  return group.faces.slice(0, 1).map((f) => f.userId);
}

/** Stage 5: only the displayed activity/owner refreshes this course's cached
 * media rows. Undisplayed activity, counts, pill changes and seen writes do
 * not invalidate selection; pickCardBackground remains the source-order owner. */
export function cardActivityIdentity(group: CourseGroup): string {
  const lead = cardSummary(group).lead;
  if (lead === 'rounds') {
    const r = roundsLately(group.rows, 1)[0];
    return JSON.stringify([lead, r?.whs_score_id, r?.user_id, r?.play_date]);
  }
  if (lead === 'review') {
    const r = group.reviews[0];
    return JSON.stringify([lead, r?.id, r?.user_id, r?.created_at]);
  }
  return JSON.stringify([lead, group.latestKey, group.faces[0]?.userId, group.latestDate]);
}

/* ── Brief 207: one paint per card ────────────────────────────────────── */
/** §2.4: the member picture's one fade. */
export const PLAYED_PICTURE_FADE = 'opacity 180ms ease-out';
/** §3: what a card painted. 'stock' = the course's own muted image. */
export type CardPicture = CardMediaItem | 'stock';
const PicturePins = createContext<Map<string, CardPicture> | null>(null);
/** §3.1: holds every card's chosen picture for one visit to the page. WhoPlayingSection
 *  mounts it, so a fresh visit picks again and nothing swaps while the member is there. */
export function CardPicturePins({ children }: { children: React.ReactNode }) {
  const pins = useRef<Map<string, CardPicture>>(new Map()).current;
  return <PicturePins.Provider value={pins}>{children}</PicturePins.Provider>;
}

/** §2.4: a member photo. Hidden until it loads, then one fade; already loaded = shown at once. */
function MemberPicture({ src, eager, priority, onFail }: { src: string; eager: boolean; priority: boolean; onFail: () => void }) {
  const ref = useRef<HTMLImageElement>(null);
  const [shown, setShown] = useState<'no' | 'faded' | 'instant'>('no');
  useLayoutEffect(() => { if (ref.current?.complete && ref.current.naturalWidth > 0) setShown('instant'); }, []);
  return <img ref={ref} src={src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchpriority: 'high' } : null)}
    data-picture-shown={shown === 'no' ? undefined : shown}
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: shown === 'no' ? 0 : 1, transition: shown === 'instant' ? 'none' : PLAYED_PICTURE_FADE }}
    onLoad={() => setShown((was) => (was === 'no' ? 'faded' : was))} onError={onFail} />;
}

/** §2.4: a member video fades in on its poster image's load; the player itself is untouched. */
function MemberVideo({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<'no' | 'faded' | 'instant'>('no');
  useLayoutEffect(() => {
    const host = ref.current;
    const poster = host?.querySelector('img');
    if (!host || !poster || poster.complete) { setShown('instant'); return; }
    // load and error do not bubble: listen on the way down.
    const show = () => setShown((was) => (was === 'no' ? 'faded' : was));
    host.addEventListener('load', show, true);
    host.addEventListener('error', show, true);
    return () => { host.removeEventListener('load', show, true); host.removeEventListener('error', show, true); };
  }, []);
  return <span ref={ref} data-picture-shown={shown === 'no' ? undefined : shown} style={{ position: 'absolute', inset: 0, opacity: shown === 'no' ? 0 : 1, transition: shown === 'instant' ? 'none' : PLAYED_PICTURE_FADE }}>{children}</span>;
}

/**
 * Brief 207: the card paints its picture ONCE. Rows pending = the ground and
 * the dark shimmer, never a thumbnail. Rows settled = the member pick alone,
 * or the course's own muted image when there is none or the read failed. The
 * choice is pinned for the visit (CardPicturePins), so a refetch, an activity
 * change or a newer item never swaps it; pill, golfer and figures stay live.
 */
export function PlayedCard({ group, course, onOpen, autoplayGroup, homeCountry, eager = false, priority = false }: { group: CourseGroup; course: PlayedCourse; onOpen: () => void; autoplayGroup: string; homeCountry?: string | null;
  /** Retired by Brief 222 and ignored: cards no longer take the Ten's measured size. Accepted only
   *  until the frozen tests that still pass it are updated under approval. */
  size?: { width: number; height: number };
  /** Brief 207 §4.2: the first two cards of a rail load their member image eagerly. */
  eager?: boolean;
  /** Brief 207 §4.2: the very first card only. */
  priority?: boolean }) {
  const { user } = useSupabaseSession();
  const { activeActor } = useActiveActor();
  const summary = cardSummary(group);
  const named = namedOnCard(group);
  const query = useCardMediaRows(course.id, user?.id ?? null, true, cardActivityIdentity(group));
  const shared = useContext(PicturePins);
  const own = useRef<Map<string, CardPicture>>(new Map());
  const pins = shared ?? own.current;
  // Pinned per course and viewer, so another identity never inherits a picture.
  const pinKey = JSON.stringify(cardMediaKey(course.id, user?.id ?? null, activeActor?.type, activeActor?.id));
  const [, repaint] = useState(0);
  let picture = pins.get(pinKey);
  if (picture === undefined && !query.isPending) {
    picture = (query.data ? pickCardBackground(query.data, new Set(named), windowStartIso()) : null) ?? 'stock';
    pins.set(pinKey, picture);
  }
  const media = picture && picture !== 'stock' ? picture : null;
  const toStock = () => { pins.set(pinKey, 'stock'); repaint((n) => n + 1); };
  const review = summary.lead === 'review' ? group.reviews[0] : null;
  const reviewer = review ? group.faces.find((f) => f.userId === review.user_id) ?? null : null;
  const round = summary.lead === 'rounds' ? roundsLately(group.rows, 1)[0] : null;
  const golfer = round ? { userId: round.user_id, photo: round.profile_photo_url, name: round.display_name }
    : review ? reviewer ?? { userId: review.user_id ?? '', photo: null, name: null } : group.faces[0];
  const box = playedCardBox(media);
  const par = round?.gross_score != null ? toParText(round.gross_score, round.course_par) : null;
  const figures = round ? (round.gross_score != null ? (
    <span data-card-figures="" data-card-round="" className="played206-figures">
      <Figure label="Gross">{round.gross_score}</Figure>
      {par ? <Figure label="To par" toPar>{par}</Figure> : null}
    </span>
  ) : null) : review ? (review.rating != null ? (
    <span data-card-figures="" data-card-rating="" className="played206-figures">
      <Figure label="Rated">{formatRatingValue(Number(review.rating))}<i>/10</i></Figure>
    </span>
  ) : null) : <MediaFigures courseId={course.id} />;
  return (
    <button type="button" data-rail-card="played" data-rail-course={course.id} data-card-lead={summary.lead} data-card-shape={box.wide ? 'square' : 'portrait'} data-card-narrow={box.width < NARROW_CARD_W ? '' : undefined} data-card-picture={picture === undefined ? 'pending' : media ? 'member' : 'stock'} onClick={onOpen} style={{ ...cardStyle, width: box.width, height: box.height }}>
        {picture === undefined ? (
          <span data-card-pending="" aria-hidden className="clb-shimmer-dark" style={{ position: 'absolute', inset: 0, backgroundColor: PLAYED_CARD_GROUND }} />
        ) : media ? (
          media.media_type === 'video'
            ? <span data-rail-media="video" style={{ position: 'absolute', inset: 0 }}><MemberVideo><HoleInlineVideo media={media} alt="" fit="cover" autoplayGroup={autoplayGroup} maxPlaying={2} active /></MemberVideo></span>
            : <span data-rail-media="image" style={{ position: 'absolute', inset: 0 }}><MemberPicture src={sizedImageSrc(media.media_url, box.width)} eager={eager} priority={priority} onFail={toStock} /></span>
        ) : (
          <CourseImageFallback flatWhenEmpty courseId={course.id} courseName={course.name} imageUrl={course.imageUrl} cssWidth={box.width} style={{ position: 'absolute', inset: 0, filter: STOCK_FILTER }} />
        )}
        <span data-card-fade="" style={{ ...LAYER, position: 'absolute', inset: 0, background: PLAYED_CARD_FADE }} />
        <span data-rail-count="" className="played206-pill" style={{ ...LAYER }}>{summary.chip}</span>
        <span className="played206-bottom" style={{ ...LAYER }}>
          <b data-card-name="" className="played206-name">{shortCoursePart(course.name)?.trim() || course.name.trim() || 'Course'}</b>
          <span data-card-location="" className="played206-place">{playedCardLocation(course, homeCountry)}</span>
          {golfer || figures ? <span data-card-row="" className="played206-row">
            {golfer ? <span data-card-golfer="" className="played206-who">
              <MemberFace face={golfer} size={22} />
              <span className="played206-member"><InlineProMemberName userId={golfer.userId}>{golfer.name ?? ''}</InlineProMemberName></span>
            </span> : <span className="played206-who" />}
            {figures}
          </span> : null}
        </span>
    </button>
  );
}

/** Brief 206 §2.8e: one centred figure, its value over its label. */
function Figure({ label, toPar, children }: { label: string; toPar?: boolean; children: React.ReactNode }) {
  return <span data-card-figure={label} className="played206-figure"><b data-to-par={toPar ? '' : undefined}>{children}</b><small>{label}</small></span>;
}

/** Retired by Brief 206 (the "2 videos & 5 photos" line left the card). Nothing in the app
 *  calls it; it stays exported only while a frozen test still imports it. */
export function mediaLine(videos: number, photos: number): string | null {
  const v = videos > 0 ? `${fmtCount(videos)} ${videos === 1 ? 'video' : 'videos'}` : null;
  const p = photos > 0 ? `${fmtCount(photos)} ${photos === 1 ? 'photo' : 'photos'}` : null;
  return v && p ? `${v} & ${p}` : v ?? p;
}

/** Brief 206 §2.8e, posts only: [count, label] per kind; a count of 0 drops out, 1 reads singular. */
export function mediaFigures(videos: number, photos: number): Array<{ value: string; label: string }> {
  const out: Array<{ value: string; label: string }> = [];
  if (videos > 0) out.push({ value: fmtCount(videos), label: videos === 1 ? 'Video' : 'Videos' });
  if (photos > 0) out.push({ value: fmtCount(photos), label: photos === 1 ? 'Photo' : 'Photos' });
  return out;
}

/** Posts only: the course's media counts (get_course_media_counts). */
function MediaFigures({ courseId }: { courseId: string }) {
  const counts = useCourseMediaCounts(courseId);
  const figures = mediaFigures(counts.data?.videos ?? 0, counts.data?.photos ?? 0);
  return figures.length ? (
    <span data-card-figures="" data-activity-stat="" className="played206-figures">
      {figures.map((f) => <Figure key={f.label} label={f.label}>{f.value}</Figure>)}
    </span>
  ) : null;
}

export function RegionRails({ rails, groups, courseMap, onOpen, homeCountry, hideFeaturedHeading = false, flush = false, priorityFirst = false }: {
  rails: RailPlan[]; groups: CourseGroup[]; courseMap: Map<string, PlayedCourse> | undefined; onOpen: (courseId: string) => void;
  homeCountry?: string | null;
  /** Brief 206: the first rail leads its own section, so it carries no rail-to-rail gap. */
  flush?: boolean;
  /** Brief 207 §4.2: this rail holds the page's very first card. */
  priorityFirst?: boolean;
  /** Brief 79A: the section's own head already labels its top rail. */
  hideFeaturedHeading?: boolean;
  /** Brief 126: tiles carry no NEW tag; the seen map still orders rails upstream. */
  seen?: SeenMap | null;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  if (!rails.length || !courseMap) return null;
  const byGroup = new Map(groups.map((g) => [g.courseId, g]));
  const seeAll = (rail: RailPlan) => {
    const params = new URLSearchParams(searchParams);
    if (rail.kind === 'county' && rail.region) {
      // As ByRegionSection: country when known, then the region.
      if (rail.nations[0]) params.set('country', rail.nations[0]); else params.delete('country');
      params.set('region', rail.region);
    } else {
      params.set('country', rail.nations[0]);
      params.delete('region');
    }
    params.set('lens', 'played');
    setSearchParams(params, { replace: true });
    requestAnimationFrame(() => document.getElementById(ALL_COURSES_ANCHOR)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  return (
    <div data-region-rails="">
      {rails.map((rail, index) => (
        <div key={rail.key} data-region-rail={rail.kind} style={{ paddingTop: (hideFeaturedHeading && rail.kind === 'featured') || (flush && index === 0) ? 0 : RAIL_HEAD_TOP }}>
          {hideFeaturedHeading && rail.kind === 'featured' ? null : <Head86 kicker={rail.kicker} title={rail.title} meta={railShowsSeeAll(rail) ? (
            <button type="button" className="ct118-head-button" data-rail-see-all="" onClick={() => seeAll(rail)}>See all {'\u203A'}</button>
          ) : null} />}
          <div data-played-rail="" className="scrollbar-hide" style={{ display: 'flex', gap: RAIL_CARD_GAP, overflowX: 'auto', scrollbarWidth: 'none', scrollSnapType: 'x mandatory', scrollPaddingLeft: 16, marginTop: RAIL_ROW_TOP, padding: '0 16px', willChange: 'transform' }}>
            {rail.courseIds.map((id, at) => {
              const g = byGroup.get(id); const c = courseMap.get(id);
              return g && c ? <PlayedCard key={id} group={g} course={c} homeCountry={homeCountry} eager={at < 2} priority={priorityFirst && index === 0 && at === 0} onOpen={() => onOpen(id)} autoplayGroup={`courses-region-${rail.key}`} /> : null;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
