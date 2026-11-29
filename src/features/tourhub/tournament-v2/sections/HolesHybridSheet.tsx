/** Brief 57E: this sheet owns scope, transient sort and expanded-hole state.
 * All scores/shares are from the selected RPC payload; overview heat/split
 * visuals are shared without imposing its sample floor on the RPC rows. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/button';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { useTournamentHoleAnalysis, type TournamentHole } from '../data/useTournamentHoleAnalysis';
import { playedCourse, type Phase } from '../data/tournamentRules';
import { hardestTitle, playedCourseLine } from '../data/tournamentHeadRules';
import { Parts } from './TournamentV3Sections';
import { tourBucketShares, buildTourHoleScale } from './TournamentHoleRow';
import { HybridHeatGrid, HybridScoringSplit, HYBRID_SPLIT, splitColor } from '../../components/overview-v3/HybridCourseVisuals';
export const holeAverage = (n: number) => `${n < 0 ? '−' : n > 0 ? '+' : ''}${Math.abs(n).toFixed(2)}`;

export function HolesSheet({ open, onClose, tournamentId, roundsPresent, phase = 'live', currentRound }: { open: boolean; onClose: () => void; tournamentId: string; roundsPresent: number[]; phase?: Phase; currentRound?: number }) {
  const { t } = useTranslation(['tourhub', 'courses']);
  const highest = roundsPresent.length ? Math.max(...roundsPresent) : null;
  const [round, setRound] = useState<number | null>(highest);
  const [sort, setSort] = useState<'hole' | 'hard'>('hole');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  useEffect(() => { if (open) { setRound(highest); setSort('hole'); setExpanded(new Set()); } }, [open, highest]);
  const { data, isLoading } = useTournamentHoleAnalysis(tournamentId, round);
  const played = (data?.available ? data.holes : []).filter(h => Number.isFinite(h.avg_to_par)).sort((a, b) => a.hole_no - b.hole_no);
  const difficulty = [...played].sort((a,b) => b.avg_to_par - a.avg_to_par || a.hole_no - b.hole_no);
  const hard = difficulty[0];
  const easy = [...played].sort((a,b) => a.avg_to_par - b.avg_to_par || a.hole_no - b.hole_no)[0];
  const rank = buildTourHoleScale(played).rankByHole;
  const shares = tourBucketShares(played);
  const liveScope = phase === 'live' && round != null && round === (currentRound ?? highest);
  const scopePhase = liveScope ? 'live' : 'completed';
  const lead = playedCourse(played, scopePhase);
  const single = roundsPresent.length === 1;
  const word = (n: number) => ['zero','one','two','three','four','five','six','seven','eight','nine'][n] ?? String(n);
  const scope = liveScope ? `round ${round}` : single ? 'one round' : round == null ? `all ${word(roundsPresent.length)} rounds` : `round ${round}`;
  const totalPlayers = data?.total_players ?? 0;
  const toggle = (hole: number) => setExpanded(previous => {
    const next = new Set(previous);
    if (next.has(hole)) next.delete(hole); else {
      next.add(hole);
      void analyticsEvents.track('tour_tournament_hole_expanded', { tournament_id: tournamentId, hole_no: hole, round, from: 'sheet' });
    }
    return next;
  });
  const groups: Array<{ name: string; holes: TournamentHole[] }> = sort === 'hard' ? [{ name: 'HARDEST TO EASIEST', holes: difficulty }] : [{ name: 'OUT', holes: played.filter(h => h.hole_no <= 9) }, { name: 'IN', holes: played.filter(h => h.hole_no >= 10) }];
  const heat = Array.from({ length:18 }, (_,i) => ({ hole:i+1, value:played.find(h => h.hole_no === i+1)?.avg_to_par ?? null }));
  return <BottomSheet open={open} onClose={onClose} ariaLabelledBy="tournament-holes-sheet-title" topRadius={26} className="tv57e-sheet" style={{ height:'auto', maxHeight:'85dvh' }}>
    <div className="tv57e-body" data-holes-hybrid-sheet>
      <header className="tv57e-header">
        <div className="tv57e-eyebrow">{t('tournamentHead.course.eyebrow', { ns:'tourhub', state:liveScope ? 'so far' : 'how it played' })}</div>
        <h2 id="tournament-holes-sheet-title">{hard ? hardestTitle(t, hard.hole_no, scopePhase) : t('tournament.course.sheetTitle', { ns:'tourhub' })}</h2>
        <div className="tv57e-sub" data-holes-sub>{totalPlayers} players{liveScope ? ' so far' : ''} · {scope} · tap a hole</div>
        {roundsPresent.length > 1 ? <div className="tv57e-rounds" role="group" aria-label="Round">{[null, ...[...new Set(roundsPresent)].sort((a,b)=>a-b)].map(n => <Button key={n ?? 'all'} variant={null} size={null} className="tv57e-round" aria-pressed={round === n} onClick={() => { setRound(n); setExpanded(new Set()); }}>{n == null ? 'All' : `R${n}${phase === 'live' && n === (currentRound ?? highest) ? ' · live' : ''}`}</Button>)}</div> : null}
      </header>
      <div className="tv57e-scroll" data-holes-scroll>
        {isLoading ? null : !hard || !easy ? <div className="tv57e-foot" style={{ padding:'24px 16px', textAlign:'center' }}>{t('tournament.course.roundEmptyBody', { ns:'tourhub', defaultValue:'No scoring data for this round yet.' })}</div> : <>
          {lead ? <p className="tv57-lead" data-holes-lead><Parts parts={playedCourseLine(t, lead.parts, hard.avg_to_par, scopePhase)} /></p> : null}
          <div className="ov48-card tv57e-summary" data-holes-summary>{shares ? <HybridScoringSplit shares={shares} /> : null}<HybridHeatGrid holes={heat} /></div>
          <div className="tv57e-sorts" role="group" aria-label="Hole sort"><Button variant={null} size={null} className="tv57e-sort" aria-pressed={sort==='hole'} onClick={() => setSort('hole')}>Hole order</Button><Button variant={null} size={null} className="tv57e-sort" aria-pressed={sort==='hard'} onClick={() => setSort('hard')}>Hardest first</Button></div>
          {groups.filter(g=>g.holes.length).map(g => <section className="ov48-card tv57e-card" data-holes-group={g.name} key={g.name}><div className="tv57e-nine"><span>{g.name}</span>{sort==='hole' ? <b className={g.holes.reduce((s,h)=>s+h.avg_to_par,0)<0 ? 'tv57e-under' : undefined} data-nine-total>{holeAverage(g.holes.reduce((s,h)=>s+h.avg_to_par,0))}</b> : null}</div>{g.holes.map(h => {
            const split = tourBucketShares([h]); const opened = expanded.has(h.hole_no);
            return <div key={h.hole_no}><Button variant={null} size={null} className="tv57e-row" data-hole-row={h.hole_no} aria-label={`Hole ${h.hole_no}`} aria-expanded={opened} onClick={()=>toggle(h.hole_no)}><span className="tv57e-number">{h.hole_no}</span><span><span className="tv57e-meta">Par {h.par}{h.yards != null && h.yards > 0 ? ` · ${h.yards} yds` : ''}{h.hole_no===hard.hole_no ? <span className="tv57e-tag">HARDEST</span> : h.hole_no===easy.hole_no ? <span className="tv57e-tag" data-easy>EASIEST</span> : null}</span><span className="tv57e-bar">{split ? HYBRID_SPLIT.filter(([k])=>split[k]>0).map(([k])=><i key={k} data-hole-share={k} style={{flexGrow:split[k],background:splitColor(k)}} />) : null}</span></span><span className={`tv57e-average${h.avg_to_par<0?' tv57e-under':''}`}>{holeAverage(h.avg_to_par)}</span></Button>{opened ? <div className="tv57e-panel" data-hole-expanded={h.hole_no}><div className="tv57e-panel-grid">{HYBRID_SPLIT.map(([k,,label])=><div key={k}><b>{Math.round((split?.[k]??0)*100)}%</b><span><i style={{background:splitColor(k)}} />{label}</span></div>)}</div><div className="tv57e-detail">Difficulty <b>{rank.get(h.hole_no)} of {played.length}</b> · Field average <b className={h.avg_to_par<0?'tv57e-under':undefined}>{holeAverage(h.avg_to_par)}</b></div></div> : null}</div>;
          })}</section>)}
          <p className="tv57e-foot" data-holes-foot>{liveScope ? `Field average to par in round ${round}, updating as groups finish holes.` : single ? `Average to par from the ${totalPlayers} players’ rounds.` : 'Field average to par.'} Bars: birdie or better, par, bogey, double bogey or worse.{!played.some(h => h.yards != null && h.yards>0) ? ' No yardages from this event.' : ''}</p>
        </>}
      </div>
    </div>
  </BottomSheet>;
}