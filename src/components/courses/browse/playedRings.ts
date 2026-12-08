import { RANK_LIST_BY_SLUG } from '@/features/courses/_shared/courseRankLabels';
import { HOLE_DIFFICULTY_MIN_ROUNDS } from '@/lib/courses/holeDifficulty';
/**
 * WHAT'S BEEN PLAYED — pure rules (BRIEF_WHATS_BEEN_PLAYED_V2, on top of
 * BRIEF_WHATS_BEEN_PLAYED). Activity = rounds + published posts + reviews in
 * the 30-day window. Tabs run from the home county outwards (county, nation,
 * then fixed world tabs); tabs overlap by design. Rails hold every active
 * course outside the FIRST tab, so a course may sit in a tab and a rail.
 * New/seen is per device: localStorage holds, per course, the SET of
 * activity keys seen ("round:<id>", "post:<id>", "review:<id>"), replaced by the
 * course's full current window set whenever its tile shows. A ring is new when
 * any current key is missing from that set; dates and order never decide it
 * (FIX_RING_NEW_ANY_UNSEEN). Old single-string values read as a one-key set; a
 * storage failure reads every course as new.
 *
 * Geography: golf_courses.country is a REGION GROUPING ("Britain & Ireland",
 * "Continental Europe", "Rest of World"), not a country (see
 * lib/whs/countryVocabulary.ts); nations key on sub_country.
 */
export const ACTIVITY_WINDOW_DAYS = 30;
export const UKI_GROUPING = 'Britain & Ireland';
/** Ireland and Northern Ireland share one rail (countryVocabulary's Ireland set). */
export const IRELAND_NATIONS = ['Ireland', 'Northern Ireland'] as const;
export const RAIL_MAX = 10;
export const TILE_PHOTO_CAP = 12;

export interface PlacedCourse {
  id: string;
  region: string | null;
  subCountry: string | null;
  country: string | null;
  continent: string | null;
  lat: number | null;
  lng: number | null;
}
export interface HomePlace { lat: number | null; lng: number | null; region: string | null; subCountry: string | null; country: string | null; continent: string | null }
export interface AreaTab { id: string; label: string; courseIds: string[] }

/** USA tab nations. countryVocabulary holds no US spellings; these are the brief's. */
export const USA_NATIONS = ['United States', 'United States of America', 'USA'] as const;
/** Middle East tab nations. countryVocabulary holds none of these; the brief's spellings. */
export const MIDDLE_EAST_NATIONS = ['United Arab Emirates', 'Qatar', 'Bahrain', 'Oman', 'Saudi Arabia', 'Kuwait', 'Jordan', 'Israel', 'Lebanon', 'Iran'] as const;
const inList = (list: readonly string[], v: string | null) => !!v && list.some((x) => x.toLowerCase() === v.trim().toLowerCase());
const isGbi = (c: Pick<PlacedCourse, 'country'>) => c.country === UKI_GROUPING;
const isEurope = (c: Pick<PlacedCourse, 'country' | 'continent'>) => !isGbi(c) && ((c.continent ?? '').toLowerCase() === 'europe' || c.country === 'Continental Europe');
/**
 * Brief 80A (Ben's ruling): golf_courses.country is a grouping; for the USA
 * grouping sub_country holds the STATE and region is null. nationOf is the one
 * shared nation reader for the pills, the rails' home nation and the location line.
 */
export const isUsaGrouping = (country: string | null | undefined) => (country ?? '').trim().toLowerCase() === 'usa';
export function nationOf(c: Pick<PlacedCourse, 'country' | 'subCountry'> | null | undefined): string | null {
  if (!c) return null;
  return isUsaGrouping(c.country) ? 'USA' : c.subCountry?.trim() || null;
}
const isUsa = (c: Pick<PlacedCourse, 'country'>) => isUsaGrouping(c.country);
const isMiddleEast = (c: Pick<PlacedCourse, 'subCountry'>) => inList(MIDDLE_EAST_NATIONS, c.subCountry);
/** The fixed world tabs, in order. Rest of world = none of the others. */
export const WORLD_TABS: ReadonlyArray<{ id: string; label: string; pick: (c: PlacedCourse) => boolean; nations?: readonly string[] }> = [
  { id: 'gbi', label: 'GB&I', pick: isGbi },
  { id: 'europe', label: 'Europe', pick: isEurope },
  { id: 'usa', label: 'USA', pick: isUsa, nations: USA_NATIONS },
  { id: 'middle-east', label: 'Middle East', pick: isMiddleEast },
  { id: 'world', label: 'Rest of world', pick: (c) => !isGbi(c) && !isEurope(c) && !isUsa(c) && !isMiddleEast(c) },
];

