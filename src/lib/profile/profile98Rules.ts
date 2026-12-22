/** Brief 98 — pure personal-profile presentation rules. No reads or server decisions. */
import { numberWord } from '@/lib/text/numbers';
import { insertRankingTab } from '@/features/amateur-ranking/rankingTabRules';

export type ProfileTab = { id: string; label: string };
export type DeltaDirection = 'up' | 'down' | 'flat';
export type Pronoun = 'his' | 'her' | 'their';

export const formatProfileIndex = (value: number): string =>
  value < 0 ? `+${Math.abs(value).toFixed(1)}` : value.toFixed(1);

const clean = (value: string | null | undefined) => value?.trim() || null;
const amount = (value: number) => Math.abs(Math.round(value * 10) / 10).toFixed(1);
const pronounFor = (gender: string | null | undefined): Pronoun =>
  gender === 'male' ? 'his' : gender === 'female' ? 'her' : 'their';
const capitalPronoun = (pronoun: Pronoun) => pronoun[0].toUpperCase() + pronoun.slice(1);

/** Brief 170 §2: the hero never invites a home club; owner and visitor read the same line. */
export function heroKicker(input: {
  homeClubName?: string | null;
  location?: string | null;
  isSelf?: boolean;
  proKind?: string | null;
  proClub?: string | null;
  proTour?: string | null;
}): string | null {
  const club = clean(input.homeClubName);
  if (input.proKind === 'tour_pro') {
    const line = [clean(input.proTour), club].filter(Boolean).join(' · ');
    return line || null;
  }
  if (input.proKind === 'teaching_pro') {
    return ['Teaching pro', clean(input.proClub) || club].filter(Boolean).join(' · ');
  }
  return [club, clean(input.location)].filter(Boolean).join(' · ') || null;
}

export interface GlassLinesInput {
  isSelf: boolean;
  shortDelta?: number | null;
  shortDirection?: DeltaDirection;
  shortSpan?: string | null;
  longDelta?: number | null;
  longDirection?: DeltaDirection;
  lowestIndex?: number | null;
}

export interface GlassLines {
  line: string | null;
  lineAccent: string | null;
  lineRest: string;
  lineTone: DeltaDirection;
  subline: string | null;
}

export function glassLines(input: GlassLinesInput): GlassLines {
  const shortSpan = clean(input.shortSpan) || '90 days';
  const shortDelta = input.shortDelta ?? null;
  const shortDirection = input.shortDirection ?? 'flat';
  const longDelta = input.longDelta ?? null;
  const longDirection = input.longDirection ?? 'flat';
  const low = input.lowestIndex != null ? `low ${formatProfileIndex(input.lowestIndex)}` : null;

  if (input.isSelf) {
    let line: string | null = null;
    let lineAccent: string | null = null;
    if (shortDelta != null) {
      if (shortDirection === 'flat') line = `No change in ${shortSpan}`;
      else {
        lineAccent = `${shortDirection === 'up' ? '▲' : '▼'} ${amount(shortDelta)}`;
        line = `${lineAccent} in ${shortSpan}`;
      }
    }
    const long = longDelta == null || longDirection === 'flat'
      ? null
      : `${amount(longDelta)} ${longDirection === 'down' ? 'lower' : 'higher'} than a year ago`;
    return {
      line,
      lineAccent,
      lineRest: lineAccent ? `in ${shortSpan}` : line ?? '',
      lineTone: shortDirection,
      subline: [long, low].filter(Boolean).join(' · ') || null,
    };
  }

  let line: string | null = null;
  let lineAccent: string | null = null;
  if (longDelta != null) {
    if (longDirection === 'flat') line = 'No change over 12 months';
    else {
      lineAccent = `${longDirection === 'up' ? '▲' : '▼'} ${amount(longDelta)}`;
      line = `${lineAccent} over 12 months`;
    }
  }
  const short = shortDelta == null
    ? null
    : shortDirection === 'flat'
      ? `No change in ${shortSpan}`
      : `${shortDirection === 'up' ? 'Up' : 'Down'} ${amount(shortDelta)} in ${shortSpan}`;
  return {
    line,
    lineAccent,
    lineRest: lineAccent ? 'over 12 months' : line ?? '',
    lineTone: longDirection,
    subline: [short, low].filter(Boolean).join(' · ') || null,
  };
}

export interface HeroRoundInput {
  id?: string;
  play_date: string;
  gross_score: number | null;
  course_name?: string | null;
  fullEighteen: boolean;
}

