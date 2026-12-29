/** Brief 123: results by starting handicap. Renders only directly after a rendered results card; the server owns visibility, enough, rows and every average. Not pressable. */
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from '@/lib/toast';
import { formatHcp } from '@/lib/formatHcp';
import { useCoachLevels } from './hooks';
import { setCoachLevelsPublic, useInvalidateCoachControls } from './requestHooks';
import { coachTargetParts, formatCoachChange, type CoachGolfers, type CoachLevels, type CoachReadTarget, type CoachResults } from './contracts';
import { coachChangeTone, coachMeasured } from './coaching108Rules';
import { barWidth, levelName, levelsFoot, levelsLead, levelsShapes, resultsSettingShows } from './coachLevels123Rules';
import { c123 } from './coach123Copy';
import { rich121 } from './coach121Copy';
import './coach.css';

type Visible = Extract<CoachLevels, { visible: true }>;
const shapeKey = (target: CoachReadTarget) => { const { kind, id } = coachTargetParts(target); return `${kind}:${id ?? ''}`; };
const resultsShow = (r?: CoachResults | null) => !!r && r.hidden !== true && coachMeasured(r) && r.avg_change != null;

function Head({ tag, business }: { tag: boolean; business: boolean }) {
  return <div className="coach123-head"><span className="coach123-kicker">{c123('kicker')}</span>{tag && <span className="coach123-tag" data-coach-levels-tag>{c123(business ? 'tagBusiness' : 'tag')}</span>}</div>;
}
export function CoachLevelsSkeleton() {
  return <div className="coach123-card" data-coach-levels-skeleton aria-hidden="true"><i className="coach123-bone" style={{ width: 110, height: 9 }} /><i className="coach123-bone" style={{ width: '92%', height: 12, marginTop: 12 }} /><i className="coach123-bone" style={{ width: '60%', height: 12, marginTop: 6 }} /><div className="coach123-skel-rows">{[0, 1, 2, 3, 4].map(i => <div key={i} className="coach123-row"><i className="coach123-bone" style={{ width: 52, height: 10 }} /><span className="coach123-track" /><i className="coach123-bone coach123-right" style={{ width: 12, height: 10 }} /><i className="coach123-bone coach123-right" style={{ width: 28, height: 12 }} /></div>)}</div></div>;
}
function Placeholder({ golfers, business }: { golfers: number; business: boolean }) {
  const filled = Math.min(golfers, 3);
  return <div className="coach123-card" data-coach-levels data-coach-levels-placeholder><Head tag business={business} /><p className="coach123-lead" data-coach-levels-lead>{rich121(c123('placeholderLead'))}</p><div className="coach123-pips" data-coach-levels-pips>{[0, 1, 2].map(i => <i key={i} data-pip={i < filled ? 'filled' : 'empty'} className={i < filled ? 'coach123-pip-on' : undefined} />)}<span>{c123('pips', { n: golfers })}</span></div></div>;
}
function Card({ data, name, own, business, slot }: { data: Visible; name: string; own: boolean; business: boolean; slot?: ReactNode }) {
  const you = !data.mine && data.viewer?.kind === 'start' ? data.viewer : null;
  const foot = levelsFoot(data.rows, data.unmeasured);
  return <div className="coach123-card" data-coach-levels><Head tag={data.mine && (!data.results_public || !data.levels_public)} business={business} /><p className="coach123-lead" data-coach-levels-lead>{rich121(levelsLead({ rows: data.rows, viewer: data.viewer, mine: data.mine, own, first: name }))}</p><div className="coach123-cols"><span>{c123('colStarted')}</span><span>{c123('colGolfers')}</span><span /><span>{c123('colChange')}</span></div>{data.rows.map(r => {
    const empty = r.golfers === 0; const mark = you && you.key === r.key;
    return <div key={r.key} className={`coach123-row${empty ? ' coach123-empty' : ''}${mark ? ' coach123-you' : ''}`} data-coach-level={r.key} {...(mark ? { 'data-coach-level-you': '' } : {})}><div className="coach123-label"><b>{levelName(r.key)}</b>{mark && <small data-coach-level-mark>{c123(you.kind === 'now' ? 'markNow' : 'markStart', { index: formatHcp(you.index) })}</small>}</div>{empty ? <span className="coach123-track coach123-track-none" data-coach-level-track="none" /> : <span className="coach123-track" data-coach-level-track><i style={{ width: `${barWidth(r.golfers, data.rows)}%` }} data-coach-level-bar={barWidth(r.golfers, data.rows)} /></span>}<span className="coach123-count" data-coach-level-count>{r.golfers}</span>{typeof r.change === 'number' ? <em className={`coach123-change coach-change-${coachChangeTone(r.change)}`} data-coach-level-change>{formatCoachChange(r.change)}</em> : empty ? <em className="coach123-change" data-coach-level-blank /> : <em className="coach123-change coach123-na" data-coach-level-na>—</em>}</div>;
  })}<div className="coach123-foot" data-coach-levels-foot><p>{foot.first}</p>{foot.second && <p>{foot.second}</p>}</div>{slot != null && slot !== false && <div className="coach-levels-slot" data-coach-levels-slot>{slot}</div>}</div>;
}
/** Brief 273: `slot` (the viewer's relationship or the invitation) sits at the foot of the card; whenever the card does not render, it renders on its own after whatever does. */
export function CoachLevelsCard({ target, viewerId, results, name, own = false, business = false, slot = null }: { target: CoachReadTarget; viewerId?: string; results: CoachResults | null; name: string; own?: boolean; business?: boolean; slot?: ReactNode }) {
  const show = resultsShow(results);
  const q = useCoachLevels(target, viewerId, show);
  const key = shapeKey(target);
  const data = q.isSuccess && !q.isError ? q.data ?? null : null;
  const settled = q.isSuccess || q.isError;
  const kind: 'card' | 'none' | 'placeholder' = !data || !data.visible ? 'none' : data.mine && !data.enough ? 'placeholder' : data.enough ? 'card' : 'none';
  useEffect(() => { if (show && settled) levelsShapes.set(key, kind === 'none' ? 'none' : 'card'); }, [show, settled, key, kind]);
  if (!show) return <>{slot}</>;
  if (q.isPending) return <>{levelsShapes.get(key) === 'card' ? <CoachLevelsSkeleton /> : null}{slot}</>;
  if (!data || !data.visible || kind === 'none') return <>{slot}</>;
  if (kind === 'placeholder') return <><Placeholder golfers={data.golfers} business={business} />{slot}</>;
  return <Card data={data} name={name} own={own} business={business} slot={slot} />;
}
/** Brief 123: second owner switch, same markup as CoachResultsVisibility; greys at once when results turn off. */
export function CoachLevelsVisibility({ golfers, target, viewerId, resultsPublic }: { golfers: CoachGolfers | null; target: CoachReadTarget; viewerId?: string; resultsPublic: boolean | null }) {
  const q = useCoachLevels(target, viewerId);
  const [optimistic, setOptimistic] = useState<boolean | null>(null); const [busy, setBusy] = useState(false);
  const invalidate = useInvalidateCoachControls(target);
  const data = q.isSuccess && !q.isError ? q.data ?? null : null;
  if (!resultsSettingShows(golfers, resultsPublic) || !data || !data.visible) return null;
  const value = optimistic ?? data.levels_public; const business = 'businessId' in target; const off = resultsPublic === false;
  const change = async () => {
    if (busy || off) return;
    const previous = value; setOptimistic(!previous); setBusy(true);
    try {
      const result = await setCoachLevelsPublic(!previous, target);
      if (!result) throw new Error('invalid_visibility_response');
      setOptimistic(result.levels_public); await invalidate();
    } catch { setOptimistic(previous); toast.error('Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className={`coach109-setting coach123-setting${off ? ' coach123-setting-off' : ''}`} data-coach-levels-setting><div><b>{c123('switchTitle')}</b><span>{off ? c123('switchResultsHidden') : value ? c123('switchOn') : c123(business ? 'switchOffBusiness' : 'switchOff')}</span></div><button type="button" role="switch" className="coach109-switch" aria-label={c123('switchTitle')} aria-checked={value} aria-disabled={off ? 'true' : undefined} disabled={busy || off} onClick={() => void change()}><i aria-hidden /></button></div>;
}