/**
 * §3: the home county (golf_courses.region), the home nation (sub_country),
 * then the world tabs. Each only with an active course (`courses` holds active
 * courses only); a tab whose label repeats an earlier one is skipped (USA also
 * when the home nation is a US spelling). No home → world tabs only.
 */
export function buildAreaTabs(courses: PlacedCourse[], home: HomePlace | null): AreaTab[] {
  const tabs: AreaTab[] = [];
  const push = (id: string, label: string | null, pick: (c: PlacedCourse) => boolean) => {
    if (!label) return;
    if (tabs.some((t) => t.label.toLowerCase() === label.toLowerCase())) return;
    const ids = courses.filter(pick).map((c) => c.id);
    if (ids.length === 0) return;
    tabs.push({ id, label, courseIds: ids });
  };
  if (home?.region) push('region', home.region, (c) => c.region === home.region);
  const homeNation = nationOf(home);
  if (homeNation) push('nation', homeNation, (c) => nationOf(c) === homeNation);
  for (const w of WORLD_TABS) {
    if (w.nations && inList(w.nations, homeNation)) continue;
    push(w.id, w.label, w.pick);
  }
  return tabs;
}

/** `activity` = rounds + posts + reviews in the window; `latestKey` = the newest activity's seen key. */
export interface RingGroup { courseId: string; activity: number; latestDate: string; latestKey: string; keys?: string[] }
/** Every activity key the course has in the window (falls back to latestKey). */
export const ringKeys = (g: RingGroup): string[] => g.keys ?? [g.latestKey];
/** Busiest by activity first; ties go to the most recent activity. */
export function orderRings<T extends RingGroup>(groups: T[]): T[] {
  return [...groups].sort((a, b) => b.activity - a.activity || b.latestDate.localeCompare(a.latestDate));
}

export type SeenMap = Record<string, string[]>;
export const seenKey = (userId: string | null | undefined) => `clbhouz:played-seen:${userId || 'guest'}`;
export function readSeen(userId: string | null | undefined): SeenMap | null {
  try {
    const raw = window.localStorage.getItem(seenKey(userId));
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    const out: SeenMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = [v];
      else if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === 'string');
    }
    return out;
  } catch {
    return null;
  }
}
export function writeSeen(userId: string | null | undefined, map: SeenMap): void {
  try { window.localStorage.setItem(seenKey(userId), JSON.stringify(map)); } catch { /* storage unavailable */ }
}
/** Rank-1 hole only once its row has HOLE_DIFFICULTY_MIN_ROUNDS rounds; else none. */
export function hardestHoleFromRanks(rows: Array<{ hole_no: number; difficulty_rank: number; rounds: number | null }>): number | null {
  const top = rows.find((r) => r.difficulty_rank === 1);
  return top && (top.rounds ?? 0) >= HOLE_DIFFICULTY_MIN_ROUNDS ? top.hole_no : null;
}
export function isNewRing(g: RingGroup, seen: SeenMap | null): boolean {
  if (!seen) return true;
  const have = new Set(seen[g.courseId] ?? []);
  return ringKeys(g).some((k) => !have.has(k));
}

/* ── §4 region rails (BRIEF_WHATS_BEEN_PLAYED_V3 §4) ──────────────────── */
export type RailKind = 'featured' | 'county' | 'home' | 'rest' | 'abroad';
export interface RailPlan { key: string; kind: RailKind; nations: string[]; region?: string | null; kicker: string; title: string; courseIds: string[]; playedTotal: number; activity: number; /** Uncapped ordered membership. */ allIds?: string[] }