export interface HeroTile {
  id: 'rounds' | 'average' | 'percentile' | 'versus' | 'low' | 'best' | 'posts' | 'played' | 'rated' | 'coached' | 'coachChange';
  value: string;
  label: string;
  caption?: string;
  captionViewerIndex?: string;
  amber?: boolean;
  tappable?: boolean;
  coachTone?: 'down' | 'up' | 'level';
}

const londonYear = (date: string) => {
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00Z` : date);
  return Number.isFinite(parsed.getTime())
    ? Number(new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'Europe/London' }).format(parsed))
    : null;
};

const monthYear = (date: string | null | undefined) => {
  if (!date) return undefined;
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00Z` : date);
  return Number.isFinite(parsed.getTime())
    ? new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'Europe/London' }).format(parsed)
    : undefined;
};

export interface HeroTilesInput {
  showIndex: boolean;
  isSelf: boolean;
  rounds?: HeroRoundInput[];
  roundsCount?: number | null;
  memberIndex?: number | null;
  viewerIndex?: number | null;
  lowestIndex?: number | null;
  lowestIndexDate?: string | null;
  currentYear: number;
  percentile?: { available: boolean; percentile_top?: number; cohort?: string | null; cohort_fallback?: boolean | null } | null;
  postsCount?: number | null;
  playedCount?: number | null;
  ratedCount?: number | null;
  postsSettled?: boolean;
  playedSettled?: boolean;
  ratedSettled?: boolean;
  coachingResults?: { hidden?: true; coached: number; avg_change?: number | null } | null;
}

export function heroTiles(input: HeroTilesInput): HeroTile[] {
  if (input.coachingResults && input.coachingResults.hidden !== true && input.coachingResults.coached >= 1) {
    const { coached, avg_change: change } = input.coachingResults;
    return [
      { id: 'coached', value: String(coached), label: 'GOLFERS', caption: 'Coached', tappable: true },
      { id: 'coachChange', value: change == null ? '—' : change < 0 ? `−${Math.abs(change).toFixed(1)}` : change > 0 ? `+${change.toFixed(1)}` : '0.0', label: 'AVG CHANGE', caption: 'Handicap', tappable: true, coachTone: change != null && change < 0 ? 'down' : change != null && change > 0 ? 'up' : 'level' },
      { id: 'posts', value: input.postsSettled && input.postsCount != null ? String(input.postsCount) : '—', label: 'POSTS' },
    ];
  }
  if (!input.showIndex) {
    const count = (value: number | null | undefined, settled: boolean | undefined) =>
      settled && value != null ? String(value) : '—';
    return [
      { id: 'posts', value: count(input.postsCount, input.postsSettled), label: 'POSTS' },
      { id: 'played', value: count(input.playedCount, input.playedSettled), label: 'PLAYED', caption: 'Courses' },
      { id: 'rated', value: count(input.ratedCount, input.ratedSettled), label: 'RATED', caption: 'Courses' },
    ];
  }

  const rounds = input.rounds ?? [];
  const thisYear = rounds.filter((round) => londonYear(round.play_date) === input.currentYear).length;
  const tiles: HeroTile[] = [{
    id: 'rounds',
    value: input.roundsCount != null ? String(input.roundsCount) : '—',
    label: 'ROUNDS',
    caption: thisYear > 0 ? `${thisYear} this year` : undefined,
    tappable: true,
  }];
  const full = rounds
    .filter((round) => round.fullEighteen && round.gross_score != null)
    .sort((a, b) => Date.parse(b.play_date) - Date.parse(a.play_date));
  const latest = full.slice(0, 20);
  const lowTile = (): HeroTile => ({
    id: 'low',
    value: input.lowestIndex != null ? formatProfileIndex(input.lowestIndex) : '—',
    label: 'LOW',
    caption: monthYear(input.lowestIndexDate),
  });
  const bestTile = (): HeroTile => {
    const best = full.reduce<(typeof full)[number] | null>((found, round) =>
      !found || Number(round.gross_score) < Number(found.gross_score) ? round : found, null);
    return {
      id: 'best',
      value: best?.gross_score != null ? String(best.gross_score) : '—',
      label: 'BEST',
      caption: clean(best?.course_name) ?? undefined,
    };
  };
  let lowUsed = false;
  if (latest.length >= 3) {
    const average = latest.reduce((sum, round) => sum + Number(round.gross_score), 0) / latest.length;
    tiles.push({ id: 'average', value: average.toFixed(1), label: 'AVERAGE', caption: `Last ${latest.length} rounds` });
  } else {
    tiles.push(lowTile());
    lowUsed = true;
  }

  if (input.isSelf && input.percentile?.available && input.percentile.percentile_top != null) {
    const cohort = input.percentile.cohort_fallback ? 'all' : input.percentile.cohort;
    tiles.push({
      id: 'percentile',
      value: `Top ${input.percentile.percentile_top}%`,
      label: cohort === 'men' ? 'OF MEN' : cohort === 'women' ? 'OF WOMEN' : 'OF GOLFERS',
      caption: 'On clbhouz',
      amber: true,
    });
  } else if (!input.isSelf && input.memberIndex != null && input.viewerIndex != null) {
    const gap = Math.round((input.memberIndex - input.viewerIndex) * 10) / 10;
    tiles.push({
      id: 'versus',
      value: gap < 0 ? `−${Math.abs(gap).toFixed(1)}` : gap > 0 ? `+${gap.toFixed(1)}` : '0.0',
      label: 'VS YOU',
      caption: 'Your index ',
      captionViewerIndex: formatProfileIndex(input.viewerIndex),
    });
  } else if (!lowUsed) {
    tiles.push(lowTile());
  } else {
    tiles.push(bestTile());
  }
  return tiles;
}

