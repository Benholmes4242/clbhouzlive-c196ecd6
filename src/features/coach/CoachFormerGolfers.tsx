/** Brief 122: owner-only former rows are the server's latest spells; add-back passes their original start and current official index unchanged. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CoachGolfers, CoachReadTarget, FormerGolfer } from './contracts';
import { formatCoachChange } from './contracts';
import { coachChangeTone } from './coaching108Rules';
import { durationShort, shortMonth } from './coachPeriodRules';
import { c122 } from './coach122Copy';
import { CoachPanel, CoachIdentity } from './coach122Ui';
import { AddGolferSheet } from './AddGolferSheet';

export function FormerGolferSheet({ golfer, target, viewerId, golfers, onClose }: { golfer: FormerGolfer; target: CoachReadTarget; viewerId: string; golfers: CoachGolfers | null; onClose: () => void }) {
  const navigate = useNavigate(); const [adding, setAdding] = useState(false);
  if (adding) return <AddGolferSheet target={target} viewerId={viewerId} golfers={golfers} initialFormer={golfer} onClose={onClose} />;
  return <CoachPanel onClose={onClose} label="coach122-former-title"><div data-coach-former-sheet><div className="coach109-who"><CoachIdentity size={44} name={golfer.display_name} photo={golfer.profile_photo_url} /><div><b id="coach122-former-title">{golfer.display_name}</b><span>{c122('formerWho', { period: `${shortMonth(golfer.started_at)} – ${shortMonth(golfer.ended_at)}` })}</span></div><em className={`coach-change-${coachChangeTone(golfer.change)}`}>{golfer.change == null ? '—' : formatCoachChange(golfer.change)}</em></div><button type="button" className="coach109-sheet-row" data-coach-add-back onClick={() => setAdding(true)}>{c122('addBack')}<small>›</small></button><button type="button" className="coach109-sheet-row" data-coach-former-view onClick={() => { onClose(); navigate(`/profile/${golfer.user_id}`); }}>{c122('viewProfile')}<small>›</small></button></div></CoachPanel>;
}
export function CoachFormerGolfers({ golfers, target, viewerId }: { golfers: CoachGolfers | null; target: CoachReadTarget; viewerId: string }) {
  const [all, setAll] = useState(false); const [selected, setSelected] = useState<FormerGolfer | null>(null); const rows = golfers?.former_list ?? [];
  if (!rows.length) return null;
  const row = (g: FormerGolfer) => <button type="button" key={g.link_id} className="coach108-list-row" data-coach-former-golfer={g.user_id} onClick={() => { setAll(false); setSelected(g); }}><CoachIdentity size={34} name={g.display_name} photo={g.profile_photo_url} /><span className="coach108-list-name"><b>{g.display_name}</b><small>{shortMonth(g.started_at)} – {shortMonth(g.ended_at)} · {durationShort(g.started_at, new Date(g.ended_at))}</small></span><em className={`coach-change-${coachChangeTone(g.change)}`}>{g.change == null ? '—' : formatCoachChange(g.change)}</em></button>;
  return <><div className="coach108-list coach-card" data-coach-former-golfers><div className="coach108-list-head"><span>{c122('formerHead')}</span><span>{rows.length}</span></div>{rows.slice(0, 3).map(row)}{rows.length > 3 && <button type="button" className="coach108-see-all" data-coach-former-all onClick={() => setAll(true)}>{c122('seeAll', { n: rows.length })}</button>}<p className="coach113-foot">{c122('formerFoot')}</p></div>{all && <CoachPanel onClose={() => setAll(false)} tall label="coach122-former-all-title"><h3 id="coach122-former-all-title">{c122('formerHead')}</h3>{rows.map(row)}</CoachPanel>}{selected && <FormerGolferSheet golfer={selected} target={target} viewerId={viewerId} golfers={golfers} onClose={() => setSelected(null)} />}</>;
}
