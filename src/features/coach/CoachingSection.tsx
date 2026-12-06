/** Brief 108: one results card and owner block for teaching pros and coaching businesses.
 * Reads fail independently; confirmed names are coach-side only, never reconstructed from counts.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { formatHcp } from '@/lib/formatHcp';
import { toast } from '@/lib/toast';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { useCoachResults, useCoachGolfers, useMyCoach, useMyCoachRequests, useInvalidateCoach, cancelCoachRequest } from './hooks';
import { coachDate, coachTargetParts, formatCoachChange, type CoachReadTarget, type CoachResults, type CoachGolfers, type CoachGolfer, type CoachGolferRequest } from './contracts';
import { coachChartPoints, coachChangeTone, coachMeasured, coachingTitle, coachingLead, coachVoice, coachRelationship } from './coaching108Rules';
import { CoachNamingFlow, CoachSteps, CoachRequestActions } from './CoachSheets';
import { AddGolferSheet } from './AddGolferSheet';
import './coach.css';

export function CoachResultsChart({ months }: { months: NonNullable<CoachResults['months']> }) {
  if (months.length < 2) return null;
  const points = coachChartPoints(months); const first = points[0]; const last = points[points.length - 1];
  if (!first || !last) return null;
  return <div className="coach-chart" data-coach-chart><div className="coach-chart-label">Average handicap, months since naming them</div><svg viewBox="0 0 332 110" role="img" aria-label="Average handicap, months since naming them">{[24, 56, 88].map(y => <line key={y} x1={0} x2={332} y1={y} y2={y} />)}<path data-coach-line d={points.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ')} />{[first, last].map((p, i) => <g key={`${p.m}-${i}`}><circle cx={p.x} cy={p.y} r={3.5} /><text data-coach-chart-label={i === 0 ? 'first' : 'last'} x={i === 0 ? p.x : p.x + 9} y={i === 0 ? Math.max(11, p.y - 10) : p.y + 4} textAnchor={i === 0 ? 'start' : 'start'}>{formatHcp(p.avg)}</text></g>)}</svg><div className="coach-axis">{[0, 3, 6, 9, 12].map(m => <span key={m} data-coach-axis={m}>{m === 0 ? 'Start' : m === 12 ? '12 months' : m}</span>)}</div></div>;
}
export function CoachHowSheet({ onClose }: { onClose: () => void }) {
  return <BottomSheet open onClose={onClose} scrollBody><div className="coach-sheet" data-coach-results-explanation><h2>How these results work</h2><CoachSteps /></div></BottomSheet>;
}
export function CoachResultsCard({ results, name, own = false }: { results: CoachResults; name: string; own?: boolean }) {
  const [how, setHow] = useState(false);
  if (!coachMeasured(results) || results.avg_change == null) return null;
  return <><div className="coach108-results coach-card" data-coach-results><div className="coach-big"><b data-coach-average className={`coach-change-${coachChangeTone(results.avg_change)}`}>{formatCoachChange(results.avg_change)}</b><span>average change in handicap since golfers named {own ? 'you' : name} as their coach</span></div><div className="coach-split">{(['down', 'level', 'up'] as const).map(k => (results[k] ?? 0) > 0 && <i key={k} data-coach-split={k} className={`coach-${k}`} style={{ width: `${((results[k] ?? 0) / results.n) * 100}%` }} />)}</div><div className="coach-legend">{(['down', 'level', 'up'] as const).map(k => <span key={k}><i className={`coach-${k}`} /><b>{results[k] ?? 0}</b> {k === 'level' ? 'within 0.5' : k}</span>)}</div><CoachResultsChart months={results.months ?? []} />{!own && <p className="coach-foot" data-coach-visitor-foot>From official handicaps, from the day each golfer named them. Only golfers the coach has confirmed count.</p>}<Button variant="ghost" className="coach-link" data-coach-results-how onClick={() => setHow(true)}>How these results work <span aria-hidden>›</span></Button></div>{how && <CoachHowSheet onClose={() => setHow(false)} />}</>;
}
function GolferAvatar({ golfer }: { golfer: Pick<CoachGolfer, 'display_name' | 'profile_photo_url'> }) {
  return <span className="coach108-avatar">{golfer.profile_photo_url ? <img src={golfer.profile_photo_url} alt="" /> : getInitialsFromName(golfer.display_name)}</span>;
}
function GolferRow({ golfer }: { golfer: CoachGolfer }) {
  const navigate = useNavigate();
  return <Button variant="ghost" className="coach108-list-row" data-coach-golfer={golfer.user_id} onClick={() => navigate(`/profile/${golfer.user_id}`)}><GolferAvatar golfer={golfer} /><span className="coach108-list-name"><b><InlineProMemberName userId={golfer.user_id}>{golfer.display_name}</InlineProMemberName></b><small>Since {coachDate(golfer.started_at)}</small></span><em className={golfer.change == null ? 'coach108-next' : `coach-change-${coachChangeTone(golfer.change)}`}>{golfer.change == null ? 'Next round' : Math.abs(golfer.change) < .05 ? 'Level' : formatCoachChange(golfer.change)}</em></Button>;
}
export function CoachOwnerBlock({ results, golfers, target, viewerId }: { results: CoachResults | null; golfers: CoachGolfers | null; target: CoachReadTarget; viewerId: string }) {
  const [all, setAll] = useState(false); const [add, setAdd] = useState(false); const [how, setHow] = useState(false);
  const [invite, setInvite] = useState<CoachGolferRequest | null>(null); const [busy, setBusy] = useState(false);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const invalidate = useInvalidateCoach(viewerId); const { id } = coachTargetParts(target);
  const requests = (golfers?.requests ?? []).filter(g => !answered.has(g.link_id));
  const named = [...(golfers?.named ?? [])].sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at));
  const invites = (golfers?.invites ?? []).filter(g => !answered.has(g.link_id));
  const withdraw = async () => {
    if (!invite || busy) return; setBusy(true);
    try { await cancelCoachRequest(invite.link_id); setAnswered(old => new Set(old).add(invite.link_id)); setInvite(null); await invalidate(id ?? ''); }
    catch { toast.error('Something went wrong. Please try again.'); } finally { setBusy(false); }
  };
  return <>{requests.length > 0 && <div className="coach108-list coach-card" data-coach-waiting><div className="coach108-list-head"><span>Waiting for you</span><span>{requests.length}</span></div>{requests.map(g => <div key={g.link_id} className="coach108-list-row coach108-request-row"><GolferAvatar golfer={g} /><span className="coach108-list-name"><b>{g.display_name}</b><small>{new Date(g.requested_at).toDateString() === new Date().toDateString() ? 'Named you today' : `Named you on ${coachDate(g.requested_at)}`}</small></span><CoachRequestActions linkId={g.link_id} viewerId={viewerId} coachId={id} onSettled={() => setAnswered(old => new Set(old).add(g.link_id))} /></div>)}</div>}{results && <CoachResultsCard results={results} name="you" own />}{(named.length > 0 || invites.length > 0) && <><div className="coach108-list coach-card" data-coach-golfers><div className="coach108-list-head"><span>Your golfers</span><span>{golfers?.active}</span></div>{named.slice(0, 4).map(g => <GolferRow key={g.user_id} golfer={g} />)}{named.length > 4 && <Button variant="ghost" className="coach108-see-all" data-coach-see-all onClick={() => setAll(true)}>See all {golfers?.active} ›</Button>}{invites.map(g => <Button key={g.link_id} variant="ghost" className="coach108-list-row" data-coach-sent-invite={g.link_id} onClick={() => setInvite(g)}><GolferAvatar golfer={g} /><span className="coach108-list-name"><b>{g.display_name}</b></span><em className="coach108-next">Invited</em></Button>)}</div><p className="coach108-only">Only you see names. Visitors see the results, never who.</p></>}<div className="coach108-action-row"><Button className="coach-action" data-coach-add onClick={() => setAdd(true)}>Add a golfer</Button><Button variant="ghost" className="coach-link" onClick={() => setHow(true)}>How it works</Button></div>{all && <BottomSheet open onClose={() => setAll(false)} scrollBody style={{ height: '75dvh' }}><div className="coach-sheet"><h2>Your golfers</h2>{named.map(g => <GolferRow key={g.user_id} golfer={g} />)}</div></BottomSheet>}{add && <AddGolferSheet target={target} viewerId={viewerId} golfers={golfers} onClose={() => setAdd(false)} />}{how && <CoachHowSheet onClose={() => setHow(false)} />}{invite && <BottomSheet open onClose={() => setInvite(null)} scrollBody><div className="coach-sheet"><h2>{invite.display_name}</h2><Button variant="ghost" className="coach-link" data-coach-withdraw disabled={busy} onClick={() => void withdraw()}>Withdraw invitation</Button></div></BottomSheet>}</>;
}
export function CoachingSection({ target, name, gender, viewerId, isSelf }: { target: CoachReadTarget; name: string; gender?: string | null; viewerId?: string; isSelf: boolean }) {
  const q = useCoachResults(target, viewerId); const golfersQ = useCoachGolfers(target, viewerId, isSelf);
  const mine = useMyCoach(viewerId, !isSelf); const requests = useMyCoachRequests(viewerId, !isSelf);
  const [naming, setNaming] = useState(false); const [how, setHow] = useState(false);
  const { id, kind } = coachTargetParts(target); const voice = coachVoice(name, gender, kind === 'business');
  if (!viewerId || !id) return null;
  if (q.isLoading) return <section className="coach108" data-coaching data-coach-loading aria-hidden="true"><div className="coach108-skeleton-head"><i /><i /><i /></div><div className="coach108-skeleton-card" /></section>;
  const r = q.isSuccess && !q.isError ? q.data ?? null : null;
  const golfers = golfersQ.isSuccess && !golfersQ.isError ? golfersQ.data ?? null : null;
  const relationshipReady = mine.isSuccess && !mine.isError && requests.isSuccess && !requests.isError;
  const relationship = coachRelationship(id, requests.isSuccess && !requests.isError ? requests.data ?? null : null, mine.isSuccess && !mine.isError ? mine.data ?? null : null);
  const noRelationship = relationshipReady && relationship.kind === 'none';
  const coach = relationship.kind === 'confirmed' ? relationship.coach : null;
  const request = relationship.kind === 'invite' || relationship.kind === 'pending' ? relationship.request : null;
  const namingTarget = { id, name, kind: kind === 'pro' ? 'pro' as const : 'business' as const };
  const changeSentence = !coach?.measured || coach.change == null ? 'Your progress shows after your next round.' : Math.abs(coach.change) < .05 ? "You're level since." : `You're ${coach.change < 0 ? 'down' : 'up'} ${Math.abs(coach.change).toFixed(1)} since.`;
  return <section className="coach108" data-coaching><Head86 kicker="Coaching" title={coachingTitle(r, voice.first, isSelf)} /><p className="coach108-lead">{coachingLead(r, voice, isSelf, golfers?.requests?.length ?? 0)}</p>{isSelf ? <CoachOwnerBlock results={r} golfers={golfers} target={target} viewerId={viewerId} /> : <>{request && <div className="coach108-relationship" data-coach-relationship={relationship.kind}><div className="coach108-kicker">{relationship.kind === 'invite' ? `${voice.first} invited you` : `Waiting for ${voice.first}`}</div><p>{relationship.kind === 'invite' ? `${voice.first} wants to add you as one of ${voice.his} golfers. Your progress counts from the day you confirm.` : `You named ${voice.first} as your coach on ${coachDate(request.requested_at)}. Once ${voice.he} ${voice.confirms}, your progress counts from that day.`}</p><CoachRequestActions linkId={request.link_id} viewerId={viewerId} coachId={id} cancel={relationship.kind === 'pending'} /></div>}{coach && <div className="coach108-relationship coach108-yours" data-coach-relationship="confirmed"><div className="coach108-kicker">Your coach</div><p>{voice.first} has been your coach since {new Date(coach.started_at).toLocaleDateString('en-GB', { month: 'long' })}.<br />{changeSentence}</p><div className="coach108-index-row">{[{ label: 'Then', value: formatHcp(coach.start_index) }, { label: 'Now', value: formatHcp(coach.current_index) }, { label: 'Change', value: coach.change == null ? '—' : formatCoachChange(coach.change), tone: coachChangeTone(coach.change) }].map(v => <div key={v.label}><b className={v.tone ? `coach-change-${v.tone}` : undefined}>{v.value}</b><span>{v.label}</span></div>)}</div></div>}{r && <CoachResultsCard results={r} name={voice.first} />}{noRelationship && (r && r.coached >= 1 ? <div className="coach108-invite" data-coach-invite><div><b>{mine.data ? `Switch your coach to ${voice.first}?` : `Coached by ${voice.first}?`}</b><span>Name {voice.him} as your coach. {voice.He} {voice.confirms}, then your handicap shows what {voice.his} coaching does.</span></div><Button className="coach-action" data-coach-invite-action onClick={() => setNaming(true)}>{mine.data ? 'Switch coach' : 'Name as my coach'}</Button></div> : <div className="coach108-action-row"><Button className="coach-action" data-coach-invite-action onClick={() => setNaming(true)}>{mine.data ? 'Switch coach' : 'Name as my coach'}</Button><Button variant="ghost" className="coach-link" onClick={() => setHow(true)}>How it works</Button></div>)}</>}{naming && <CoachNamingFlow business={namingTarget} current={mine.data ?? null} viewerId={viewerId} onClose={() => setNaming(false)} />}{how && <CoachHowSheet onClose={() => setHow(false)} />}</section>;
}