export function slimRows(input: {
  amateurRank?: number | null;
  amateurMovement?: { direction: 'up' | 'down' | 'same'; amount: number } | null;
  coach?: { name: string; place?: string | null } | null;
  pro?: { kind: string; club?: string | null } | null;
}): Array<{ id: 'ranking' | 'coach' | 'pro'; text: string; movement?: string; tone?: DeltaDirection }> {
  const rows: Array<{ id: 'ranking' | 'coach' | 'pro'; text: string; movement?: string; tone?: DeltaDirection }> = [];
  if (input.amateurRank != null) {
    const move = input.amateurMovement;
    rows.push({
      id: 'ranking',
      text: `#${input.amateurRank.toLocaleString('en-GB')} World amateur ranking`,
      movement: move
        ? move.direction === 'same' ? 'No change this week' : `${move.direction === 'up' ? '▲' : '▼'} ${move.amount} this week`
        : undefined,
      tone: move?.direction === 'same' ? 'flat' : move?.direction,
    });
  }
  if (input.coach?.name) rows.push({ id: 'coach', text: [`Coached by ${input.coach.name}`, clean(input.coach.place)].filter(Boolean).join(' · ') });
  if (input.pro?.kind) rows.push({ id: 'pro', text: [input.pro.kind, clean(input.pro.club)].filter(Boolean).join(' · ') });
  return rows;
}

export function formTitle(input: {
  isSelf: boolean;
  firstName: string;
  gender?: string | null;
  currentIndex?: number | null;
  lowestIndex?: number | null;
  historyMonths?: number | null;
  longDelta?: number | null;
  longDirection?: DeltaDirection;
  shortDelta?: number | null;
  shortDirection?: DeltaDirection;
  shortSpan?: string | null;
}): string | null {
  const months = input.historyMonths;
  if (input.isSelf && input.currentIndex != null && input.lowestIndex != null && months != null
    && Math.round(input.currentIndex * 10) === Math.round(input.lowestIndex * 10)) {
    return `Your lowest index in ${months} ${months === 1 ? 'month' : 'months'}`;
  }
  const pronoun = pronounFor(input.gender);
  if (!input.isSelf && input.longDelta != null && input.longDirection === 'down') {
    return `${input.firstName} has taken ${amount(input.longDelta)} off ${pronoun} index this year`;
  }
  if (input.shortDelta == null) return null;
  const direction = input.shortDirection ?? 'flat';
  const span = clean(input.shortSpan) || '90 days';
  if (input.isSelf) {
    return direction === 'flat'
      ? `Steady over the last ${span}`
      : `${direction === 'up' ? 'Up' : 'Down'} ${amount(input.shortDelta)} in the last ${span}`;
  }
  return direction === 'flat'
    ? `${input.firstName} is steady over the last ${span}`
    : `${input.firstName} is ${direction === 'up' ? 'up' : 'down'} ${amount(input.shortDelta)} in the last ${span}`;
}

