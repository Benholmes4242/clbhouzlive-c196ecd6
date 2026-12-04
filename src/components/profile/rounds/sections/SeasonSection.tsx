/**
 * Brief 105 §1 — Rounds head, year chips and the three period tiles (mock101).
 * Selection is owned by ProfileRoundsTab (local state, never persisted). No amber.
 */
import React from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import type { ProfileRound } from '../useProfileRounds';
import { chipYears, emptyYearNote, headSentence, inPeriod, periodTiles, yearsWithRounds, type Period, type Voice } from '../roundsTab101Rules';

interface Props {
  rounds: ProfileRound[]; period?: Period; onPeriod?: (p: Period) => void; current?: number; voice?: Voice;
  /** Pre-Brief-105 call shape (year/userId/isOwnProfile), still accepted so older callers type-check. */
  year?: number; userId?: string; isOwnProfile?: boolean;
}

const SeasonSection: React.FC<Props> = ({ rounds, year, isOwnProfile = false, ...p }) => {
  const current = p.current ?? year ?? new Date().getFullYear();
  const period: Period = p.period ?? year ?? current;
  const onPeriod = p.onPeriod ?? (() => {});
  const voice: Voice = p.voice ?? { own: isOwnProfile, name: null };
  const chips = chipYears(rounds, current);
  const rows = inPeriod(rounds, period);
  const emptyYear = period !== 'all' && rows.length === 0;
  const last = yearsWithRounds(rounds).find((y) => period !== 'all' && y < period);
  const tiles = periodTiles(rows, period);
  return (
    <section data-pr101-season>
      <Head86 kicker="Rounds" title={headSentence(rounds, period, current, voice)} />
      {chips ? (
        <div className="pr101-chips" role="group" aria-label="Rounds period">
          {[...chips, 'all' as const].map((c) => (
            <button key={String(c)} type="button" className="pr101-chip" data-pr101-chip={String(c)} aria-pressed={period === c} onClick={() => onPeriod(c)}>{c === 'all' ? 'All' : c}</button>
          ))}
        </div>
      ) : null}
      {emptyYear ? (
        last != null ? <p className="pr101-note" data-pr101-empty-year>{emptyYearNote(period as number, last, voice)}</p> : null
      ) : (
        <div className="pr101-tiles" data-pr101-tiles>
          {([['average', 'Average'], ['best', 'Best'], ['vs', 'Vs handicap']] as const).map(([k, label]) => (
            <div key={k} className="pr101-tile" data-pr101-tile={k}>
              <b>{tiles[k].value}</b>
              <span>{label}</span>
              {tiles[k].caption ? <small>{tiles[k].caption}</small> : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default SeasonSection;
