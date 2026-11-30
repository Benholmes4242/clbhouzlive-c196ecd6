/**
 * Brief 57 — tournament page, live: the page-owned hybrid sections that sit
 * between the overview's shared hybrid components. Selection, titles and copy
 * come from the existing tournament rules (tournamentRules / tournamentHeadRules);
 * only the rendering moves into the overview's card language. The shared
 * overview components are consumed through opt-in props, never forked.
 */
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { surnameOf } from '../../_shared/playerName';
import { fieldTitle, fieldStrength } from '../data/tournamentHeadRules';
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
import { fieldLead, cap, words, championNarrative, copy, chartLines, playedRounds, raceNarrative, selectTeeGroups, localTime, teeCaption, ordinal, day, score } from '../data/tournamentRules';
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
/** Brief 57B: phase 'upcoming' keeps TeeV3Section's upcoming selection/footer, never prints scores, and shows its Thursday/Friday switch (R1 and R2 drawn) as a segmented control under the heading. */
function zonedTime(iso: string, zone: string) { try { const d = new Date(iso); return Number.isNaN(+d) ? '' : new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: zone }).format(d); } catch { return localTime(iso); } }
export function HybridTeeSection({ groups, round, rounds, onAll, meta, picks, follows, field, defender, rows, phase = 'live', onRound, tab }: { groups: TeeGroup[]; round: number; rounds: number[]; onAll: () => void; meta: TournamentMeta; picks: Set<string>; follows: Set<string>; field: PickFieldPlayer[]; defender: string | null; rows: BoardEntry[]; phase?: 'live' | 'upcoming'; onRound?: (n: number) => void; /** Brief 63B: Leaderboards tab only. Replaces the head, shows three groups in the course zone and the "And n more" / city-time footer; absent keeps the tournament page unchanged. */ tab?: { head: ReactNode; zone: string | null; more: (n: number, threes: boolean) => string; zoneLabel: string } }) {
  const { t } = useTranslation('tourhub');
  if (!rounds.includes(round) || !groups.length) return null;
  const upcoming = phase === 'upcoming';
  const selected = selectTeeGroups(groups, phase, picks, follows, field, defender);
  const first = selected.all[0], last = selected.all[selected.all.length - 1];
  if (!first || !last) return null;
  /* Rulings 63–63E item 7: on the tab the last group out leads and the three list latest first; the tournament page is unchanged. */
  const lastOut = tab ? [...selected.all].sort((a, b) => Date.parse(b.teeTime) - Date.parse(a.teeTime))[0] : undefined;
  const shown = tab ? [...new Set([...(lastOut ? [lastOut] : []), ...selected.your, ...selected.feature])].slice(0, 3).sort((a, b) => Date.parse(b.teeTime) - Date.parse(a.teeTime)) : [...selected.your, ...selected.feature];
  const timeOf = (iso: string) => tab?.zone ? zonedTime(iso, tab.zone) : localTime(iso);
  const tagOf = (p: TeeGroup['players'][number]): TeeTag | null => p.id && picks.has(p.id) ? 'ourPick' : p.id && follows.has(p.id) ? 'following' : p.id === defender || p.name.toLowerCase() === defender?.toLowerCase() ? 'defending' : null;
  return <section data-tv-section="tees" data-hybrid-tees>
    {tab ? tab.head : <HybridHead eyebrow={upcoming ? copy('teeTimes') : copy('dayTees', { day: day(meta.start_date, round).toUpperCase() })} title={teeTimesTitle(t as never, groups)} action={copy('allTees')} onAction={onAll} />}
    {!tab && upcoming && onRound && rounds.includes(1) && rounds.includes(2) ? <div className="tv57b-switch" role="group" data-hybrid-tee-switch>{[1, 2].map(n => <Button key={n} variant={null} size={null} aria-pressed={round === n} onClick={() => onRound(n)}>{day(meta.start_date, n).slice(0, 3).toUpperCase()}</Button>)}</div> : null}
    <div className="ov48-card tv57-tee-card">
      {shown.map((g, i) => <div className="tv57-tee-group" key={`${g.teeTime}-${i}`} data-hybrid-tee-group>
        <div className="tv57-tee-time"><b>{timeOf(g.teeTime)}</b><small>{copy('tee', { n: ordinal(g.startingHole).toUpperCase() })}</small></div>
        <div className="tv57-tee-players">{g.players.filter(p => p.id && p.name).map(p => {
          const tag = tagOf(p), total = upcoming ? null : rows.find(r => r.player?.id === p.id)?.score;
          return <div className="tv57-tee-player" key={p.id} data-hybrid-tee-player={p.id}>
            <PlayerAvatar playerId={p.id ?? ''} playerName={p.name} photoUrl={p.photoUrl} headshotOverride={p.headshotOverride} tourCode={meta.tour_code ?? 'pga'} size={22} />
            <span className="tv57-tee-name">{p.name}</span>
            {tag ? <span className="tv57-tag" data-tee-tag={tag}>{copy(tag)}</span> : null}
            {total != null ? <b className={total < 0 ? 'tv57-tee-score tv-under' : 'tv57-tee-score'} data-tee-total>{score(total)}</b> : null}
          </div>;
        })}</div>
      </div>)}
      <div className="tv57-tee-footer" data-hybrid-tee-footer>{tab ? <>{selected.all.length > shown.length ? <button type="button" className="lb63b-more" data-lb63b-more onClick={onAll}>{tab.more(selected.all.length - shown.length, selected.all.some(g => g.players.length >= 3))}</button> : <span />}<span>{tab.zoneLabel}</span></> : upcoming ? <><span>{copy('firstLast', { first: localTime(first.teeTime), last: localTime(last.teeTime) })}</span><span>{copy('groups', { n: selected.all.length })}</span></> : <><span>{copy(selected.all.every(g => g.players.length === 2 && g.startingHole === 1) ? 'twoBalls' : 'threeBalls')}</span><span>{copy('leadersOut', { time: localTime(last.teeTime) })}</span></>}</div>
    </div>
    {tab ? null : <p className="tv57-key">{teeCaption(meta.course_timezone ?? null, first.teeTime)}</p>}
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

/** Brief 57B, upcoming: The field — FieldSection's data, title, lead and sheet;
 * the top six by world rank in one hybrid card with an "All <n> players" door. */
export function HybridFieldSection({ field, tour }: { field: PickFieldPlayer[]; tour: string }) {
  const { t } = useTranslation('tourhub');
  const [open, setOpen] = useState(false);
  if (!field.length) return null;
  const strength = fieldStrength(fieldLead(field));
  const sorted = [...field].filter(p => p.full_name).sort((a, b) => (a.world_rank ?? Infinity) - (b.world_rank ?? Infinity));
  return <section data-tv-section="field" data-hybrid-field>
    <HybridHead eyebrow={copy('field')} title={fieldTitle(t as never, field)} />
    {strength.length > 0 ? <p className="tv57-lead"><Parts parts={strength} /></p> : null}
    <div className="ov48-card tv57b-field-card" data-hybrid-field-card>
      {sorted.slice(0, 6).map(p => <div className="tv57b-field-player" key={p.player_id} data-hybrid-field-player={p.player_id}>
        <PlayerAvatar playerId={p.player_id} playerName={p.full_name} photoUrl={p.photo_url} headshotOverride={p.headshot_override} tourCode={tour} size={34} />
        <div><b>{surnameOf(p.full_name)}</b>{p.world_rank != null ? <small>{copy('worldNo', { n: p.world_rank })}</small> : null}</div>
      </div>)}
      <Button variant={null} size={null} className="tv57b-field-more" data-hybrid-field-more onClick={() => setOpen(true)}>{copy('allPlayers', { n: field.length })}</Button>
    </div>
    <BottomSheet open={open} onClose={() => setOpen(false)} ariaLabelledBy="tv-field-title"><div className="tournament-v3 tv-field-list"><span className="tv-field-eyebrow">{copy('field')}</span><h2 id="tv-field-title">{sorted.length === 1 ? copy('fieldSheetTitleOne') : copy('fieldSheetTitle', { count: sorted.length < 10 ? cap(words(sorted.length)) : sorted.length })}</h2>{sorted.map(p => <div className="tv-last-row" key={p.player_id}><PlayerAvatar playerId={p.player_id} playerName={p.full_name} photoUrl={p.photo_url} tourCode={tour} size={30} /><span>{p.full_name}</span>{p.world_rank != null ? <b>{copy('rank', { n: p.world_rank })}</b> : null}</div>)}</div></BottomSheet>
  </section>;
}