export function topTenLede(input: {
  courses: Array<{ sub_country?: string | null; country?: string | null; golfers_score?: number | null }>;
  isSelf: boolean;
  pronoun?: Pronoun;
  viewerPlayedCount?: number | null;
  viewerPlayedSettled?: boolean;
}): string[] {
  const sentences: string[] = [];
  const nations = new Map<string, number>();
  for (const course of input.courses) {
    const nation = clean(course.sub_country) || clean(course.country);
    if (nation) nations.set(nation, (nations.get(nation) ?? 0) + 1);
  }
  const leading = [...nations.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  const whose = input.isSelf ? 'your' : input.pronoun ?? 'their';
  if (leading && leading[1] >= 3) sentences.push(`${numberWord(leading[1])} of ${whose} ten are in ${leading[0]}.`);
  const scores = input.courses.map((course) => course.golfers_score).filter((score): score is number => score != null && Number.isFinite(score));
  if (scores.length) sentences.push(`Golfers rate the ten ${(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)} on average.`);
  if (!input.isSelf && input.viewerPlayedSettled && input.viewerPlayedCount != null && input.viewerPlayedCount > 0) {
    sentences.push(`You have played ${numberWord(input.viewerPlayedCount, false)} of them.`);
  }
  return sentences;
}

export function homeTileCaptions(input: {
  multiCourse: boolean;
  roundsByCourse?: Array<{ label: string; count: number }>;
  bestCourseLabel?: string | null;
  bestDate?: string | null;
  vsAway?: number | null;
  showVsAway?: boolean;
}): { rounds?: string; best?: string; vsAway?: string } {
  return {
    rounds: input.multiCourse
      ? (input.roundsByCourse ?? []).filter((course) => course.count > 0).map((course) => `${course.count} ${course.label}`).join(' · ') || undefined
      : undefined,
    best: [input.multiCourse ? clean(input.bestCourseLabel) : null, clean(input.bestDate)].filter(Boolean).join(' · ') || undefined,
    vsAway: input.showVsAway && input.vsAway != null
      ? input.vsAway < 0 ? 'Better at home' : input.vsAway > 0 ? 'Worse at home' : 'Same at home'
      : undefined,
  };
}

export function profileTabs(input: {
  isVerifiedPro?: boolean;
  isTourPro?: boolean;
  isCreator?: boolean;
  showRounds?: boolean;
  showHandicap?: boolean;
  showRanking?: boolean;
  showTour?: boolean;
  showOverview?: boolean;
}): ProfileTab[] {
  let tabs: ProfileTab[] = [{ id: 'activity', label: 'Posts' }, { id: 'courses', label: 'Courses' }];
  if (input.showTour) tabs.splice(1, 0, { id: 'tour', label: 'Tour' });
  if (input.showRanking) tabs = insertRankingTab(tabs);
  if (input.showRounds) {
    const at = tabs.findIndex((tab) => tab.id === 'courses');
    tabs.splice(at >= 0 ? at + 1 : tabs.length, 0, { id: 'rounds', label: 'Rounds' });
  }
  if (input.showHandicap) tabs.push({ id: 'handicap', label: 'Handicap' });
  const proCreator = input.isCreator && (input.isVerifiedPro || input.isTourPro);
  if (input.showOverview !== false || proCreator) tabs.unshift({ id: 'overview', label: 'Overview' });
  if (input.isCreator) tabs.splice(proCreator ? 1 : 0, 0, { id: 'videos', label: 'Videos' });
  return tabs;
}

/** The tab a profile opens on with no ?tab= — the one source for the page AND the deep-link scroll hook. */
export function defaultProfileTab(input: { isCreator?: boolean; isTourPro?: boolean; isVerifiedPro?: boolean }): string {
  return input.isCreator && !input.isVerifiedPro && !input.isTourPro ? 'videos' : 'overview';
}

export function resolveProfileTab(input: {
  isVerifiedPro?: boolean;
  tab?: string | null;
  isCreator?: boolean;
  isTourPro?: boolean;
  hasTopTenComment?: boolean;
  allowedTabs?: string[];
}): string {
  const fallback = defaultProfileTab(input);
  if (input.hasTopTenComment && !input.isTourPro) return 'overview';
  const aliases: Record<string, string> = { stats: 'handicap', top100: 'courses' };
  const requested = aliases[input.tab ?? ''] ?? input.tab;
  if (!requested) return fallback;
  if (requested === 'videos' && !input.isCreator) return fallback;
  const valid = new Set(['overview', 'activity', 'tour', 'ranking', 'courses', 'rounds', 'handicap', 'videos']);
  const resolved = valid.has(requested) ? requested : fallback;
  return input.allowedTabs && !input.allowedTabs.includes(resolved) ? fallback : resolved;
}

export { pronounFor, capitalPronoun };

/** Member count grammar is shared by the Home club slim row. */
export const otherMembersLabel = (count: number): string => `${count} other ${count === 1 ? "member" : "members"} on clbhouz`;
