/** Brief 57C: skins-only composition reuses the overview photo/card, tiles,
 * table columns and course card. The page passes selected-round analysis;
 * standard pages and overview defaults remain independent. */
import { useTranslation } from 'react-i18next';
import { HybridCourse, HybridHead, HybridTiles } from '../../components/overview-v3/OverviewHybridSections';
import { skinsFactCells, SkinsHoleByHole, SkinsTable } from '../../skins/SkinsSections';
import { skinsHoleTitle, skinsTableTitle, type SkinsResult } from '../../skins/skinsRules';
import type { BoardEntry } from '../../leaderboard/BoardTable';
import type { TournamentHoleAnalysis } from '../data/useTournamentHoleAnalysis';
import { copy, playedCourse } from '../data/tournamentRules';
import { hardestTitle, playedCourseLine } from '../data/tournamentHeadRules';
import { Parts } from './TournamentV3Sections';
import { tourBucketShares } from './TournamentHoleRow';

export function SkinsHybridSections({ result, finished, entryById, tournamentId, analysis, onHoles }: { result: SkinsResult; finished: boolean; entryById: Map<string, BoardEntry>; tournamentId: string; analysis: TournamentHoleAnalysis | null; onHoles: () => void }) {
  const { t } = useTranslation('tourhub');
  const phase = finished ? 'completed' : 'live';
  const played = analysis?.available ? playedCourse(analysis.holes, phase) : null;
  return <>
    <div data-tv-section="tiles"><HybridTiles cells={skinsFactCells(result, finished).map(([label, value]) => ({ key: label, label, value }))} /></div>
    <section data-tv-section="skins"><HybridHead eyebrow="The skins" title={skinsTableTitle({ ...result, finished })} live={!finished} /><div className="ov48-card ov48-skins-card"><SkinsTable result={result} entryById={entryById} tournamentId={tournamentId} overviewHybrid /></div></section>
    <section data-tv-section="hole-by-hole"><HybridHead eyebrow="Hole by hole" title={skinsHoleTitle(result)} /><div className="skins-gutter"><SkinsHoleByHole result={result} /></div></section>
    {analysis?.available && played ? <div data-tv-section="course"><HybridCourse tournamentId={tournamentId} analysis={analysis} completed={finished} minPlayers={result.players.length}
      head={{ eyebrow: `The course · ${finished ? 'how it played' : 'so far'}`, title: hardestTitle(t, played.preview[0].hole_no, phase), action: copy('allHoles'), onAction: onHoles }}
      lead={<p className="tv57-lead" data-hybrid-course-lead><Parts parts={playedCourseLine(t, played.parts, played.preview[0].avg_to_par, phase)} /></p>}
      shares={tourBucketShares(analysis.holes)} labels={{ hard: 'HARDEST', easy: 'EASIEST', key: `Field average to par from the ${analysis.total_players} players’ rounds. Lighter is harder, red is under par.` }}
    /></div> : null}
  </>;
}