const isIreland = (n: string | null) => !!n && (IRELAND_NATIONS as readonly string[]).includes(n);
/** Nation key inside the grouping: the nation, Ireland merged. */
export const nationKey = (n: string | null) => (isIreland(n) ? 'ireland' : n);

/** Rail headings. `nation` is the home nation (rest rail) or the rail's nation (home rail);
 *  `region` is the home county (Brief 78 county rail). */
export function railHeading(kind: RailKind, nation: string | null, grouping: string = UKI_GROUPING, region: string | null = null): { kicker: string; title: string } {
  if (kind === 'abroad') return { kicker: 'FURTHER AFIELD', title: 'Abroad' };
  if (kind === 'county') return { kicker: `IN ${(region ?? '').toUpperCase()}`, title: 'Your county' };
  const label = (nation ?? '').toUpperCase();
  if (kind === 'home') return { kicker: `ACROSS ${label}`, title: 'Around the country' };
  const title = grouping === UKI_GROUPING ? 'The rest of GB&I' : 'Played lately';
  // No home nation: nothing to be "beyond"; the rail covers the whole grouping.
  return { kicker: nation ? `BEYOND ${label}` : (grouping === UKI_GROUPING ? 'ACROSS GB&I' : `ACROSS ${grouping.toUpperCase()}`), title };
}

export interface BuildRailsOptions {
  /** Brief 78: lead with the home county rail (home.region); the nation rail excludes it. */
  county?: boolean;
  /** Brief 78: the load-time seen snapshot; unseen courses lead inside every rail. */
  seen?: SeenMap | null;
}

/**
 * Brief 78: the county rail (opt-in), the home nation rail, ONE rail for every
 * other nation in the home's grouping (no home → Britain & Ireland), then one
 * Abroad rail. Courses in `tabCourseIds` are skipped (legacy first-tab
 * exclusion; Brief 78 passes none). Each course lands in exactly one rail;
 * a grouping course with no nation joins the rest rail. Inside a rail:
 * busiest first (ties to most recent), unseen first when `seen` is given,
 * capped at RAIL_MAX. A rail shows only when it has a course.
 */
export function buildRails<T extends RingGroup>(courses: PlacedCourse[], groups: T[], tabCourseIds: ReadonlySet<string>, home: HomePlace | null, opts: BuildRailsOptions = {}): RailPlan[] {
  const grouping = home?.country ?? UKI_GROUPING;
  const homeKey = home ? nationKey(home.subCountry) : null;
  const county = opts.county && home?.region ? home.region : null;
  const byId = new Map(courses.map((c) => [c.id, c]));
  const buckets: Record<RailKind, { nations: Set<string>; groups: T[] }> = {
    featured: { nations: new Set(), groups: [] }, county: { nations: new Set(), groups: [] }, home: { nations: new Set(), groups: [] }, rest: { nations: new Set(), groups: [] }, abroad: { nations: new Set(), groups: [] },
  };
  for (const g of groups) {
    if (tabCourseIds.has(g.courseId)) continue;
    const c = byId.get(g.courseId);
    if (!c) continue;
    const key = nationKey(c.subCountry);
    const kind: RailKind = county && c.region === county ? 'county'
      : c.country !== grouping ? 'abroad' : homeKey && key === homeKey ? 'home' : 'rest';
    if (c.subCountry) buckets[kind].nations.add(c.subCountry);
    buckets[kind].groups.push(g);
  }
  const homeLabel = homeKey === 'ireland' ? 'Ireland' : home?.subCountry ?? null;
  const plans: RailPlan[] = [];
  for (const kind of ['county', 'home', 'rest', 'abroad'] as const) {
    const b = buckets[kind];
    if (b.groups.length === 0) continue;
    const nations = kind === 'home' && homeKey === 'ireland' ? [...IRELAND_NATIONS] : kind === 'home' ? [homeKey as string] : [...b.nations];
    const busiest = orderRings(b.groups);
    const ordered = opts.seen !== undefined ? unseenFirst(busiest, opts.seen) : busiest;
    plans.push({
      key: kind, kind, nations, region: kind === 'county' ? county : null, ...railHeading(kind, kind === 'abroad' ? null : homeLabel, grouping, county),
      courseIds: ordered.slice(0, RAIL_MAX).map((g) => g.courseId),
      allIds: ordered.map((g) => g.courseId),
      playedTotal: ordered.length,
      activity: b.groups.reduce((n, g) => n + g.activity, 0),
    });
  }
  return plans;
}

