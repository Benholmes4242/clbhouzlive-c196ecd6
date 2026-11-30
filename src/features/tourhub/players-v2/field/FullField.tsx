/**
 * FullField — "All {N} players" (?view=all; Brief 67C hybrid grammar): back, title, always-shown search, the lens
 * sentence, Standings / Form / Stats chips, the pills row, the column header
 * and the list. Lines are drawn after every tour_stakes position.
 */
import { Fragment, useMemo, type ReactNode, type RefObject } from 'react';
import { ChevronLeft } from 'lucide-react';
import { SearchFieldBox } from '@/features/search-v2/components/SearchField';
import '../../leaderboard/liveTab63.css';
import { getScoreColor } from '../../_shared/scoreColor';
import { fmtScore } from '../../utils/fmtScore';
import { PlayersRow, RowFace, RowWho } from '../PlayersRow';
import { FormTiles, Tile } from './FormTiles';
import type { PageData, PageActions } from '../pageModel';
import { statList, statValue, type PlayerView } from '../playersModel';
import {
  barPct, careerLine, featuredStakes, fmtInt, fmtShortDate, formSentence, gapLineFor, LENSES, OTHER_STAT_ORDER,
  PGA_STAT_ORDER, statCaption, statSentence, STAT_DEFS, type Lens,
} from '../playersRules';

export interface FullFieldProps {
  data: PageData;
  actions: PageActions;
  lens: Lens;
  stat: string;
  onLens: (lens: Lens) => void;
  onStat: (stat: string) => void;
  onBack: () => void;
  search: string;
  onSearch: (v: string) => void;
  searchOpen: boolean;
  onSearchOpen: (open: boolean) => void;
  searchRef: RefObject<HTMLInputElement>;
  query: string;
}

const LENS_LABEL: Record<Lens, string> = { standings: 'Standings', form: 'Form', stats: 'Stats' };
const STANDINGS_SENTENCE = 'The lines show what each place is worth. Players within three places of a line show how far they are from it.';

