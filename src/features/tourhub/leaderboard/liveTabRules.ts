/** Brief 63: pure rules for the Leaderboards tab's live presentation only.
 * Cut authority (resolveCutDisplay via hybridCutFooter), movement
 * (movementFromRounds) and position grammar (numberLanguage) stay in their
 * canonical owners; FullBoardSheet never reads this module. */
import type { BoardEntry } from './BoardTable';
import { resolveCutDisplay, type CutInput } from '../_shared/cutDisplay';
import { isActiveEntry, missedCut } from '../components/overview-v3/liveStateRules';
import { positionWord, type NumberTranslator } from '../_shared/numberLanguage';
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
