/** Brief 235 — every yearly-title wording and choice rule, in one pure module
 *  so the profile block, the sheets, the win moment and the deep link cannot
 *  disagree. Minimums, places and gaps arrive with each read; none is written here.
 *  Ownership: title UI lives in this folder; its reads and types sit beside
 *  useHonours.ts, because the honours folder guards allow no orange and no new
 *  tappable file. */
import type { MemberTitles, TitleDetail, TitleRace, TitleStanding } from '@/features/honours/titleTypes';

export const titleName = (label: string): string => `Top reviewer · ${label}`;

/** 1st, 2nd, 3rd, 4th, 11th, 21st. */
export function ordinal(n: number): string {
  const v = Math.abs(Math.trunc(n));
  const tens = v % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : v % 10 === 1 ? 'st' : v % 10 === 2 ? 'nd' : v % 10 === 3 ? 'rd' : 'th';
  return `${v}${suffix}`;
}

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/** A figure that opens a sentence is a word up to ten, as the mock writes it. */
export const numberWord = (n: number): string => (Number.isInteger(n) && n >= 0 && n < WORDS.length ? WORDS[n] : String(n));

const courseWord = (n: number): string => (Number(n) === 1 ? 'course' : 'courses');
/** "6 Kent courses" for a county, "7 courses" for a list. */
export const namedCourses = (n: number, race: { kind: string; label: string }): string =>
  (race.kind === 'county' ? `${n} ${race.label} ${courseWord(n)}` : `${n} ${courseWord(n)}`);
export const plainCourses = (n: number): string => `${n} ${courseWord(n)}`;

/* -------------------------------------------------------------- the block */
export type TitleRowState = 'held' | 'leading' | 'racing' | 'entering';

export const isLeading = (race: TitleRace): boolean => !!race.qualified && Number(race.position) === 1;

/** Your own race row's second line. */
export function raceLine(race: TitleRace): string {
  const courses = Number(race.courses) || 0;
  if (isLeading(race)) {
    /* The lead comes from lead_by alone: gap is only sent below first place.
       0 = level on courses; empty = nobody else in the race. */
    const lead = race.lead_by == null ? null : Number(race.lead_by);
    const tail = lead == null || !Number.isFinite(lead) ? '' : lead > 0 ? ` · ${lead} ahead` : ' · level, ahead on helpful votes';
    return `Leading · ${namedCourses(courses, race)}${tail}`;
  }
  const place = race.position != null ? ordinal(Number(race.position)) : '—';
  if (!race.qualified) return `${place} · ${plainCourses(courses)} · needs ${race.minimum} to qualify`;
  const gap = Number(race.gap) || 0;
  return `${place} · ${plainCourses(courses)} · ${gap > 0 ? `${gap} behind the leader` : 'level with the leader'}`;
}

/** The locked medal's figure: the place number, or nothing before a place exists. */
export const placeText = (race: TitleRace): string | undefined => (race.position != null && !isLeading(race) ? String(race.position) : undefined);

/** Not in any race yet: the one race closest to its minimum. */
export function closestToEntering(races: TitleRace[]): TitleRace | null {
  const ratio = (r: TitleRace) => (Number(r.minimum) > 0 ? (Number(r.courses) || 0) / Number(r.minimum) : 0);
  return races.filter((r) => !r.qualified && (Number(r.courses) || 0) > 0)
    .map((race, at) => ({ race, at }))
    .sort((a, b) => ratio(b.race) - ratio(a.race) || a.at - b.at)[0]?.race ?? null;
}

export function enteringLine(race: TitleRace): string {
  const lead = `${Number(race.courses) || 0} of ${race.minimum} to enter`;
  const count = race.qualified_count == null ? null : Number(race.qualified_count);
  if (count == null) return race.anyone_qualified ? lead : `${lead} · nobody has qualified yet`;
  return count > 0 ? `${lead} · ${count} in the race` : `${lead} · nobody has qualified yet`;
}

export const enterNote = (t: Pick<MemberTitles, 'minimum_county' | 'minimum_top100'>): string =>
  `Review ${t.minimum_county} different courses in one county this year, or ${t.minimum_top100} on a Top 100 list, and you are in its race.`;

export interface TitlesPlan {
  kicker: string;
  right: string | null;
  held: MemberTitles['held'];
  /** "{year} · So far" above the races, once a title is held (own only). */
  soFar: string | null;
  races: Array<{ race: TitleRace; state: Exclude<TitleRowState, 'held'> }>;
  note: string | null;
}

/** What the Titles block shows, or null for no block at all. */
export function titlesPlan(t: MemberTitles | null | undefined, own: boolean): TitlesPlan | null {
  if (!t || t.visible === false) return null;
  const held = [...t.held].sort((a, b) => Number(b.year) - Number(a.year));
  const racing = !!t.racing;
  let races: TitlesPlan['races'] = [];
  let note: string | null = null;
  if (own) {
    if (!racing && held.length === 0) return null;
    if (racing) {
      if (t.races.some((r) => r.qualified)) {
        races = t.races.map((race) => ({ race, state: isLeading(race) ? 'leading' as const : 'racing' as const }));
      } else {
        const one = closestToEntering(t.races);
        if (one) races = [{ race: one, state: 'entering' }];
        note = enterNote(t);
      }
    }
  } else {
    /* A visitor sees a race only while this member leads it. */
    races = racing ? t.races.filter(isLeading).map((race) => ({ race, state: 'leading' as const })) : [];
    if (held.length === 0 && races.length === 0) return null;
  }
  const hasHeld = held.length > 0;
  return {
    kicker: hasHeld ? 'Titles' : `Titles · ${t.year}`,
    right: hasHeld ? `${held.length} held` : racing ? 'Awarded 31 Dec' : null,
    held,
    soFar: own && hasHeld && racing && (races.length > 0 || !!note) ? `${t.year} · So far` : null,
    races,
    note,
  };
}

