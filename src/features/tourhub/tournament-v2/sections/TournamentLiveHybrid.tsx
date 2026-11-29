/**
 * Brief 57 — tournament page, live: the page-owned hybrid sections that sit
 * between the overview's shared hybrid components. Selection, titles and copy
 * come from the existing tournament rules (tournamentRules / tournamentHeadRules);
 * only the rendering moves into the overview's card language. The shared
 * overview components are consumed through opt-in props, never forked.
 */
import { useTranslation } from 'react-i18next';
import { HybridHead, HybridTiles } from '../../components/overview-v3/OverviewHybridSections';
import { teeTimesTitle, wonTitleFromFacts, holeTypeTitle } from '../../components/overview-v3/heroHeadRules';
import { wonChart, holeTypeCells, holeTypeHeading, type WeekFacts } from '../data/weekFactsRules';
import { WonChart } from './WonChart';
import { PlayerAvatar } from '../../components/PlayerAvatar';
import type { TournamentMeta } from '../../leaderboard/useTournamentMeta';
import type { BoardEntry } from '../../leaderboard/BoardTable';
import type { PickFieldPlayer } from '../../hooks/useTournamentPick';
import type { TeeGroup } from '../data/useTeeTimesAll';
import { unfoldingTitle, unfoldingNarrative, unfoldingFallbackOpening } from '../data/tournamentHeadRules';
import { championNarrative, copy, chartLines, playedRounds, raceNarrative, selectTeeGroups, localTime, teeCaption, ordinal, day, score } from '../data/tournamentRules';
import { Parts, RaceChart, RaceLeadTiles } from './TournamentV3Sections';

/** How it's unfolding: existing heading and narrative; chart and lead tiles in one card. */
export function HybridRaceSection({ meta, rows }: { meta: TournamentMeta; rows: BoardEntry[] }) {
  const { t } = useTranslation('tourhub');
  const lines = chartLines(rows, 'live', meta.winner_id), n = playedRounds(rows), narrative = raceNarrative(meta, 'live', rows);
  if (!lines.length || n < 1) return null;
  const lead = narrative.length > 0 ? unfoldingNarrative(narrative, 'live', false, unfoldingFallbackOpening(t, rows)) : [];
  return <section data-tv-section="race" data-hybrid-race>
    <HybridHead eyebrow={copy('unfolding')} title={unfoldingTitle(t, rows)} />
    {lead.length > 0 ? <p className="tv57-lead" data-hybrid-lead><Parts parts={lead} /></p> : null}
    <div className="ov48-card tv57-chart-card" data-hybrid-race-card>
      <div className="tv-chart-axis" data-tv-chart-axis>{copy('chartAxis')}</div>
      <RaceChart lines={lines} n={n} phase="live" />
      <RaceLeadTiles rows={rows} n={n} hybrid />
    </div>
  </section>;
}

