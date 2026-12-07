/** Brief 108: one results card and owner block for teaching pros and coaching businesses.
 * Reads fail independently; confirmed names are coach-side only, never reconstructed from counts.
 */
import { useState } from 'react';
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
import { CoachGolferSheet } from './CoachGolferSheet';
import { setCoachResultsPublic, useInvalidateCoachControls, cancelCoachDates } from './requestHooks';
import { ChangeDatesSheet, GolferDatesWaiting } from './CoachSheets';
import { CoachPeersCard } from './CoachPeersCard';
import { c121, datesPhrase121, rich121 } from './coach121Copy';
import { coachPeriodOf } from './readNormalization';
import { durationShort, durationWords, monthsBetween, monthLabel, rowStartLabel, shortMonth, startLabel, wasLabel, isMonth } from './coachPeriodRules';
import type { CoachDateChange } from './contracts';
import './coach.css';

/** Brief 113: step 3 or 6 draws years since each golfer started, positioned by month/12. */
export function CoachYearsChart({ months }: { months: NonNullable<CoachResults['months']> }) {
  const valid = months.filter(p => typeof p?.m === 'number' && typeof p?.avg === 'number' && Number.isFinite(p.m) && Number.isFinite(p.avg));
  if (valid.length < 2) return null;
  const years = Math.max(1, Math.ceil(Math.max(...valid.map(p => p.m)) / 12));
  const low = Math.min(...valid.map(p => p.avg)); const high = Math.max(...valid.map(p => p.avg));
  const points = valid.map(p => ({ ...p, x: 10 + (p.m / (years * 12)) * 310, y: 80 - ((p.avg - low) / (high - low || 1)) * 64 }));
  const first = points[0]; const last = points[points.length - 1];
  return <div className="coach-chart" data-coach-chart data-coach-chart-years={years}><div className="coach-chart-label">Average handicap, years since each started</div><svg viewBox="0 0 330 100" role="img" aria-label="Average handicap, years since each started">{[16, 48, 80].map(y => <line key={y} x1={0} x2={330} y1={y} y2={y} />)}<path data-coach-line d={points.map((p, i) => `${i ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} />{[first, last].map((p, i) => <g key={`${p.m}-${i}`}><circle cx={p.x} cy={p.y} r={3.5} /><text data-coach-chart-label={i === 0 ? 'first' : 'last'} x={i === 0 ? p.x : p.x + 9} y={i === 0 ? Math.max(7, p.y - 9) : p.y + 4} textAnchor="start">{formatHcp(p.avg)}</text></g>)}</svg><div className="coach113-axis">{Array.from({ length: years + 1 }, (_, y) => <span key={y} data-coach-axis={y * 12}>{y === 0 ? 'Start' : y === years ? `${y} ${y === 1 ? 'year' : 'years'}` : y}</span>)}</div></div>;
}
export function CoachResultsChart({ months, step }: { months: NonNullable<CoachResults['months']>; step?: number }) {
  if (typeof step === 'number' && step >= 3) return <CoachYearsChart months={months} />;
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
  /* Brief 113 copy applies to period-aware results (step present); older payloads keep 108 copy. */
  const periodResults = typeof results.step === 'number' && [1, 3, 6].includes(results.step);
  return <><div className="coach108-results coach-card" data-coach-results><div className="coach-big"><b data-coach-average className={`coach-change-${coachChangeTone(results.avg_change)}`}>{formatCoachChange(results.avg_change)}</b><span>{periodResults ? `average change in handicap over the time each golfer has been coached by ${own ? 'you' : name}` : `average change in handicap since golfers named ${own ? 'you' : name} as their coach`}</span></div><div className="coach-split">{(['down', 'level', 'up'] as const).map(k => (results[k] ?? 0) > 0 && <i key={k} data-coach-split={k} className={`coach-${k}`} style={{ width: `${((results[k] ?? 0) / results.n) * 100}%` }} />)}</div><div className="coach-legend">{(['down', 'level', 'up'] as const).map(k => <span key={k}><i className={`coach-${k}`} /><b>{results[k] ?? 0}</b> {k === 'level' ? 'within 0.5' : k}</span>)}</div><CoachResultsChart months={results.months ?? []} step={periodResults ? results.step : undefined} />{!own && <p className="coach-foot" data-coach-visitor-foot>{periodResults ? `From official handicaps, over the dates each golfer and ${name} confirmed, including past golfers. The earliest start is November 2020, when the World Handicap System began.` : 'From official handicaps, from the day each golfer named them. Only golfers the coach has confirmed count.'}</p>}<Button variant="ghost" className="coach-link" data-coach-results-how onClick={() => setHow(true)}>How these results work <span aria-hidden>›</span></Button></div>{how && <CoachHowSheet onClose={() => setHow(false)} />}</>;
}
function GolferAvatar({ golfer }: { golfer: Pick<CoachGolfer, 'display_name' | 'profile_photo_url'> }) {
  return <span className="coach108-avatar">{golfer.profile_photo_url ? <img src={golfer.profile_photo_url} alt="" /> : getInitialsFromName(golfer.display_name)}</span>;
}
function GolferRow({ golfer, onSelect }: { golfer: CoachGolfer; onSelect: () => void }) {
  return <button type="button" className="coach108-list-row" data-coach-golfer={golfer.user_id} onClick={onSelect}><GolferAvatar golfer={golfer} /><span className="coach108-list-name"><b><InlineProMemberName userId={golfer.user_id}>{golfer.display_name}</InlineProMemberName></b><small>{typeof golfer.period_set === 'boolean' && isMonth(golfer.started_at) ? `Since ${rowStartLabel(golfer.started_at, golfer.period_set)} · ${durationShort(golfer.started_at)}` : `Since ${coachDate(golfer.started_at)}`}</small>{golfer.proposed_by === 'coach' && isMonth(golfer.proposed_start) && <small className="coach121-owait" data-coach-owner-waiting>{c121('ownerWaiting', { first: coachVoice(golfer.display_name).first, period: datesPhrase121(golfer.proposed_start, isMonth(golfer.proposed_end) ? golfer.proposed_end : null, true) })}</small>}</span><em className={golfer.change == null ? 'coach108-next' : `coach-change-${coachChangeTone(golfer.change)}`}>{golfer.change == null ? 'Next round' : Math.abs(golfer.change) < .05 ? 'Level' : formatCoachChange(golfer.change)}</em></button>;
}
const ix = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? formatHcp(v) : null;
function RequestSub({ request }: { request: CoachGolferRequest }) {
  const a = ix(request.start_index), b = ix(request.end_index);
  if (request.past && isMonth(request.end)) return <span className="coach113-sub">Named you as a past coach, <em>{monthLabel(request.start)} to {monthLabel(request.end)}</em>.{a && b ? ` Index ${a} to ${b}.` : ''}</span>;
  return <span className="coach113-sub">Named you as their coach since <em>{monthLabel(request.start)}</em>.{a && b ? ` Index then ${a}, now ${b}.` : ''}</span>;
}
function DateChangeRow({ change, viewerId, coachId: target, onSettled }: { change: CoachDateChange; viewerId: string; coachId?: string; onSettled: () => void }) {
  const a = ix(change.start_index), b = ix(change.end_index);
  return <div className="coach113-req" data-coach-request="dates"><GolferAvatar golfer={change} /><div><b>{change.display_name}</b>{isMonth(change.end) ? <span className="coach113-sub" data-coach-date-change-end>{rich121(c121('rowDatesEnd', { start: monthLabel(change.start), end: monthLabel(change.end), was: wasLabel(change.was_start) }), 'em')}{a && b ? ` ${c121('indexRange', { a, b })}` : ''}</span> : <span className="coach113-sub">Changed when you started coaching them to <em>{monthLabel(change.start)}</em> (was {wasLabel(change.was_start)}).{a && b ? ` Index then ${a}, now ${b}.` : ''}</span>}<CoachRequestActions dates linkId={change.link_id} viewerId={viewerId} coachId={target} onSettled={onSettled} /></div></div>;
}
/** Brief 109: optional visibility and removal controls are shared by both owner entrypoints; only the server owns historical totals. */
export function CoachResultsVisibility({ golfers, target, onChange }: { golfers: CoachGolfers | null; target: CoachReadTarget; onChange?: (value: boolean) => void }) {
  const [optimistic, setOptimistic] = useState<boolean | null>(null); const [busy, setBusy] = useState(false);
  const invalidate = useInvalidateCoachControls(target);
  const publicValue = optimistic ?? (typeof golfers?.results_public === 'boolean' ? golfers.results_public : null);
  if (publicValue == null || !(golfers && (golfers.active >= 1 || golfers.named.length >= 1 || publicValue === false))) return null;
  const business = 'businessId' in target;
  const change = async () => {
    if (busy) return;
    const previous = publicValue; const next = !previous;
    setOptimistic(next); onChange?.(next); setBusy(true);
    try {
      const result = await setCoachResultsPublic(next, target);
      if (!result) throw new Error('invalid_visibility_response');
      setOptimistic(result.results_public); onChange?.(result.results_public); await invalidate();
    } catch { setOptimistic(previous); onChange?.(previous); toast.error('Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className="coach109-setting" data-coach-results-setting><div><b>{business ? 'Show our results on our page' : 'Show my results on my profile'}</b><span>{publicValue ? 'Visitors see your golfers’ average change. Names are never shown.' : business ? 'Hidden. Only your team can see your results; visitors see an invitation instead.' : 'Hidden. Only you can see your results; visitors see an invitation instead.'}</span></div><button type="button" role="switch" className="coach109-switch" aria-label={business ? 'Show our results on our page' : 'Show my results on my profile'} aria-checked={publicValue} disabled={busy} onClick={() => void change()}><i aria-hidden /></button></div>;
}
export function CoachOwnerBlock({ results, golfers, target, viewerId, onPublicChange }: { results: CoachResults | null; golfers: CoachGolfers | null; target: CoachReadTarget; viewerId: string; onPublicChange?: (value: boolean) => void }) {
  const [all, setAll] = useState(false); const [add, setAdd] = useState(false); const [how, setHow] = useState(false);
  const [selectedGolferState, setSelectedGolfer] = useState<CoachGolfer | null>(null);
  const [invite, setInvite] = useState<CoachGolferRequest | null>(null); const [busy, setBusy] = useState(false);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const invalidate = useInvalidateCoach(viewerId); const { id } = coachTargetParts(target);
  const requests = (golfers?.requests ?? []).filter(g => !answered.has(g.link_id));
  /* Brief 113 rows arrive server-sorted oldest start first; legacy rows keep the newest-first sort. */
  const rawNamed = golfers?.named ?? [];
  const named = rawNamed.some(g => typeof g.period_set === 'boolean') ? rawNamed : [...rawNamed].sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at));
  const dateChanges = (golfers?.date_changes ?? []).filter(g => !answered.has(g.link_id));
  /* Brief 121: the open golfer sheet follows the refreshed row, so a cancelled or sent change shows at once. */
  const selectedGolfer = selectedGolferState ? rawNamed.find(g => g.user_id === selectedGolferState.user_id) ?? selectedGolferState : null;
  const selectedChange = selectedGolfer ? dateChanges.find(c => c.user_id === selectedGolfer.user_id) ?? null : null;
  const waiting = [...requests.map(g => ({ kind: 'request' as const, at: g.requested_at, g })), ...dateChanges.map(g => ({ kind: 'dates' as const, at: g.proposed_at, g }))].sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
  const former = typeof golfers?.former === 'number' ? golfers.former : 0;
  const invites = (golfers?.invites ?? []).filter(g => !answered.has(g.link_id));
  const withdraw = async () => {
    if (!invite || busy) return; setBusy(true);
    try { await cancelCoachRequest(invite.link_id); setAnswered(old => new Set(old).add(invite.link_id)); setInvite(null); await invalidate(id ?? ''); }
    catch { toast.error('Something went wrong. Please try again.'); } finally { setBusy(false); }
  };
  return <>{waiting.length > 0 && <div className="coach108-list coach-card" data-coach-waiting><div className="coach108-list-head"><span>Waiting for you</span><span>{waiting.length}</span></div>{waiting.map(w => w.kind === 'dates' ? <DateChangeRow key={`d-${w.g.link_id}`} change={w.g} viewerId={viewerId} coachId={id} onSettled={() => setAnswered(old => new Set(old).add(w.g.link_id))} /> : isMonth(w.g.start) ? <div key={w.g.link_id} className="coach113-req" data-coach-request={w.g.past ? 'past' : 'new'}><GolferAvatar golfer={w.g} /><div><b>{w.g.display_name}</b><RequestSub request={w.g} /><CoachRequestActions periods linkId={w.g.link_id} viewerId={viewerId} coachId={id} onSettled={() => setAnswered(old => new Set(old).add(w.g.link_id))} /></div></div> : <div key={w.g.link_id} className="coach108-list-row coach108-request-row"><GolferAvatar golfer={w.g} /><span className="coach108-list-name"><b>{w.g.display_name}</b><small>{new Date(w.g.requested_at).toDateString() === new Date().toDateString() ? 'Named you today' : `Named you on ${coachDate(w.g.requested_at)}`}</small></span><CoachRequestActions linkId={w.g.link_id} viewerId={viewerId} coachId={id} onSettled={() => setAnswered(old => new Set(old).add(w.g.link_id))} /></div>)}{waiting.some(w => w.kind === 'dates' || isMonth(w.g.start)) && <p className="coach113-foot" data-coach-waiting-foot>Only confirm dates you know are right. Declining is quiet; they can send it again.</p>}</div>}{results && <CoachResultsCard results={results} name="you" own />}{(named.length > 0 || invites.length > 0) && <><div className="coach108-list coach-card" data-coach-golfers><div className="coach108-list-head"><span>Your golfers</span><span>{golfers?.active}</span></div>{named.slice(0, 4).map(g => <GolferRow key={g.user_id} golfer={g} onSelect={() => { setAll(false); setSelectedGolfer(g); }} />)}{named.length > 4 && <Button variant="ghost" className="coach108-see-all" data-coach-see-all onClick={() => setAll(true)}>See all {golfers?.active} ›</Button>}{former >= 1 && <p className="coach113-former" data-coach-former>{former === 1 ? '1 former golfer still counts' : `${former} former golfers still count`} towards your results, over the dates they were with you.</p>}{invites.map(g => <Button key={g.link_id} variant="ghost" className="coach108-list-row" data-coach-sent-invite={g.link_id} onClick={() => setInvite(g)}><GolferAvatar golfer={g} /><span className="coach108-list-name"><b>{g.display_name}</b></span><em className="coach108-next">Invited</em></Button>)}</div><p className="coach108-only">Only you see names. Visitors see the results, never who.</p></>}<CoachResultsVisibility golfers={golfers} target={target} onChange={onPublicChange} /><div className="coach108-action-row"><Button className="coach-action" data-coach-add onClick={() => setAdd(true)}>Add a golfer</Button><Button variant="ghost" className="coach-link" onClick={() => setHow(true)}>How it works</Button></div>{all && <BottomSheet open onClose={() => setAll(false)} scrollBody style={{ height: '75dvh' }}><div className="coach-sheet"><h2>Your golfers</h2>{named.map(g => <GolferRow key={g.user_id} golfer={g} onSelect={() => { setAll(false); setSelectedGolfer(g); }} />)}</div></BottomSheet>}{selectedGolfer && <CoachGolferSheet golfer={selectedGolfer} dateChange={selectedChange} viewerId={viewerId} target={target} onClose={() => setSelectedGolfer(null)} />}{add && <AddGolferSheet target={target} viewerId={viewerId} golfers={golfers} onClose={() => setAdd(false)} />}{how && <CoachHowSheet onClose={() => setHow(false)} />}{invite && <BottomSheet open onClose={() => setInvite(null)} scrollBody><div className="coach-sheet"><h2>{invite.display_name}</h2><Button variant="ghost" className="coach-link" data-coach-withdraw disabled={busy} onClick={() => void withdraw()}>Withdraw invitation</Button></div></BottomSheet>}</>;
}
export function CoachingSection({ target, name, gender, viewerId, isSelf }: { target: CoachReadTarget; name: string; gender?: string | null; viewerId?: string; isSelf: boolean }) {
  const q = useCoachResults(target, viewerId); const golfersQ = useCoachGolfers(target, viewerId, isSelf);
  const mine = useMyCoach(viewerId, !isSelf); const requests = useMyCoachRequests(viewerId, !isSelf);
  const [naming, setNaming] = useState(false); const [how, setHow] = useState(false); const [dates, setDates] = useState(false); const [cancelling, setCancelling] = useState(false);
  const invalidateMine = useInvalidateCoach(viewerId);
  const [publicOverride, setPublicOverride] = useState<boolean | null>(null);
  const { id, kind } = coachTargetParts(target); const voice = coachVoice(name, gender, kind === 'business');
  /* Brief 113: guests see results too (viewer null cache); relationship and owner cards still need a viewer. */
  if (!id) return null;
  if (q.isLoading) return <section className="coach108" data-coaching data-coach-loading aria-hidden="true"><div className="coach108-skeleton-head"><i /><i /><i /></div><div className="coach108-skeleton-card" /></section>;
  const r = q.isSuccess && !q.isError ? q.data ?? null : null;
  const golfers = golfersQ.isSuccess && !golfersQ.isError ? golfersQ.data ?? null : null;
  const relationshipReady = mine.isSuccess && !mine.isError && requests.isSuccess && !requests.isError;
  const relationship = coachRelationship(id, requests.isSuccess && !requests.isError ? requests.data ?? null : null, mine.isSuccess && !mine.isError ? mine.data ?? null : null);
  const noRelationship = relationshipReady && relationship.kind === 'none';
  const coach = relationship.kind === 'confirmed' ? relationship.coach : null;
  const request = relationship.kind === 'invite' || relationship.kind === 'pending' ? relationship.request : null;
  const namingTarget = { id, name, kind: kind === 'pro' ? 'pro' as const : 'business' as const };
  const period = coach ? coachPeriodOf(coach) : null;
  const cancelDates = async () => {
    if (!coach || cancelling) return; setCancelling(true);
    try { await cancelCoachDates(coach.link_id); await invalidateMine(id); }
    catch { toast.error('Something went wrong. Please try again.'); } finally { setCancelling(false); }
  };
  const changeSentence = !coach?.measured || coach.change == null ? 'Your progress shows after your next round.' : Math.abs(coach.change) < .05 ? "You're level since." : `You're ${coach.change < 0 ? 'down' : 'up'} ${Math.abs(coach.change).toFixed(1)} since.`;
  return <section className="coach108" data-coaching><Head86 kicker="Coaching" title={coachingTitle(r, voice.first, isSelf)} /><p className="coach108-lead">{coachingLead(r, voice, isSelf, (golfers?.requests?.length ?? 0) + (golfers?.date_changes?.length ?? 0), publicOverride ?? (typeof golfers?.results_public === 'boolean' ? golfers.results_public : null), typeof golfers?.former === 'number' ? golfers.former : 0)}</p>{!viewerId ? (r && <CoachResultsCard results={r} name={voice.first} />) : isSelf ? <CoachOwnerBlock results={r} golfers={golfers} target={target} viewerId={viewerId} onPublicChange={setPublicOverride} /> : <>{request && <div className="coach108-relationship" data-coach-relationship={relationship.kind}><div className="coach108-kicker">{relationship.kind === 'invite' ? `${voice.first} invited you` : `Waiting for ${voice.first}`}</div><p>{relationship.kind === 'invite' ? (isMonth(request.start) ? `${voice.first} wants to add you as one of ${voice.his} golfers, ${isMonth(request.end) ? `${shortMonth(request.start)} to ${shortMonth(request.end)}` : `since ${monthLabel(request.start)}`}.` : `${voice.first} wants to add you as one of ${voice.his} golfers. Your progress counts from the day you confirm.`) : `You named ${voice.first} as your coach on ${coachDate(request.requested_at)}. Once ${voice.he} ${voice.confirms}, your progress counts from that day.`}</p><CoachRequestActions linkId={request.link_id} viewerId={viewerId} coachId={id} cancel={relationship.kind === 'pending'} /></div>}{coach && period && period.proposedStart && period.proposedBy === 'coach' ? <GolferDatesWaiting coach={coach} viewerId={viewerId} variant="box" gender={kind === 'business' ? null : gender} first={voice.first} /> : coach && period && period.proposedStart && period.proposedBy === 'golfer' ? <div className="coach108-relationship coach113-waiting" data-coach-relationship="dates-waiting"><div className="coach108-kicker">Waiting for {voice.first}</div>{period.proposedEnd ? <p data-coach-own-end>{rich121(c121('ownEnd', { start: monthLabel(period.proposedStart), end: monthLabel(period.proposedEnd), first: voice.first, confirms: voice.confirms }))}</p> : <p>You changed your start to <b>{monthLabel(period.proposedStart)}</b>. Until {voice.first} {voice.confirms} it, your progress counts from <b>{startLabel(coach.started_at, period.periodSet)}</b>.</p>}<button type="button" className="coach113-plain" data-coach-cancel-dates disabled={cancelling} onClick={() => void cancelDates()}>Cancel change</button></div> : coach && <div className="coach108-relationship coach108-yours" data-coach-relationship="confirmed"><div className="coach108-kicker">Your coach</div>{period?.periodSet ? <p data-coach-period-copy>{voice.first} has coached you since <b>{monthLabel(coach.started_at)}</b>, {durationWords(monthsBetween(coach.started_at))}. {!coach.measured || coach.change == null ? 'Your progress shows after your next round.' : Math.abs(coach.change) < .05 ? <>You're level since.</> : <>You're {coach.change < 0 ? 'down' : 'up'} <b>{Math.abs(coach.change).toFixed(1)}</b> since.</>}</p> : <p>{voice.first} has been your coach since {new Date(coach.started_at).toLocaleDateString('en-GB', { month: 'long' })}.<br />{changeSentence}</p>}<div className="coach108-index-row">{[{ label: period?.periodSet ? shortMonth(coach.started_at) : 'Then', value: formatHcp(coach.start_index) }, { label: 'Now', value: formatHcp(coach.current_index) }, { label: 'Change', value: coach.change == null ? '—' : formatCoachChange(coach.change), tone: coachChangeTone(coach.change) }].map(v => <div key={v.label}><b className={v.tone ? `coach-change-${v.tone}` : undefined}>{v.value}</b><span>{v.label}</span></div>)}</div>{period && !period.periodSet && !period.proposedStart && typeof coach.period_set === 'boolean' && <div className="coach113-prompt" data-coach-set-start><b>Coached by {voice.first} for longer?</b><span>Set when {voice.he} started, back to November 2020, and your results cover the whole time once {voice.he} {voice.confirms}.</span><button type="button" className="coach113-white" data-coach-set-start-action onClick={() => setDates(true)}>Set when you started</button></div>}</div>}{coach && <CoachPeersCard target={target} viewerId={viewerId} first={voice.first} business={kind === 'business'} />}{r && <CoachResultsCard results={r} name={voice.first} />}{noRelationship && (r && r.hidden !== true && r.coached >= 1 ? <div className="coach108-invite" data-coach-invite><div><b>{mine.data ? `Switch your coach to ${voice.first}?` : `Coached by ${voice.first}?`}</b><span>Name {voice.him} as your coach. {voice.He} {voice.confirms}, then your handicap shows what {voice.his} coaching does.</span></div><Button className="coach-action" data-coach-invite-action onClick={() => setNaming(true)}>{mine.data ? 'Switch coach' : 'Name as my coach'}</Button></div> : <div className="coach108-action-row"><Button className="coach-action" data-coach-invite-action onClick={() => setNaming(true)}>{mine.data ? 'Switch coach' : 'Name as my coach'}</Button><Button variant="ghost" className="coach-link" onClick={() => setHow(true)}>How it works</Button></div>)}</>}{naming && <CoachNamingFlow business={namingTarget} current={mine.data ?? null} viewerId={viewerId} onClose={() => setNaming(false)} />}{how && <CoachHowSheet onClose={() => setHow(false)} />}{dates && coach && viewerId && <ChangeDatesSheet coach={coach} viewerId={viewerId} first={voice.first} gender={kind === 'business' ? null : gender} onClose={() => setDates(false)} />}</section>;
}