function scrollToSel(sel: string) {
  const el = document.querySelector(sel);
  if (el && 'scrollIntoView' in el) (el as HTMLElement).scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function Cols({ grid, cells }: { grid: string; cells: string[] }) {
  return (
    <div data-cols className="pl67-cols" style={{ gridTemplateColumns: grid }}>
      {cells.map((t, i) => <span key={i} style={{ textAlign: i >= 3 ? 'right' : 'left' }}>{t}</span>)}
    </div>
  );
}

const ROW_GRID = '26px 36px minmax(0,1fr) 30px 46px';

function StandingsList({ data, actions, rows }: { data: PageData; actions: PageActions; rows: PlayerView[] }) {
  const leaderPts = data.players[0]?.points ?? null;
  const stakeAt = new Map(data.stakes.map((s) => [s.after_position, s]));
  const featured = featuredStakes(data.stakes);
  return (
    <div className="ov48-card pl67-card">
      <Cols grid={ROW_GRID} cells={['#', '', 'PLAYER', 'MOVE', 'PTS']} />
      {rows.map((p) => {
        const live = p.playerId ? data.live[p.playerId] : undefined;
        let sub: ReactNode;
        if (live) {
          const pos = live.position != null ? `${live.positionTied ? 'T' : ''}${live.position}` : '';
          sub = (
            <>
              <span style={{ color: '#3DDC97', fontWeight: 700 }}>Live</span>
              {pos ? ` · ${pos}` : ''}
              {live.score != null ? <> <span style={{ color: getScoreColor(live.score, 'dark') }}>{fmtScore(live.score)}</span></> : null}
              {live.thru != null ? ` thru ${live.thru}` : ''}
              {live.tournamentName ? ` · ${live.tournamentName}` : ''}
            </>
          );
        } else {
          const g = gapLineFor(p.rank, p.points, data.players, featured);
          sub = g
            ? <><span style={{ color: '#F8FAFC', fontWeight: 600 }}>{fmtInt(g.pts)} pts {g.kind}</span>{` of ${g.other}`}</>
            : careerLine({ world: p.world, wins: p.wins, top10s: p.top10s, events: p.events }) || undefined;
        }
        const stake = stakeAt.get(p.rank);
        return (
          <Fragment key={p.key}>
            <PlayersRow p={p} sub={sub} bar={barPct(p.points, leaderPts)} onClick={() => actions.goPlayer(p)}
              attrs={{ 'data-field-row': p.rank, 'data-followed': p.followed || undefined, 'data-live': live ? true : undefined }} />
            {stake ? (
              <div data-field-line={stake.after_position} data-drawn-line className="pl67-line"><i /><span>{`${stake.line_label} · ${p.points != null ? fmtInt(p.points) : '–'} PTS`}</span><i /></div>
            ) : null}
          </Fragment>
        );
      })}
    </div>
  );
}

function FormList({ data, actions, query }: { data: PageData; actions: PageActions; query: string }) {
  const entries = data.form.filter((e) => !query || e.row.name.toLowerCase().includes(query));
  const grid = '26px 36px minmax(0,1fr) auto';
  return (
    <>
      <div data-form-key className="pl67-form-key">
        {([['win', 'Win'], ['t10', 'Top 10'], ['t25', 'Top 25'], ['mc', 'Missed cut']] as const).map(([tone, label]) => (
          <span key={tone} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Tile tone={tone} size={18} />{label}</span>
        ))}
      </div>
      <div className="ov48-card pl67-card">
        <Cols grid={grid} cells={['#', '', 'PLAYER', 'LAST FIVE · LATEST RIGHT']} />
        {entries.map((e) => {
          const last = e.starts[e.starts.length - 1];
          const date = fmtShortDate(last?.date ?? null);
          return (
            <button key={e.row.key} type="button" className="pl67-row" style={{ gridTemplateColumns: grid }} data-field-row={e.formRank} onClick={() => actions.goPlayer(e.row)}>
              <span className="pl67-rank" {...(e.formRank === 1 ? { 'data-lead': true } : {})}>{e.formRank}</span>
              <RowFace rawName={e.row.rawName} name={e.row.name} tourCode={e.row.tourCode} country={e.row.country} />
              <RowWho name={e.row.name} followed={e.row.followed} sub={`Avg finish ${e.avg.toFixed(1)}${date ? ` · ${date}` : ''}`} />
              <FormTiles starts={e.starts} size={22} />
            </button>
          );
        })}
      </div>
      <p className="pl67-field-cap">Ranked by average finish across each player's last five starts this season. A missed cut or withdrawal counts as 70th. Players need at least three starts.</p>
    </>
  );
}

function StatsList({ data, actions, stat, query }: { data: PageData; actions: PageActions; stat: string; query: string }) {
  const d = STAT_DEFS[stat];
  const all = useMemo(() => (d ? statList(stat, data.players, data.isPga, data.scorecard) : []), [d, stat, data.players, data.isPga, data.scorecard]);
  if (!d) return null;
  const entries = all.filter((e) => !query || e.row.name.toLowerCase().includes(query));
  const grid = '26px 36px minmax(0,1fr) 66px';
  return (
    <>
      <div className="ov48-card pl67-card">
        <Cols grid={grid} cells={['#', '', 'PLAYER', d.unit]} />
        {entries.map((e) => {
          const rounds = e.row.playerId ? data.scorecard?.get(e.row.playerId)?.rounds : undefined;
          const sub = data.isPga
            ? [`FedEx ${e.row.rank}`, e.row.events ? `${e.row.events} starts` : null].filter(Boolean).join(' · ')
            : [`No. ${e.row.rank}`, rounds ? `${rounds} rounds` : null].filter(Boolean).join(' · ');
          return (
            <button key={e.row.key} type="button" className="pl67-row" style={{ gridTemplateColumns: grid }} data-field-row={e.rankLabel} onClick={() => actions.goPlayer(e.row)}>
              <span className="pl67-rank" {...(e.rank === 1 ? { 'data-lead': true } : {})}>{e.rankLabel}</span>
              <RowFace rawName={e.row.rawName} name={e.row.name} tourCode={e.row.tourCode} country={e.row.country} />
              <RowWho name={e.row.name} followed={e.row.followed} sub={sub} bar={e.bar} lead={e.rank === 1} />
              <span className="pl67-pts">{e.display}</span>
            </button>
          );
        })}
      </div>
      <p className="pl67-field-cap">{statCaption(d, all.length, data.isPga)}</p>
    </>
  );
}

/** Stat pills that have data on this tour, in the brief's order. */
export function availableStats(data: PageData): string[] {
  const order = data.isPga ? PGA_STAT_ORDER : OTHER_STAT_ORDER;
  return order.filter((k) => data.players.some((p) => statValue(k, p, data.isPga, data.scorecard) != null));
}

export function FullField(props: FullFieldProps) {
  const { data, actions, lens, stat, onLens, onStat, onBack, search, onSearch, searchRef, query } = props;
  const n = data.players.length;
  const rows = query ? data.players.filter((p) => p.name.toLowerCase().includes(query)) : data.players;
  const stats = useMemo(() => availableStats(data), [data]);
  const activeStat = stats.includes(stat) ? stat : stats[0] ?? 'scoring_avg';
  const sentence = useMemo(() => {
    if (lens === 'standings') return STANDINGS_SENTENCE;
    if (lens === 'form') return formSentence(data.form);
    const d = STAT_DEFS[activeStat];
    return d ? statSentence(d, statList(activeStat, data.players, data.isPga, data.scorecard)) : null;
  }, [lens, activeStat, data]);
  const featured = featuredStakes(data.stakes);
  const anyFollowed = data.players.some((p) => p.followed);
  const anyLive = data.players.some((p) => p.playerId && data.live[p.playerId]);

  return (
    <div data-players-field>
      <div className="pl67-ah">
        <button type="button" aria-label="Back" onClick={onBack} className="pl67-bk"><ChevronLeft size={18} color="#F8FAFC" /></button>
        <div style={{ minWidth: 0 }}>
          <div className="pl67-ah-eb" data-field-eyebrow>{data.title}</div>
          <h2 className="pl67-ah-title">All {n} players</h2>
        </div>
      </div>
      {sentence ? <p data-field-sentence className="pl67-field-sentence">{sentence}</p> : null}
      <div className="pl67-field-search" data-field-search>
        <SearchFieldBox ref={searchRef} variant="board" value={search} onChange={onSearch} placeholder={`Search all ${n} players`} />
      </div>
      <div role="tablist" className="lb63-chips">
        {LENSES.map((l) => (
          <button key={l} type="button" className="lb63-chip" role="tab" aria-selected={l === lens} onClick={() => onLens(l)}><b>{LENS_LABEL[l]}</b></button>
        ))}
      </div>
      {lens === 'standings' && (anyFollowed || featured.length || anyLive) ? (
        <div data-pills="standings" className="pl67-pills no-scrollbar">
          {anyFollowed ? <button type="button" data-pill="yours" className="pl67-pill" onClick={() => scrollToSel('[data-field-row][data-followed]')}>★ Yours</button> : null}
          {featured.map((s) => (
            <button key={s.after_position} type="button" data-pill="line" className="pl67-pill" onClick={() => scrollToSel(`[data-field-line="${s.after_position}"]`)}>{s.pill_label ?? s.line_label}</button>
          ))}
          {anyLive ? <button type="button" data-pill="live" className="pl67-pill" onClick={() => scrollToSel('[data-field-row][data-live]')}>Playing now</button> : null}
        </div>
      ) : null}
      {lens === 'stats' ? (
        <div data-pills="stats" className="pl67-pills no-scrollbar">
          {stats.map((k) => (
            <button key={k} type="button" data-pill={k} className="pl67-pill" aria-pressed={k === activeStat} onClick={() => onStat(k)}>{STAT_DEFS[k].label}</button>
          ))}
        </div>
      ) : null}
      {lens === 'standings' ? <StandingsList data={data} actions={actions} rows={rows} /> : null}
      {lens === 'form' ? <FormList data={data} actions={actions} query={query} /> : null}
      {lens === 'stats' ? <StatsList data={data} actions={actions} stat={activeStat} query={query} /> : null}
    </div>
  );
}