type TeeTag = 'ourPick' | 'following' | 'defending';
/** <Day> tee times in one hybrid card. TeeV3Section's selection, tags and copy, unchanged. */
export function HybridTeeSection({ groups, round, rounds, onAll, meta, picks, follows, field, defender, rows }: { groups: TeeGroup[]; round: number; rounds: number[]; onAll: () => void; meta: TournamentMeta; picks: Set<string>; follows: Set<string>; field: PickFieldPlayer[]; defender: string | null; rows: BoardEntry[] }) {
  const { t } = useTranslation('tourhub');
  if (!rounds.includes(round) || !groups.length) return null;
  const selected = selectTeeGroups(groups, 'live', picks, follows, field, defender);
  const first = selected.all[0], last = selected.all[selected.all.length - 1];
  if (!first || !last) return null;
  const shown = [...selected.your, ...selected.feature];
  const tagOf = (p: TeeGroup['players'][number]): TeeTag | null => p.id && picks.has(p.id) ? 'ourPick' : p.id && follows.has(p.id) ? 'following' : p.id === defender || p.name.toLowerCase() === defender?.toLowerCase() ? 'defending' : null;
  return <section data-tv-section="tees" data-hybrid-tees>
    <HybridHead eyebrow={copy('dayTees', { day: day(meta.start_date, round).toUpperCase() })} title={teeTimesTitle(t as never, groups)} action={copy('allTees')} onAction={onAll} />
    <div className="ov48-card tv57-tee-card">
      {shown.map((g, i) => <div className="tv57-tee-group" key={`${g.teeTime}-${i}`} data-hybrid-tee-group>
        <div className="tv57-tee-time"><b>{localTime(g.teeTime)}</b><small>{copy('tee', { n: ordinal(g.startingHole).toUpperCase() })}</small></div>
        <div className="tv57-tee-players">{g.players.filter(p => p.id && p.name).map(p => {
          const tag = tagOf(p), total = rows.find(r => r.player?.id === p.id)?.score;
          return <div className="tv57-tee-player" key={p.id} data-hybrid-tee-player={p.id}>
            <PlayerAvatar playerId={p.id ?? ''} playerName={p.name} photoUrl={p.photoUrl} headshotOverride={p.headshotOverride} tourCode={meta.tour_code ?? 'pga'} size={22} />
            <span className="tv57-tee-name">{p.name}</span>
            {tag ? <span className="tv57-tag" data-tee-tag={tag}>{copy(tag)}</span> : null}
            {total != null ? <b className={total < 0 ? 'tv57-tee-score tv-under' : 'tv57-tee-score'} data-tee-total>{score(total)}</b> : null}
          </div>;
        })}</div>
      </div>)}
      <div className="tv57-tee-footer" data-hybrid-tee-footer><span>{copy(selected.all.every(g => g.players.length === 2 && g.startingHole === 1) ? 'twoBalls' : 'threeBalls')}</span><span>{copy('leadersOut', { time: localTime(last.teeTime) })}</span></div>
    </div>
    <p className="tv57-key">{teeCaption(meta.course_timezone ?? null, first.teeTime)}</p>
  </section>;
}

/** Brief 57A, final: How it was won — existing heading rule and championNarrative,
 * the unchanged WonChart and the after-round lead tiles (rounds 1..n−1) in one card. */
export function HybridWonSection({ meta, facts, rows, tourCode }: { meta: TournamentMeta; facts: WeekFacts; rows: BoardEntry[]; tourCode: string }) {
  const { t } = useTranslation('tourhub');
  if (!wonChart(facts, rows, 335)) return null;
  const lead = championNarrative(meta, rows), n = Math.max(0, (facts.rounds || playedRounds(rows)) - 1);
  return <section data-tv-section="won" data-hybrid-won>
    <HybridHead eyebrow={copy('wasWon')} title={wonTitleFromFacts(t as never, facts, { start: meta.start_date, end: meta.end_date })} />
    {lead.length > 0 ? <p className="tv57-lead" data-hybrid-lead><Parts parts={lead} /></p> : null}
    <div className="ov48-card tv57a-won-card" data-hybrid-won-card>
      <WonChart facts={facts} rows={rows} tourCode={tourCode} />
      {n > 0 ? <RaceLeadTiles rows={rows} n={n} hybrid /> : null}
    </div>
  </section>;
}

/** Brief 57A, final: <CHAMPION> ON EACH HOLE TYPE as three hybrid tiles. */
export function HybridHoleTypes({ facts }: { facts: WeekFacts }) {
  const { t } = useTranslation('tourhub');
  const cells = holeTypeCells(facts);
  if (!cells) return null;
  return <section data-tv-section="hole-types" data-hybrid-hole-types>
    <HybridHead eyebrow={holeTypeHeading(facts)} title={holeTypeTitle(t as never, facts.hole_types)} />
    <HybridTiles cells={cells.map(c => ({ key: c.key, label: c.label, value: c.value, under: c.under }))} />
  </section>;
}
