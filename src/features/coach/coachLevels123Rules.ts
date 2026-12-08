/** Brief 123: pure display rules for results by starting handicap. Level averages come only from the server; nothing here derives or fills one. */
import type { CoachGolfers, CoachLevelKey, CoachLevelRow, CoachLevels } from './contracts';
import { c123 } from './coach123Copy';

/** The levels switch shows exactly when the results switch does. */
export function resultsSettingShows(golfers: CoachGolfers | null, publicValue: boolean | null): publicValue is boolean {
  return publicValue != null && !!golfers && (golfers.active >= 1 || golfers.named.length >= 1 || (golfers.former ?? 0) >= 1 || publicValue === false);
}
export const levelName = (key: CoachLevelKey) => c123(`name_${key}`);
export const levelLabel = (key: CoachLevelKey) => c123(`label_${key}`);
const shown = (r: CoachLevelRow): r is CoachLevelRow & { change: number } => typeof r.change === 'number';
const abs = (n: number) => Math.abs(n).toFixed(1);
type Viewer = Extract<CoachLevels, { visible: true }>['viewer'];

export function levelsLead({ rows, viewer, mine, own, first }: { rows: CoachLevelRow[]; viewer: Viewer; mine: boolean; own: boolean; first: string }) {
  if (!mine && viewer?.kind === 'now') {
    const row = rows.find(r => r.key === viewer.key);
    if (row && shown(row)) {
      const vars = { label: levelLabel(row.key), x: abs(row.change), first };
      return c123(Math.abs(row.change) < .05 ? 'leadYouLevel' : row.change < 0 ? 'leadYouDown' : 'leadYouUp', vars);
    }
  }
  const withChange = rows.filter(shown);
  if (withChange.length >= 2) {
    let best = withChange[0];
    for (const r of withChange) if (r.change < best.change) best = r;
    return best.change < -.05 ? c123('leadMost', { label: levelLabel(best.key), x: abs(best.change) }) : c123('leadNoneDown');
  }
  if (withChange.length === 1) {
    const r = withChange[0];
    return c123(Math.abs(r.change) < .05 ? 'leadOneLevel' : r.change < 0 ? 'leadOneDown' : 'leadOneUp', { label: levelLabel(r.key), x: abs(r.change) });
  }
  const total = rows.reduce((t, r) => t + r.golfers, 0);
  const max = Math.max(0, ...rows.map(r => r.golfers));
  const top = rows.filter(r => r.golfers === max);
  const whose = own ? c123('whoseOwn') : c123('whoseCoach', { first });
  const sentence = max > total / 2 ? c123('leadMajority', { whose, label: levelLabel(top[0].key) })
    : top.length === 1 ? c123('leadPlurality', { whose, label: levelLabel(top[0].key) })
    : c123('leadSpread', { whose: own ? c123('whoseOwnCap') : whose });
  return sentence + c123('leadEach');
}
export function levelsFoot(rows: CoachLevelRow[], unmeasured: number) {
  const dashed = rows.filter(r => r.golfers > 0 && r.change == null);
  let first = c123('foot');
  if (rows.filter(shown).length >= 2 && dashed.length > 0) first += c123(dashed.some(r => r.measured >= 3) ? 'footHeld' : 'footShows');
  const second = unmeasured >= 1 ? (unmeasured === 1 ? c123('footUnmeasuredOne') : c123('footUnmeasuredMany', { n: unmeasured })) : null;
  return { first, second };
}
export const barWidth = (golfers: number, rows: CoachLevelRow[]) => {
  const max = Math.max(0, ...rows.map(r => r.golfers));
  return max > 0 ? Math.round((golfers / max) * 100) : 0;
};
/** Remembered card shape per target, so loading never jumps (like Top 100's cmp/near shapes). */
export const levelsShapes = new Map<string, 'card' | 'none'>();