/** Brief 126 #5 / Brief 78: lower rails keep the order they had at first ready.
 *  Held courses that still qualify keep their place, newly qualifying courses
 *  append at the end in the rail's own order, dropped courses leave, cap RAIL_MAX.
 *  Card contents still come from live groups; only the order is held. */
export function holdRailOrder(fresh: RailPlan[], held: Map<string, string[]>): RailPlan[] {
  return fresh.map((plan) => {
    const live = plan.allIds ?? plan.courseIds;
    const prior = held.get(plan.key);
    if (!prior) { held.set(plan.key, [...live]); return plan; }
    const liveSet = new Set(live);
    const kept = prior.filter((id) => liveSet.has(id));
    const keptSet = new Set(kept);
    const order = [...kept, ...live.filter((id) => !keptSet.has(id))];
    held.set(plan.key, order);
    return { ...plan, courseIds: order.slice(0, RAIL_MAX), allIds: order };
  });
}

/** "See all ›": the county and home nation rails only, more active courses than a rail shows. */
export const railShowsSeeAll = (p: RailPlan) => (p.kind === 'home' || p.kind === 'county') && p.playedTotal > RAIL_MAX;

/* ── Brief 78 card rules ──────────────────────────────────────────────── */
const countWord = (n: number, one: string, many: string) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
export type CardLead = 'rounds' | 'review' | 'posts';
/** The card's count chip, lead block and footer (the things the card isn't showing). */
export function cardSummary(g: { rows: unknown[]; reviews: unknown[]; posts: number }, shownRounds = 2): { chip: string; lead: CardLead; footer: string | null } {
  const r = g.rows.length; const v = g.reviews.length; const p = g.posts;
  const chip = r > 0 ? countWord(r, 'round', 'rounds') : v > 0 ? countWord(v, 'review', 'reviews') : countWord(p, 'post', 'posts');
  const lead: CardLead = r > 0 ? 'rounds' : v > 0 ? 'review' : 'posts';
  const parts: string[] = [];
  if (lead === 'rounds' && r > shownRounds) parts.push(`+${countWord(r - shownRounds, 'round', 'rounds')}`);
  if (lead === 'rounds' && v > 0) parts.push(countWord(v, 'review', 'reviews'));
  if (lead !== 'posts' && p > 0) parts.push(countWord(p, 'post', 'posts'));
  return { chip, lead, footer: parts.length ? parts.join(' \u00B7 ') : null };
}

export interface CardMediaRow { media_type: string; post_user_id: string | null; post_actor_type?: string | null; post_created_at: string | null }
/**
 * Brief 78 §4 background: (1) newest photo or video by a golfer named on the
 * card, (2) else newest member video, (3) else newest member photo, all inside
 * the window; (4) null → the course's own image. Business-actor posts are not members.
 */
export function pickCardBackground<T extends CardMediaRow>(rows: readonly T[], namedIds: ReadonlySet<string>, sinceIso: string): T | null {
  const inWindow = rows
    .filter((r) => !!r.post_created_at && r.post_created_at >= sinceIso && r.post_actor_type !== 'business' && (r.media_type === 'video' || r.media_type === 'image'))
    .sort((a, b) => (b.post_created_at as string).localeCompare(a.post_created_at as string));
  return inWindow.find((r) => !!r.post_user_id && namedIds.has(r.post_user_id))
    ?? inWindow.find((r) => r.media_type === 'video')
    ?? inWindow.find((r) => r.media_type === 'image')
    ?? null;
}

