/** Brief 63: pure rules for the Leaderboards tab's live presentation only.
 * Cut authority (resolveCutDisplay via hybridCutFooter), movement
 * (movementFromRounds) and position grammar (numberLanguage) stay in their
 * canonical owners; FullBoardSheet never reads this module. The tab-only
 * completed-cut override feeds those helpers without changing other callers. */
import type { BoardEntry } from './BoardTable';
import { resolveCutDisplay, type CutInput } from '../_shared/cutDisplay';
import { isActiveEntry, missedCut } from '../components/overview-v3/liveStateRules';
import { numberWord, positionWord, type NumberTranslator } from '../_shared/numberLanguage';
import { surnameOf } from '../_shared/playerName';

/** Previous round plus current round; R1 alone in round one; previous dropped at ≤340px. */
export function liveTabRoundColumns(currentRound: number | null | undefined, narrow: boolean): number[] {
  const r = Math.max(1, Math.min(4, currentRound ?? 1));
  if (r <= 1 || narrow) return [r];
  return [r - 1, r];
}

export type MovementTone = 'up' | 'down' | 'none';
/** Places since the previous round. Before round 2 everyone reads "–". */
export function liveTabMovement(delta: number | null | undefined, currentRound: number | null | undefined): { text: string; tone: MovementTone } {
  if ((currentRound ?? 1) <= 1 || delta == null || delta === 0) return { text: '\u2013', tone: 'none' };
  return delta > 0 ? { text: `\u25B2${delta}`, tone: 'up' } : { text: `\u25BC${Math.abs(delta)}`, tone: 'down' };
}

/** Ruling 4: only the tab's between-rounds view treats the completed cut
 * round as final, even before the provider advances current_round. */
export function liveTabCutInput(cut: CutInput, afterRound: number | null): CutInput {
  if (afterRound == null || cut.cutRound == null || afterRound < cut.cutRound) return cut;
  return { ...cut, currentRound: afterRound + 1, cutline: cut.cutline ?? cut.projectedCutline, projectedCutline: null };
}

/** At the just-completed cut round only, score identifies the cut boundary
 * before provider MC flags arrive. These copies feed tab cut/ring calculations,
 * never stored rows or other boards; later rounds retain server status authority. */
export function liveTabCutEntries(entries: BoardEntry[], cut: CutInput, afterRound: number | null): BoardEntry[] {
  const shown = resolveCutDisplay(cut);
  if (afterRound == null || afterRound !== cut.cutRound || shown.kind !== 'actual' || shown.cutline == null) return entries;
  const line = shown.cutline;
  return entries.map(e => isActiveEntry(e) && e.score != null && e.score > line ? { ...e, status: 'MC' } : e);
}

/** Index of the first row below the projected/actual cut in board order, or null. */
export function liveTabCutIndex(entries: BoardEntry[], cut: CutInput): number | null {
  const shown = resolveCutDisplay(cut);
  if (shown.kind === 'none' || shown.cutline == null) return null;
  const line = shown.cutline;
  const below = (e: BoardEntry) => shown.kind === 'actual' ? missedCut(e) || !isActiveEntry(e) : !isActiveEntry(e) || e.score == null || e.score > line;
  const index = entries.findIndex(below);
  return index < 0 ? null : index;
}

export function liveTabPositionWords(entry: BoardEntry, t: NumberTranslator): string {
  if (entry.position == null) return '';
  const word = positionWord(entry.position, t);
  return entry.position_tied ? t('numberLanguage.tied', { pos: word }) : word;
}

/** "{Surname} {position words}" for the best placed followed player inside the
 * cut, plus ", {Surname} on the wrong side of the cut" for the best placed
 * followed player below it. `below` says whether a row sits below the cut. */
export function liveTabYourPlayersTitle(t: NumberTranslator, mine: BoardEntry[], below: (e: BoardEntry) => boolean): string {
  const name = (e: BoardEntry) => surnameOf(e.player?.full_name ?? e.team?.display_name ?? '');
  const sorted = [...mine].sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity));
  const inside = sorted.find(e => !below(e) && e.position != null);
  const outside = sorted.find(e => below(e));
  /* Rulings 63–63E item 3: everyone followed below the cut. */
  if (mine.length > 0 && mine.every(below)) return mine.length === 1 ? t('liveTab.yourPlayers.wrongSide', { name: name(mine[0]) }) : t('liveTab.yourPlayers.wrongSideMany', { n: mine.length });
  const parts = [
    inside ? t('liveTab.yourPlayers.position', { name: name(inside), pos: liveTabPositionWords(inside, t) }) : null,
    outside ? t('liveTab.yourPlayers.wrongSide', { name: name(outside) }) : null,
  ].filter((p): p is string => !!p);
  return parts.join(', ');
}

/** Footnote clauses; a clause whose mark appears nowhere on the board is dropped. */
export function liveTabFootnoteKeys(marks: { finished: boolean; movement: boolean; following: boolean; pick: boolean }): string[] {
  return ['tap', ...(marks.finished ? ['finished'] : []), ...(marks.movement ? ['arrows'] : []), ...(marks.following ? ['following'] : []), ...(marks.pick ? ['pick'] : [])];
}

/** Brief 63A between rounds: "{Lead words} after {holes} holes" from the
 * shared number grammar (numberWord); a shared lead reads the tied phrase. */
export function liveTabBetweenSub(t: NumberTranslator, rows: BoardEntry[], afterRound: number): string | null {
  const lead = liveTabLeadWords(t, rows);
  return lead ? t('liveTab.between.leadAfter', { lead, holes: afterRound * 18 }) : null;
}
/** Brief 63C: "{Lead words} when play stopped" for the suspended leader card. */
export function liveTabSuspendedSub(t: NumberTranslator, rows: BoardEntry[]): string | null {
  const lead = liveTabLeadWords(t, rows);
  return lead ? t('liveTab.suspended.leadStopped', { lead }) : null;
}
function liveTabLeadWords(t: NumberTranslator, rows: BoardEntry[]): string | null {
  const scored = rows.filter(e => isActiveEntry(e) && e.score != null).sort((a, b) => (a.score as number) - (b.score as number));
  if (!scored.length) return null;
  const margin = scored.length > 1 ? (scored[1].score as number) - (scored[0].score as number) : null;
  const lead = margin === 0 ? t('liveTab.between.tied') : margin == null ? null : (() => { const w = numberWord(margin, t); return t('liveTab.between.clear', { words: w.charAt(0).toUpperCase() + w.slice(1) }); })();
  return lead;
}

/** Earliest next-round tee label (24h "HH:MM" from teeTimeLabels). */
export function liveTabFirstTee(teeTimes: Record<string, string> | undefined): string | null {
  const v = Object.values(teeTimes ?? {}).filter(Boolean).sort();
  return v[0] ?? null;
}

/** Ring cell between rounds: Made the cut after an actual cut, else Under par; both out of the whole field. */
export function liveTabBetweenRing(entries: BoardEntry[], cutMade: boolean): { key: 'madeCut' | 'underPar'; count: number; field: number } {
  return cutMade
    ? { key: 'madeCut', count: entries.filter(e => !missedCut(e)).length, field: entries.length }
    : { key: 'underPar', count: entries.filter(e => isActiveEntry(e) && e.score != null && e.score < 0).length, field: entries.length };
}

/** Brief 63D: search footnote — "{n} players match “{query}”…", singular at one. */
export function liveTabSearchFoot(t: NumberTranslator, n: number, query: string): string {
  return t(n === 1 ? 'liveTab.search.matchOne' : 'liveTab.search.matchOther', { n, query });
}

