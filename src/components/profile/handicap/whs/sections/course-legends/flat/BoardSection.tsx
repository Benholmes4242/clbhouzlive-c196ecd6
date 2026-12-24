/** Brief 90: cabinet owns selection and window; BoardSection owns one heading,
 * never-claimed message, real rows, optional ghost, self pin and All-N door.
 * Shared row's courseTab appearance is opt-in to preserve the full-board sheet.
 * Ghost insertion, ranks/ties and pinned ordering use existing helpers only. */
import React from 'react';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { positionsFor } from '../drilldown/_shared/boardParts';
import { FlatBoardRow, type FlatRow } from './championsFlatBits';
import { boardRowProfile } from './boardRowProfile';
import type { LegendCategory, LegendWindow } from '@/lib/gam/types';
import { Button } from '@/components/ui/button';
import { ghostInsertionIndex } from './ProjectionGhostRow';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import { pinnedBoardRows, postedRankLabel } from './championsPosted';
import { CHAMPIONS_BOARD_DATA, championsBoardTitle } from '../_shared/championsOrder';
const MAX_ROWS = 6;
export interface BoardCategoryDescriptor { key: LegendCategory; label: string; short: string }
interface Props {
  categories: BoardCategoryDescriptor[]; grouped: Map<LegendCategory, { rows: FlatRow[]; total: number }>;
  activeKey: LegendCategory; onSelectCategory: (key: LegendCategory) => void; legendWindow: LegendWindow;
  canSwitchWindow: boolean; onWindowChange: (w: LegendWindow) => void; coursePar: number | null;
  onOpenFull: (cat: LegendCategory) => void; onRowPress?: (row: FlatRow) => void;
  fieldOnly?: boolean; ghost?: { value: number; name: string; photoUrl: string | null };
  projectedScreen?: boolean; hasTrackedRounds?: boolean; postedScreen?: boolean; rounds?: number | null;
  courseTab?: boolean;
}
export const BoardSection: React.FC<Props> = ({ categories, grouped, activeKey, legendWindow, coursePar, onOpenFull, onRowPress, fieldOnly = false, ghost, projectedScreen = false, hasTrackedRounds = false, postedScreen = false, rounds = null, courseTab = false }) => {
  const active = categories.find(c => c.key === activeKey) ?? categories[0];
  if (!active) return null;
  const entry = grouped.get(active.key);
  const rows = fieldOnly ? (entry?.rows ?? []).map(row => ({ ...row, isSelf: false })) : entry?.rows ?? [];
  const activeGhost = !hasTrackedRounds && (active.key === 'lowest_gross_all_time' || active.key === 'lowest_gross_90d') ? ghost : undefined;
  const positions = positionsFor(rows);
  const pinned = postedScreen ? pinnedBoardRows(rows) : null;
  const shown = pinned?.leaders ?? rows.slice(0, MAX_ROWS);
  const total = entry?.total ?? rows.length;
  const ghostIndex = activeGhost ? ghostInsertionIndex(rows, activeGhost.value) : -1;
  const ghostRow = activeGhost ? <FlatBoardRow courseTab={courseTab} ghost row={{ rank: 0, name: activeGhost.name, photoUrl: activeGhost.photoUrl, value: activeGhost.value, valueDisplay: String(activeGhost.value), attained_at: '', isSelf: false }} pos="" category={active.key} rule={ghostIndex > 0} deficit={rows[0] ? `${Math.abs(rows[0].value - activeGhost.value)} ${activeGhost.value < rows[0].value ? 'better' : activeGhost.value > rows[0].value ? 'off' : 'level'}` : null} /> : null;
  const empty = rows.length === 0;
  const title = championsBoardTitle(active.key);
  const data = CHAMPIONS_BOARD_DATA[active.key];
  const noun = ({ aces: 'an ace', albatrosses: 'an albatross', eagles: 'an eagle', birdies: 'a birdie', rounds: 'a round' } as Record<string, string>)[data.name];
  return <Section86 testId="champions-board"><div className="ch90-board-head"><Head86 kicker="The board" title={title} meta={!empty ? `${total} golfers${legendWindow === '90d' ? ' · last 90 days' : ''}` : undefined} /></div>
    <div className="cp86-rbk" data-category={active.key}>
      {empty && <p className="ch90-unclaimed" data-ch90-unclaimed>{data.kind === 'cumulative' ? <>Nobody has made {noun} here{rounds != null ? <> in <b>{rounds.toLocaleString('en-GB')} recorded rounds</b></> : null}. The first one takes the board outright.</> : <>No {title.toLowerCase()} has been posted here yet.</>}</p>}
      {shown.map((row, i) => <React.Fragment key={`${row.userId ?? row.name}-${positions[i]}`}>
        {activeGhost && ghostIndex === i && ghostRow}
        <FlatBoardRow courseTab={courseTab} selfBand={postedScreen} row={row} pos={postedScreen ? postedRankLabel(row, rows) : positions[i]} recordTone={projectedScreen || postedScreen ? MEDAL_GOLD : undefined} pinned={postedScreen && row.isSelf} category={active.key} coursePar={coursePar} rule={i > 0 && ghostIndex !== i} onPress={onRowPress && boardRowProfile(row) ? () => onRowPress(row) : undefined} />
      </React.Fragment>)}
      {pinned?.pinned && <><div className="ch90-between" data-golfers-between={pinned.between}>{pinned.between} golfers between</div>
        <FlatBoardRow courseTab={courseTab} selfBand row={pinned.pinned} pos={postedRankLabel(pinned.pinned, rows)} category={active.key} coursePar={coursePar} pinned recordTone={MEDAL_GOLD} rule={false} onPress={onRowPress && boardRowProfile(pinned.pinned) ? () => { if (pinned.pinned) onRowPress(pinned.pinned); } : undefined} />
      </>}
      {activeGhost && empty && ghostRow}
    </div>
    {!empty && (postedScreen || fieldOnly || total > MAX_ROWS || rows.length > MAX_ROWS) && <Button variant="ghost" className="ch90-link" onClick={() => onOpenFull(active.key)}>All {total} golfers ›</Button>}
    {activeGhost && <p className="ch90-quiet">The dashed row is a projection, not a score: it carries no rank and nobody below it is renumbered. It disappears the moment you post a card here.</p>}
  </Section86>;
};
export default BoardSection;