/* ── §3 tile rules ─────────────────────────────────────────────────────── */
export interface ScoredRound { whs_score_id: string; user_id: string; play_date: string; gross_score: number | null }
const byGross = (a: ScoredRound, b: ScoredRound) => (a.gross_score as number) - (b.gross_score as number) || b.play_date.localeCompare(a.play_date);
/** Each golfer's best round (lowest gross, ties to the more recent), then the
 *  n lowest of those, ties to the more recent. Never one golfer twice. */
export function bestLately<T extends ScoredRound>(rows: T[], n = 2): T[] {
  const best = new Map<string, T>();
  for (const r of [...rows].filter((x) => x.gross_score != null).sort(byGross)) if (!best.has(r.user_id)) best.set(r.user_id, r);
  return [...best.values()].sort(byGross).slice(0, n);
}

/** To par with a true minus, "E" when level. */
export function toParText(gross: number, par: number | null | undefined): string | null {
  if (par == null || !Number.isFinite(par)) return null;
  const d = gross - par;
  return d === 0 ? 'E' : d > 0 ? `+${d}` : `\u2212${Math.abs(d)}`;
}

const DAY_MS = 86_400_000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Three-letter weekday within 6 days, otherwise "9 Nov". */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(now) - start(d)) / DAY_MS);
  return days >= 0 && days <= 6 ? WEEKDAYS[d.getDay()] : `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export interface TileHole { kind: 'hole'; holeNo: number; addedAt: string }
export interface TileCoursePhoto { kind: 'course'; createdAt: string }
/** Hole photos: the hardest hole first when it has one, then newest first.
 *  Then alternate hole, course, hole, course; the other carries on; cap 12. */
export function interleaveTilePhotos<H extends TileHole, C extends TileCoursePhoto>(holes: H[], photos: C[], hardestHole: number | null): Array<H | C> {
  const hs = [...holes].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  const hi = hardestHole == null ? -1 : hs.findIndex((h) => h.holeNo === hardestHole);
  if (hi > 0) hs.unshift(hs.splice(hi, 1)[0]);
  const cs = [...photos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const out: Array<H | C> = [];
  for (let i = 0; out.length < TILE_PHOTO_CAP && (i < hs.length || i < cs.length); i += 1) {
    if (i < hs.length) out.push(hs[i]);
    if (out.length < TILE_PHOTO_CAP && i < cs.length) out.push(cs[i]);
  }
  return out;
}

/* ── BRIEF_WHATS_BEEN_PLAYED_V6 ─────────────────────────────────────────── */
/** §1: a post counts only with at least one photo/video and when it is not a
 *  round post (no whs_score_id / attached_score_id, post_type not 'round'). */
export function countsAsActivity(p: { post_type?: string | null; whs_score_id?: string | null; attached_score_id?: string | null; source_review_id?: string | null; media_count?: number | null }): boolean {
  if (p.whs_score_id || p.attached_score_id) return false;
  // FIX_V6_REVIEW_POSTS: a review's auto-post (source_review_id, or post_type
  // 'review') is not activity; the review itself already counts once.
  if (p.source_review_id || (p.post_type ?? '').toLowerCase() === 'review') return false;
  if ((p.post_type ?? '').toLowerCase() === 'round') return false;
  return (p.media_count ?? 0) > 0;
}

/** §2: unseen rings first, then seen, each group keeping the given order. */
export function unseenFirst<T extends RingGroup>(groups: T[], seen: SeenMap | null): T[] {
  const fresh: T[] = []; const old: T[] = [];
  for (const g of groups) (isNewRing(g, seen) ? fresh : old).push(g);
  return [...fresh, ...old];
}

/** §3 Featured. */
export const FEATURED_CAP = 15;
export const FEATURED_TAB_ID = 'featured';
export interface FeaturedSignals {
  homeCourseIds: ReadonlySet<string>;
  playedIds: ReadonlySet<string>;
  top100Ids: ReadonlySet<string>;
  reviewedIds: ReadonlySet<string>;
  /** Courses where a connected member was active in the window. */
  connectedIds: ReadonlySet<string>;
  likedIds: ReadonlySet<string>;
  /** Brief 79A: course-level signals derived from the same member read. */
  followingIds?: ReadonlySet<string>;
  top100AffinityCount?: number;
  home?: HomePlace | null;
  coursePlaces?: ReadonlyMap<string, PlacedCourse>;
}
export const NO_SIGNALS: FeaturedSignals = { homeCourseIds: new Set(), playedIds: new Set(), top100Ids: new Set(), reviewedIds: new Set(), connectedIds: new Set(), likedIds: new Set() };
/** Brief 79A: missing/invalid coordinates never earn proximity points. */
export function distanceMiles(a: Pick<PlacedCourse, 'lat' | 'lng'> | null | undefined, b: Pick<PlacedCourse, 'lat' | 'lng'> | null | undefined): number | null {
  if (a?.lat == null || a.lng == null || b?.lat == null || b.lng == null) return null;
  if (![a.lat, a.lng, b.lat, b.lng].every(Number.isFinite) || Math.abs(a.lat) > 90 || Math.abs(b.lat) > 90 || Math.abs(a.lng) > 180 || Math.abs(b.lng) > 180) return null;
  const rad = (n: number) => n * Math.PI / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 3958.7613 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}
export function proximityScore(a: Pick<PlacedCourse, 'lat' | 'lng'> | null | undefined, b: Pick<PlacedCourse, 'lat' | 'lng'> | null | undefined): number {
  const miles = distanceMiles(a, b);
  return miles == null ? 0 : miles <= 15 ? 8 : miles <= 40 ? 5 : miles <= 100 ? 2 : 0;
}
/** Brief 79A location, Brief 80A US rule: a US course reads "{state}, USA"
 *  (state only when the viewer's home nation is USA); every other course
 *  reads region, then ", {nation}" when it differs from the home nation.
 *  `homeCountry` is the viewer's home NATION (nationOf(home)). */
export function playedCardLocation(course: PlacedCourse, homeCountry?: string | null): string {
  const normalize = (v: string | null | undefined) => inList(USA_NATIONS, v ?? null) ? 'USA' : v?.trim() ?? '';
  const home = normalize(homeCountry);
  if (isUsa(course)) {
    const state = course.subCountry?.trim() ?? '';
    if (!state) return 'USA';
    return home === 'USA' ? state : `${state}, USA`;
  }
  const region = course.region?.trim() ?? '';
  const country = normalize(course.subCountry) || normalize(course.country);
  if (!region) return country || 'Location unavailable';
  return country && country !== home ? `${region}, ${country}` : region;
}
export function featuredScore(g: RingGroup, s: FeaturedSignals, seen: SeenMap | null): number {
  const id = g.courseId;
  const affinity = Math.min(1, Math.max(0, s.top100AffinityCount ?? 0) / 5);
  return (s.homeCourseIds.has(id) ? 10 : 0) + (s.playedIds.has(id) ? 10 : 0) + (s.top100Ids.has(id) ? 4 + Math.round(8 * affinity) : 0) + (isNewRing(g, seen) ? 10 : 0)
    + (s.reviewedIds.has(id) ? 5 : 0) + Math.max(s.followingIds?.has(id) ? 8 : 0, s.connectedIds.has(id) ? 5 : 0) + (s.likedIds.has(id) ? 2 : 0)
    + proximityScore(s.home, s.coursePlaces?.get(id));
}
/** Top FEATURED_CAP by score; ties to activity, then the most recent. */
export function featuredCourses<T extends RingGroup>(groups: T[], s: FeaturedSignals, seen: SeenMap | null): T[] {
  return groups.map((g) => ({ g, n: featuredScore(g, s, seen) }))
    .sort((a, b) => b.n - a.n || b.g.activity - a.g.activity || b.g.latestDate.localeCompare(a.g.latestDate))
    .slice(0, FEATURED_CAP).map((x) => x.g);
}

/** §4 ROUNDS LATELY: the n most recent rounds (play_date desc, ties whs_score_id desc); one golfer may repeat. */
export function roundsLately<T extends { whs_score_id: string; play_date: string }>(rows: T[], n = 2): T[] {
  return [...rows].sort((a, b) => b.play_date.localeCompare(a.play_date) || b.whs_score_id.localeCompare(a.whs_score_id)).slice(0, n);
}
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** NAME THE GOLFERS: distinct golfers, the viewer first, then newest play_date
 *  (ties whs_score_id desc, as roundsLately); no rows → group faces order. Each
 *  name is display_name, then faces displayName, then username, else null. */
type NameFace = { displayName?: string | null; username?: string | null };
export function orderGolfers(
  rows: ReadonlyArray<{ user_id: string; whs_score_id: string; play_date: string; display_name?: string | null }>,
  groupFaces: ReadonlyArray<{ userId: string; name: string | null }>,
  faces: ReadonlyMap<string, NameFace>,
  viewerId: string | null | undefined,
): { names: Array<string | null>; viewer: boolean; total: number } {
  const pick = (id: string, own?: string | null) => (own || faces.get(id)?.displayName || faces.get(id)?.username || '').trim() || null;
  const seen = new Map<string, string | null>();
  if (rows.length > 0) {
    for (const r of roundsLately([...rows], rows.length)) if (!seen.has(r.user_id)) seen.set(r.user_id, pick(r.user_id, r.display_name));
  } else {
    for (const f of groupFaces) if (!seen.has(f.userId)) seen.set(f.userId, pick(f.userId, f.name));
  }
  const viewer = !!viewerId && seen.has(viewerId);
  const ids = [...seen.keys()];
  const ordered = viewer ? [viewerId as string, ...ids.filter((id) => id !== viewerId)] : ids;
  return { names: ordered.map((id) => seen.get(id) ?? null), viewer, total: ordered.length };
}
const firstWord = (n: string) => n.split(/\s+/)[0];
const joinNames = (parts: string[]) => parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
/** §4 faces line, naming the golfers: bold names (or "N others"), muted rest.
 *  `names` is ordered (viewer first when `viewer`; the viewer's slot reads "You"). */
export function golfersLine(names: ReadonlyArray<string | null>, viewer: boolean, total: number, hadRounds: boolean): { bold: string; rest: string } {
  const rest = hadRounds ? ' played here lately' : ' shared it lately';
  const slots = names.slice(0, total).map((n, i) => (viewer && i === 0 ? 'You' : n));
  const named = slots.filter((n): n is string => !!n);
  if (total === 1 && named.length === 1) return { bold: viewer ? 'You' : named[0], rest };
  const short = named.map((n) => (n === 'You' ? n : firstWord(n)));
  if (total <= 3 && named.length === total) return { bold: joinNames(short), rest };
  const shown = short.slice(0, 2);
  const others = total - shown.length;
  if (shown.length === 0) return { bold: `${total} ${total === 1 ? 'golfer' : 'golfers'}`, rest };
  return { bold: `${shown.join(', ')} and ${others} ${others === 1 ? 'other' : 'others'}`, rest };
}

/** V6 §3 amendment: a course on ANY active Top 100 list (slug in RANK_LIST_BY_SLUG)
 *  counts once; inactive lists are ignored. The Set dedupes multi-list courses. */
export type Top100MembershipRow = { course_id: string | null; top100_lists: { slug?: string | null; is_active?: boolean | null } | { slug?: string | null; is_active?: boolean | null }[] | null };
export function activeTop100CourseIds(rows: readonly Top100MembershipRow[] | null | undefined): Set<string> {
  const out = new Set<string>();
  for (const r of rows ?? []) {
    const lists = Array.isArray(r.top100_lists) ? r.top100_lists : r.top100_lists ? [r.top100_lists] : [];
    if (r.course_id && lists.some((l) => l.is_active === true && !!l.slug && l.slug in RANK_LIST_BY_SLUG)) out.add(r.course_id);
  }
  return out;
}
