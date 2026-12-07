/** V2 list leads are display-only: server ordering and eligibility stay authoritative.
 * Played leads use all logged 18-hole rounds and played members; other lenses
 * retain scored-round samples and fallbacks. Positions are taken from the full loaded list before name filtering. */
import type { StatBrowseRow, StatLens } from './useStatBrowse';
import { fmtCount, fmtToPar } from './browse/format';
import { MIN_RATINGS } from './top100/theArgument';

/** Best rated shares the Top 100 golfers'-order sample floor. */
export const RATED_RANK_MIN = MIN_RATINGS;

export function courseListLead(lens: StatLens, row: StatBrowseRow, fallbackToRounds?: true): { value: string; label: string; tone: string };
export function courseListLead(lens: StatLens, row: StatBrowseRow, fallbackToRounds: false): { value: string; label: string; tone: string } | null;
export function courseListLead(lens: StatLens, row: StatBrowseRow, fallbackToRounds = true) {
  const rounds = { value: fmtCount(row.rounds), label: row.rounds === 1 ? 'round' : 'rounds', tone: 'ink' };
  const missing = fallbackToRounds ? rounds : null;
  switch (lens) {
    case 'played':
      return row.all_rounds > 0
        ? { value: fmtCount(row.all_rounds), label: row.all_rounds === 1 ? 'round' : 'rounds', tone: 'ink' }
        : { value: fmtCount(row.played_members), label: row.played_members === 1 ? 'member played' : 'members played', tone: 'ink' };
    case 'rated':
      return row.community_rating == null ? missing : { value: row.community_rating.toFixed(1), label: `${fmtCount(row.review_count)} ${row.review_count === 1 ? 'rating' : 'ratings'}`, tone: 'ink' };
    case 'toughest':
    case 'scoreable': {
      const par = fmtToPar(row.avg_to_par);
      return par == null ? missing : { value: par === 'level' ? 'Level' : par, label: 'on average', tone: par.startsWith('−') ? 'under' : 'ink' };
    }
    case 'lowest':
      return row.course_record == null ? missing : { value: String(row.course_record), label: 'lowest gross', tone: 'record' };
    case 'longest':
      return row.total_yards == null ? missing : { value: fmtCount(row.total_yards), label: 'yards', tone: 'ink' };
    case 'chase':
      return row.open_crowns == null ? missing : { value: fmtCount(row.open_crowns), label: 'open crowns', tone: 'ink' };
    default: return rounds;
  }
}

export const courseListPositions = (rows: readonly StatBrowseRow[]) =>
  new Map(rows.map((row, index) => [row.course_id, index + 1]));
export const courseListColumnLabel = (lens: StatLens) => ({ played:'ROUNDS', rated:'RATING', toughest:'AVG', scoreable:'AVG', lowest:'RECORD', longest:'YARDS', chase:'CROWNS' }[lens]);
