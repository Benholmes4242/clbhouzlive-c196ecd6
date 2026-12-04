/**
 * Brief 105 §1 — Rounds head, year chips and the three period tiles (mock101).
 * Selection is owned by ProfileRoundsTab (local state, never persisted). No amber.
 */
import React from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { RT } from './roundsTokens';
import { scoring, type ProfileRound } from '../useProfileRounds';
import { chipYears, emptyYearNote, headSentence, inPeriod, nineHoleLine, periodTiles, yearsWithRounds, type Period, type Voice } from '../roundsTab101Rules';

interface Props { rounds: ProfileRound[]; period: Period; onPeriod: (p: Period) => void; current: number; voice: Voice }

const SeasonSection: React.FC<Props> = ({ rounds, period, onPeriod, current, voice }) => {
  const chips = chipYears(rounds, current);
  const rows = inPeriod(rounds, period);
  const emptyYear = period !== 'all' && rows.length === 0;
  const last = yearsWithRounds(rounds).find((y) => period !== 'all' && y < period);
  const tiles = periodTiles(rows, period);
  const noScored = !rows.some(scoring);
  const nine = nineHoleLine(rounds, period, voice);
  return (
    <section data-pr101-season>
      <Head86 kicker="Rounds" title={headSentence(rounds, period, current, voice)} />
      {/* Addendum D revised V/V2: canvas line at body metrics in RT.MUTE; no trailing full stop, matching the head. */}
      {nine ? <p className="pr101-note pr101-nine" data-pr101-nine style={{ color: RT.MUTE }}>{nine.lead} <span className="pr101-fig9">{nine.n}</span> {nine.tail}</p> : null}
      {chips ? (
        <div className="pr101-chips" role="group" aria-label="Rounds period">
          {[...chips, 'all' as const].map((c) => (
            <button key={String(c)} type="button" className="pr101-chip" data-pr101-chip={String(c)} aria-pressed={period === c} onClick={() => onPeriod(c)}>{c === 'all' ? 'All' : c}</button>
          ))}
        </div>
      ) : null}
      {/* Addendum E AE: no scored full 18 in the period hides the tiles, never em-dashes. */}
      {emptyYear || noScored ? (
        emptyYear && last != null ? <p className="pr101-note" data-pr101-empty-year>{emptyYearNote(period as number, last, voice)}</p> : null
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