/* -------------------------------------------------------------- the sheet */
export const sheetSub = (d: Pick<TitleDetail, 'year' | 'awarded'>): string =>
  (d.awarded ? `${d.year} · held since 1 Jan ${Number(d.year) + 1}` : `${d.year} · awarded 31 December`);

export type SheetMedal = { locked: boolean; text?: string };
export function sheetMedal(d: Pick<TitleDetail, 'awarded' | 'you'>): SheetMedal {
  if (d.awarded || !d.you) return { locked: false };
  if (!d.you.qualified) return { locked: true };
  const place = Number(d.you.position);
  return place > 1 ? { locked: true, text: ordinal(place) } : { locked: false };
}

const moreCourses = (n: number, label: string): string => `${numberWord(n)} more ${label} ${courseWord(n)}`;

/** The one sentence under the bar while the race is live and you are in it. */
export function liveSentence(d: Pick<TitleDetail, 'label' | 'qualified_count' | 'standings' | 'you'>): string | null {
  const you = d.you;
  if (!you) return null;
  if (!you.qualified) {
    const need = Number(you.to_qualify) || 0;
    if (need <= 0) return null;
    if (!(Number(d.qualified_count) > 0)) return `Nobody has qualified yet. ${moreCourses(need, d.label)} ${need === 1 ? 'puts' : 'put'} you in first place.`;
    return `${numberWord(need)} more and you are in the race.`;
  }
  if (Number(you.position) === 1) {
    const second = d.standings.find((row) => !row.is_you);
    if (!second) return 'You lead.';
    const lead = (Number(you.courses) || 0) - (Number(second.courses) || 0);
    return lead > 0 ? `You lead by ${lead}.` : 'Level on courses with second place; you lead on helpful votes.';
  }
  const gap = Number(you.gap) || 0;
  if (gap <= 0) return 'Level on courses with first place; the most helpful votes decides.';
  return `${moreCourses(gap, d.label)} and you draw level. On a tie, the most helpful votes wins.`;
}

export const heldSentence = (d: Pick<TitleDetail, 'label' | 'year' | 'leader_courses'>): string | null =>
  (d.leader_courses == null ? null : `${d.leader_courses} different ${d.label} courses reviewed in ${d.year}, more than any other member.`);

export const standingsEyebrow = (awarded: boolean): string => (awarded ? 'Final standings' : 'Standings');
export const ruleHead = (awarded: boolean): string => (awarded ? 'How it was won' : 'How it is won');
/** The mock's three rule boxes: held, live with someone qualified, live with nobody qualified. */
export function ruleText(d: Pick<TitleDetail, 'label' | 'year' | 'minimum' | 'awarded' | 'qualified_count'>): string {
  const lead = `The most different ${d.label} courses reviewed in ${d.year}, with written words`;
  if (d.awarded) return `${lead}. At least ${d.minimum} to qualify.`;
  if (Number(d.qualified_count) > 0) {
    return `${lead}, not stars alone. At least ${d.minimum} to qualify. A course counts once, however often you review it. Ties go to the most helpful votes on those reviews, then to whoever got there first.`;
  }
  return `${lead}. At least ${d.minimum} to qualify. Ties go to the most helpful votes, then to whoever got there first. If nobody reaches ${d.minimum} by 31 December, the title is not awarded that year.`;
}

export const standingName = (row: TitleStanding): string => (row.is_you ? 'You' : row.user_id ? row.name : 'A member');
export const standingInitial = (row: TitleStanding): string => (row.user_id || row.is_you ? (row.name ?? '').trim().charAt(0).toUpperCase() : '') || (row.is_you ? 'Y' : 'A');

export const courseSub = (course: { region: string | null; list_rank: number | null }): string =>
  (course.list_rank != null ? `#${course.list_rank} on the list` : course.region ?? '');
export const noCoursesLeft = (label: string): string => `You have reviewed every ${label} course this year.`;

/* ---------------------------------------------------------- the win moment */
export const wonBody = (e: { courses: number; label: string; year: number }): string =>
  `${e.courses} different ${e.label} courses reviewed in ${e.year}. More than any other member.`;
export const wonRare = (kind: string): string => (kind === 'top100' ? 'One title per list, per year' : 'One title per county, per year');
export const wonShare = (e: { label: string; year: number }): string => `${titleName(e.label)} ${e.year} on clbhouz`;

/* --------------------------------------------------------------- deep link */
export interface TitleTarget { kind: string; scope: string; year: number }
/** `?title={kind}:{scope_key}:{year}`. The scope may itself hold a colon. */
export function parseTitleParam(raw: string | null | undefined): TitleTarget | null {
  if (!raw) return null;
  const parts = raw.split(':');
  if (parts.length < 3) return null;
  const kind = parts[0];
  const year = Number(parts[parts.length - 1]);
  const scope = parts.slice(1, -1).join(':');
  if ((kind !== 'county' && kind !== 'top100') || !scope || !/^\d{4}$/.test(parts[parts.length - 1])) return null;
  return { kind, scope, year };
}
export const titleParam = (kind: string, scope: string, year: number | string): string => `${kind}:${scope}:${year}`;
export const titleProfileLink = (kind: string, scope: string, year: number | string, userId?: string | null): string =>
  `/profile${userId ? `/${userId}` : ''}?tab=overview&title=${encodeURIComponent(titleParam(kind, scope, year))}`;
