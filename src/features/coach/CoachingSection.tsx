/** Brief 108: one results card and owner block for teaching pros and coaching businesses.
 * Reads fail independently; confirmed names are coach-side only, never reconstructed from counts.
 */
import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { formatHcp } from '@/lib/formatHcp';
import { toast } from '@/lib/toast';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { useCoachResults, useCoachGolfers, useMyCoach, useMyPastCoaches, useMyCoachRequests, useInvalidateCoach, cancelCoachRequest } from './hooks';
import { coachDate, coachTargetParts, formatCoachChange, type CoachReadTarget, type CoachResults, type CoachGolfers, type CoachGolfer, type CoachGolferRequest } from './contracts';
import { coachChartPoints, coachChangeTone, coachMeasured, coachingTitle, coachingLead, coachVoice, coachRelationship } from './coaching108Rules';
import { CoachNamingFlow, CoachSteps, CoachRequestActions } from './CoachSheets';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';
import { formerPreviewOf } from './coachingStates122Rules';
import { c122, COPY122 } from './coach122Copy';
import { CoachPanel, CoachIdentity } from './coach122Ui';
import { CoachFormerGolfers } from './CoachFormerGolfers';
import { AddGolferSheet } from './AddGolferSheet';
import { CoachGolferSheet } from './CoachGolferSheet';
import { setCoachResultsPublic, useInvalidateCoachControls, cancelCoachDates } from './requestHooks';
import { ChangeDatesSheet, GolferDatesWaiting } from './CoachSheets';
import { CoachPeersCard } from './CoachPeersCard';
import { c121, datesPhrase121, rich121 } from './coach121Copy';
import { coachPeriodOf } from './readNormalization';
import { coachErrorCode, coachErrorCopy, coachErrorNeedsRefresh, durationShort, durationWords, monthsBetween, monthLabel, rowStartLabel, shortMonth, startLabel, wasLabel, isMonth } from './coachPeriodRules';
import type { CoachDateChange, PastCoach } from './contracts';
import { CoachLevelsCard, CoachLevelsVisibility } from './CoachLevelsCard';
import { resultsSettingShows } from './coachLevels123Rules';
export { resultsSettingShows } from './coachLevels123Rules';
import { CoachRequestAnswers, SuggestionWaitingCard, c141, golferSuggestionToast } from './coachSuggest141';
import { IndexPreview } from './CoachSheets';
import { resultsCardShows, resultsStrip } from './coachPage273Rules';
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
export function CoachHowSheet({ onClose, name = 'this coach', own = false, business = false, gender, mode = 'results' }: { onClose: () => void; name?: string; own?: boolean; business?: boolean; gender?: string | null; mode?: 'results' | 'owner' | 'visitor' }) {
  const v = coachVoice(name, gender, business); const coach = mode === 'owner';
  return <CoachPanel onClose={onClose} label="coach122-how-title"><div data-coach-results-explanation data-coach-how-mode={mode}><h3 id="coach122-how-title">{c122(coach ? 'howCoachTitle' : 'howResultsTitle')}</h3>{mode === 'visitor' ? <CoachSteps coach={name} /> : <div className="coach-steps">{(coach ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]).map(n => {
    const prefix = coach ? 'howCoach' : 'howResults'; const title = `${prefix}${n}Title` as keyof typeof COPY122; const body = `${prefix}${n}Body` as keyof typeof COPY122;
    return <div className="coach-step" key={n} data-coach-how-step={n}><span>{n}</span><p><b>{c122(title)}</b><span>{coach && business && (n === 4 || n === 5) ? c122(n === 4 ? 'howCoach4Business' : 'howCoach5Business') : !coach && own && n === 1 ? c122('howResults1Own') : c122(body, { first: v.first, he: v.he, confirms: v.confirms, adds: v.he === 'they' ? 'add' : 'adds' })}</span></p></div>;
  })}</div>}<button type="button" className="coach109-cancel" onClick={onClose}>{c122('close')}</button></div></CoachPanel>;
}
export function CoachResultsCard({ results, name, own = false }: { results: CoachResults; name: string; own?: boolean }) {
  const [how, setHow] = useState(false);
  if (!coachMeasured(results) || results.avg_change == null) return null;
  const strip = resultsStrip(results, own);
  /* Brief 113 copy applies to period-aware results (step present); older payloads keep 108 copy. */
  const periodResults = typeof results.step === 'number' && [1, 3, 6].includes(results.step);
  return <><div className="coach108-results coach-card" data-coach-results><div className="coach-big"><b data-coach-average className={`coach-change-${coachChangeTone(results.avg_change)}`}>{formatCoachChange(results.avg_change)}</b><span>{results.coached === 0 ? c122('formerAverage', { name: own ? 'you' : name }) : periodResults ? `average change in handicap over the time each golfer has been coached by ${own ? 'you' : name}` : `average change in handicap since golfers named ${own ? 'you' : name} as their coach`}</span></div>{strip && <div className="coach-strip" data-coach-strip>{strip.golfers > 0 ? <span data-coach-strip-golfers><b>{strip.golfers}</b> {strip.golfersWord}{strip.now != null && <>, <b>{strip.now}</b> now</>}</span> : <span />}{strip.time && <span data-coach-strip-time><b>{strip.time}</b> {strip.timeWord}</span>}</div>}<div className="coach-split">{(['down', 'level', 'up'] as const).map(k => (results[k] ?? 0) > 0 && <i key={k} data-coach-split={k} className={`coach-${k}`} style={{ width: `${((results[k] ?? 0) / results.n) * 100}%` }} />)}</div><div className="coach-legend">{(['down', 'level', 'up'] as const).map(k => <span key={k}><i className={`coach-${k}`} /><b>{results[k] ?? 0}</b> {k === 'level' ? 'within 0.5' : k}</span>)}</div><CoachResultsChart months={results.months ?? []} step={periodResults ? results.step : undefined} />{!own && <p className="coach-foot" data-coach-visitor-foot>{periodResults ? `From official handicaps, over the dates each golfer and ${name} confirmed, including past golfers. The earliest start is November 2020, when the World Handicap System began.` : 'From official handicaps, from the day each golfer named them. Only golfers the coach has confirmed count.'}</p>}<Button variant="ghost" className="coach-link" data-coach-results-how onClick={() => setHow(true)}>How these results work <span aria-hidden>›</span></Button></div>{how && <CoachHowSheet name={name} own={own} onClose={() => setHow(false)} />}</>;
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
  if (request.reopen && isMonth(request.start)) return <span className="coach113-sub">{c122('activityReopenRequest', { name: request.display_name, month: monthLabel(request.start) })}</span>;
  if (request.past && isMonth(request.end)) return <span className="coach113-sub">Named you as a past coach, <em>{monthLabel(request.start)} to {monthLabel(request.end)}</em>.{a && b ? ` Index ${a} to ${b}.` : ''}</span>;
  return <span className="coach113-sub">Named you as their coach since <em>{monthLabel(request.start)}</em>.{a && b ? ` Index then ${a}, now ${b}.` : ''}</span>;
}
function DateChangeRow({ change, viewerId, coachId: target, onSettled }: { change: CoachDateChange; viewerId: string; coachId?: string; onSettled: () => void }) {
  const a = ix(change.start_index), b = ix(change.end_index);
  return <div className="coach113-req" data-coach-request="dates"><GolferAvatar golfer={change} /><div><b>{change.display_name}</b>{isMonth(change.end) ? <span className="coach113-sub" data-coach-date-change-end>{rich121(c121('rowDatesEnd', { start: monthLabel(change.start), end: monthLabel(change.end), was: wasLabel(change.was_start) }), 'em')}{a && b ? ` ${c121('indexRange', { a, b })}` : ''}</span> : <span className="coach113-sub">Changed when you started coaching them to <em>{monthLabel(change.start)}</em> (was {wasLabel(change.was_start)}).{a && b ? ` Index then ${a}, now ${b}.` : ''}</span>}<CoachRequestActions dates errorSide="coach" overlapName={change.display_name} start={change.start} linkId={change.link_id} viewerId={viewerId} coachId={target} onSettled={onSettled} /></div></div>;
}
/** Brief 109: optional visibility and removal controls are shared by both owner entrypoints; only the server owns historical totals. */
export function CoachResultsVisibility({ golfers, target, onChange }: { golfers: CoachGolfers | null; target: CoachReadTarget; onChange?: (value: boolean) => void }) {
  const [optimistic, setOptimistic] = useState<boolean | null>(null); const [busy, setBusy] = useState(false);
  const invalidate = useInvalidateCoachControls(target);
  const publicValue = optimistic ?? (typeof golfers?.results_public === 'boolean' ? golfers.results_public : null);
  if (!resultsSettingShows(golfers, publicValue)) return null;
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
  const navigate = useNavigate();
  const [all, setAll] = useState(false); const [add, setAdd] = useState(false); const [how, setHow] = useState(false);
  const [selectedGolferState, setSelectedGolfer] = useState<CoachGolfer | null>(null);
  const [invite, setInvite] = useState<CoachGolferRequest | null>(null); const [busy, setBusy] = useState(false);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  /* Brief 123: the live results value greys the levels switch the moment results turn off. */
  const [liveResults, setLiveResults] = useState<boolean | null>(null);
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
  const allInvites = (golfers?.invites ?? []).filter(g => !answered.has(g.link_id));
  /* Brief 141: a suggestion is the coach's offer on the golfer's request; it waits in its own card, not among Invited rows. */
  const suggestions = allInvites.filter(g => g.suggested === true && isMonth(g.start));
  const invites = allInvites.filter(g => !suggestions.includes(g));
  const withdraw = async () => {
    if (!invite || busy) return; setBusy(true);
    try { await cancelCoachRequest(invite.link_id); setAnswered(old => new Set(old).add(invite.link_id)); setInvite(null); await invalidate(id ?? ''); }
    catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, invite.display_name, { side: 'coach', month: invite.start ?? undefined })); if (coachErrorNeedsRefresh(code)) await invalidate(id ?? ''); } finally { setBusy(false); }
  };
  return <>{waiting.length > 0 && <div className="coach108-list coach-card" data-coach-waiting><div className="coach108-list-head"><span>Waiting for you</span><span>{waiting.length}</span></div>{waiting.map(w => w.kind === 'dates' ? <DateChangeRow key={`d-${w.g.link_id}`} change={w.g} viewerId={viewerId} coachId={id} onSettled={() => setAnswered(old => new Set(old).add(w.g.link_id))} /> : isMonth(w.g.start) ? <div key={w.g.link_id} className="coach113-req" data-coach-request={w.g.past ? 'past' : 'new'}><GolferAvatar golfer={w.g} /><div><b>{w.g.display_name}</b><RequestSub request={w.g} /><CoachRequestAnswers linkId={w.g.link_id} viewerId={viewerId} coachId={id} golferName={w.g.display_name} golferId={w.g.user_id} asked={w.g.start} askedEnd={w.g.past ? w.g.end : null} business={'businessId' in target} onSettled={() => setAnswered(old => new Set(old).add(w.g.link_id))} /></div></div> : <div key={w.g.link_id} className="coach108-list-row coach108-request-row"><GolferAvatar golfer={w.g} /><span className="coach108-list-name"><b>{w.g.display_name}</b><small>{new Date(w.g.requested_at).toDateString() === new Date().toDateString() ? 'Named you today' : `Named you on ${coachDate(w.g.requested_at)}`}</small></span><CoachRequestActions errorSide="coach" overlapName={w.g.display_name} start={w.g.start} linkId={w.g.link_id} viewerId={viewerId} coachId={id} onSettled={() => setAnswered(old => new Set(old).add(w.g.link_id))} /></div>)}{waiting.some(w => w.kind === 'dates' || isMonth(w.g.start)) && <p className="coach113-foot" data-coach-waiting-foot>Only confirm dates you know are right. Declining is quiet; they can send it again.</p>}</div>}{suggestions.map(g => <SuggestionWaitingCard key={`s-${g.link_id}`} invite={g} viewerId={viewerId} coachId={id} />)}{results && <><CoachResultsCard results={results} name="you" own /><CoachLevelsCard target={target} viewerId={viewerId} results={results} name="you" own business={'businessId' in target} /></>}{(named.length > 0 || invites.length > 0) && <><div className="coach108-list coach-card" data-coach-golfers><div className="coach108-list-head"><span>Your golfers</span><span>{golfers?.active}</span></div>{named.slice(0, 4).map(g => <GolferRow key={g.user_id} golfer={g} onSelect={() => { setAll(false); setSelectedGolfer(g); }} />)}{named.length > 4 && <Button variant="ghost" className="coach108-see-all" data-coach-see-all onClick={() => setAll(true)}>See all {golfers?.active} ›</Button>}{former >= 1 && <p className="coach113-former" data-coach-former>{former === 1 ? '1 former golfer still counts' : `${former} former golfers still count`} towards your results, over the dates they were with you.</p>}{invites.map(g => <Button key={g.link_id} variant="ghost" className="coach108-list-row" data-coach-sent-invite={g.link_id} onClick={() => setInvite(g)}><GolferAvatar golfer={g} /><span className="coach108-list-name"><b>{g.display_name}</b></span><em className="coach108-next">Invited</em></Button>)}</div><p className="coach108-only">Only you see names. Visitors see the results, never who.</p></>}<CoachFormerGolfers golfers={golfers} target={target} viewerId={viewerId} /><CoachResultsVisibility golfers={golfers} target={target} onChange={v => { setLiveResults(v); onPublicChange?.(v); }} /><CoachLevelsVisibility golfers={golfers} target={target} viewerId={viewerId} resultsPublic={liveResults ?? (typeof golfers?.results_public === 'boolean' ? golfers.results_public : null)} /><div className="coach108-action-row"><Button className="coach-action" data-coach-add onClick={() => setAdd(true)}>Add a golfer</Button><Button variant="ghost" className="coach-link" onClick={() => setHow(true)}>How it works</Button></div>{all && <CoachPanel tall onClose={() => setAll(false)} label="coach122-golfers-title"><h3 id="coach122-golfers-title">Your golfers</h3>{named.map(g => <GolferRow key={g.user_id} golfer={g} onSelect={() => { setAll(false); setSelectedGolfer(g); }} />)}</CoachPanel>}{selectedGolfer && <CoachGolferSheet golfer={selectedGolfer} dateChange={selectedChange} viewerId={viewerId} target={target} onClose={() => setSelectedGolfer(null)} />}{add && <AddGolferSheet target={target} viewerId={viewerId} golfers={golfers} onClose={() => setAdd(false)} />}{how && <CoachHowSheet mode="owner" own business={'businessId' in target} onClose={() => setHow(false)} />}{invite && <CoachPanel onClose={() => setInvite(null)} busy={busy} label="coach122-invite-title"><div className="coach109-who"><CoachIdentity size={44} name={invite.display_name} photo={invite.profile_photo_url} /><div><b id="coach122-invite-title">{invite.display_name}</b><span>{rich121(c122('invitedSince', { date: coachDate(invite.requested_at), month: monthLabel(invite.start) }))}</span></div><span className="coach122-status">{c122('waiting')}</span></div><button type="button" className="coach109-sheet-row" onClick={() => { const uid = invite.user_id; setInvite(null); navigate(`/profile/${uid}`); }}>{c122('viewProfile')}<small>›</small></button><button type="button" className="coach109-sheet-row" data-coach-withdraw disabled={busy} onClick={() => void withdraw()}>{c122('withdrawInvitation')}<small>›</small></button><p>{c122('expiry')}</p></CoachPanel>}</>;
}
export function CoachingSection({ target, name, gender, viewerId, isSelf, subtitle, category }: { target: CoachReadTarget; name: string; gender?: string | null; viewerId?: string; isSelf: boolean; subtitle?: string | null; category?: string | null }) {
  const q = useCoachResults(target, viewerId); const golfersQ = useCoachGolfers(target, viewerId, isSelf);
  const pastQ = useMyPastCoaches(viewerId, !isSelf);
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
  /* Brief 140: a failed relationship read never removes the action; it shows with a quiet retry, and a later request or invite replaces it. */
  const readFailed = mine.isError || requests.isError || pastQ.isError;
  const fallbackAction = readFailed && !request && !coach;
  const retryReads = () => { for (const r of [mine, requests, pastQ]) if (r.isError) void r.refetch(); };
  const formerSpell = noRelationship && pastQ.isSuccess && !pastQ.isError ? (pastQ.data ?? []).find(p => (p.business_id ?? p.coach_user_id) === id) ?? null : null;
  const namingTarget = { id, name, kind: kind === 'pro' ? 'pro' as const : 'business' as const, subtitle, category, golfers: r?.hidden === true ? null : r?.coached, avg_change: r?.hidden === true ? null : r?.avg_change, started_at: formerSpell?.started_at };
  const period = coach ? coachPeriodOf(coach) : null;
  const cancelDates = async () => {
    if (!coach || cancelling) return; setCancelling(true);
    try { await cancelCoachDates(coach.link_id); await invalidateMine(id); }
    catch (e) { const code = coachErrorCode(e); toast.error(coachErrorCopy(code, voice.first)); if (coachErrorNeedsRefresh(code)) await invalidateMine(id); } finally { setCancelling(false); }
  };
  const changeSentence = !coach?.measured || coach.change == null ? 'Your progress shows after your next round.' : Math.abs(coach.change) < .05 ? "You're level since." : `You're ${coach.change < 0 ? 'down' : 'up'} ${Math.abs(coach.change).toFixed(1)} since.`;
  /* Brief 273: the viewer's own relationship (or the invitation) is the foot of the starting-handicap card; with no such card it stands alone where it was. */
  const slotNodes = [(request && relationship.kind === 'invite' && request.suggested && isMonth(request.start) ? <div className="coach108-relationship coach121-waitcard" data-coach-relationship="suggested"><div className="coach108-kicker">{c141('waitingForYou')}</div><p data-coach-suggested-text>{rich121(c141('golferBox', { first: voice.first, start: monthLabel(request.start), asked: monthLabel(request.asked_start) }))}</p><IndexPreview viewerId={viewerId} start={request.start} end={isMonth(request.end) ? request.end : null} className="coach121-prev" /><CoachRequestActions periods confirmLabel={c141('confirmDates')} linkId={request.link_id} viewerId={viewerId} coachId={id} start={request.start} overlapName={voice.first} coachTarget={namingTarget} onSettled={status => toast.success(golferSuggestionToast(status, voice.first, request.start))} /></div> : request && <div className="coach108-relationship" data-coach-relationship={relationship.kind}><div className="coach108-kicker">{relationship.kind === 'invite' ? `${voice.first} invited you` : `Waiting for ${voice.first}`}</div><p>{relationship.kind === 'invite' ? rich121(c122(request.reopen ? 'inviteReopen' : 'invite', { name: voice.first, his: voice.his, dates: isMonth(request.start) ? `, ${isMonth(request.end) ? `**${shortMonth(request.start)} to ${shortMonth(request.end)}**` : `since **${monthLabel(request.start)}**`}` : '' })) : isMonth(request.start) ? rich121(c122(request.reopen ? 'pendingReopen' : 'pendingPage', { first: voice.first, month: monthLabel(request.start), he: voice.he, confirms: voice.confirms })) : `You named ${voice.first} as your coach on ${coachDate(request.requested_at)}. Once ${voice.he} ${voice.confirms}, your progress counts from that day.`}</p><CoachRequestActions periods linkId={request.link_id} viewerId={viewerId} coachId={id} start={request.start} overlapName={voice.first} coachTarget={namingTarget} cancel={relationship.kind === 'pending'} /></div>), (coach && period && period.proposedStart && period.proposedBy === 'coach' ? <GolferDatesWaiting coach={coach} viewerId={viewerId} variant="box" gender={kind === 'business' ? null : gender} first={voice.first} /> : coach && period && period.proposedStart && period.proposedBy === 'golfer' ? <div className="coach108-relationship coach113-waiting" data-coach-relationship="dates-waiting"><div className="coach108-kicker">Waiting for {voice.first}</div>{period.proposedEnd ? <p data-coach-own-end>{rich121(c121('ownEnd', { start: monthLabel(period.proposedStart), end: monthLabel(period.proposedEnd), first: voice.first, confirms: voice.confirms }))}</p> : <p>You changed your start to <b>{monthLabel(period.proposedStart)}</b>. Until {voice.first} {voice.confirms} it, your progress counts from <b>{startLabel(coach.started_at, period.periodSet)}</b>.</p>}<button type="button" className="coach113-plain" data-coach-cancel-dates disabled={cancelling} onClick={() => void cancelDates()}>Cancel change</button></div> : coach && <div className="coach108-relationship coach108-yours" data-coach-relationship="confirmed"><div className="coach108-kicker">Your coach</div>{period?.periodSet ? <p data-coach-period-copy>{voice.first} has coached you since <b>{monthLabel(coach.started_at)}</b>, {durationWords(monthsBetween(coach.started_at))}. {!coach.measured || coach.change == null ? 'Your progress shows after your next round.' : Math.abs(coach.change) < .05 ? <>You're level since.</> : <>You're {coach.change < 0 ? 'down' : 'up'} <b>{Math.abs(coach.change).toFixed(1)}</b> since.</>}</p> : <p>{voice.first} has been your coach since {new Date(coach.started_at).toLocaleDateString('en-GB', { month: 'long' })}.<br />{changeSentence}</p>}<div className="coach108-index-row">{[{ label: period?.periodSet ? shortMonth(coach.started_at) : 'Then', value: formatHcp(coach.start_index) }, { label: 'Now', value: formatHcp(coach.current_index) }, { label: 'Change', value: coach.change == null ? '—' : formatCoachChange(coach.change), tone: coachChangeTone(coach.change) }].map(v => <div key={v.label}><b className={v.tone ? `coach-change-${v.tone}` : undefined}>{v.value}</b><span>{v.label}</span></div>)}</div>{period && !period.periodSet && !period.proposedStart && typeof coach.period_set === 'boolean' && <div className="coach113-prompt" data-coach-set-start><b>Coached by {voice.first} for longer?</b><span>Set when {voice.he} started, back to November 2020, and your results cover the whole time once {voice.he} {voice.confirms}.</span><button type="button" className="coach113-white" data-coach-set-start-action onClick={() => setDates(true)}>Set when you started</button></div>}</div>), (formerSpell && <FormerCoachCard spell={formerSpell} first={voice.first} him={voice.him} onName={() => { if (!gateGuestActionNow('other')) setNaming(true); }} />), (noRelationship && !formerSpell && pastQ.isSuccess && !pastQ.isError && (r && r.hidden !== true && r.coached >= 1 ? <div className="coach108-invite" data-coach-invite><div><b>{mine.data ? `Switch your coach to ${voice.first}?` : `Coached by ${voice.first}?`}</b><span>Name {voice.him} as your coach. {voice.He} {voice.confirms}, then your handicap shows what {voice.his} coaching does.</span></div><Button className="coach-action" data-coach-invite-action onClick={() => { if (!gateGuestActionNow('other')) setNaming(true); }}>{mine.data ? 'Switch coach' : 'Name as my coach'}</Button></div> : <div className="coach108-action-row"><Button className="coach-action" data-coach-invite-action onClick={() => { if (!gateGuestActionNow('other')) setNaming(true); }}>{mine.data ? 'Switch coach' : 'Name as my coach'}</Button><Button variant="ghost" className="coach-link" onClick={() => setHow(true)}>How it works</Button></div>)), (fallbackAction && <div className="coach108-action-row" data-coach-read-fallback><Button className="coach-action" data-coach-invite-action onClick={() => { if (!gateGuestActionNow('other')) setNaming(true); }}>{mine.isSuccess && mine.data ? 'Switch coach' : 'Name as my coach'}</Button><Button variant="ghost" className="coach-link" data-coach-read-retry onClick={retryReads}>Try again</Button></div>)].filter(Boolean);
  const slot = slotNodes.length ? <>{slotNodes.map((node, i) => <Fragment key={i}>{node}</Fragment>)}</> : null;
  return <section className="coach108" data-coaching><Head86 kicker="Coaching" title={coachingTitle(r, voice.first, isSelf)} />{(isSelf || !resultsCardShows(r)) && <p className="coach108-lead">{coachingLead(r, voice, isSelf, (golfers?.requests?.length ?? 0) + (golfers?.date_changes?.length ?? 0), publicOverride ?? (typeof golfers?.results_public === 'boolean' ? golfers.results_public : null), typeof golfers?.former === 'number' ? golfers.former : 0)}</p>}{!viewerId ? (r && <><CoachResultsCard results={r} name={voice.first} /><CoachLevelsCard target={target} results={r} name={voice.first} business={kind === 'business'} /></>) : isSelf ? <CoachOwnerBlock results={r} golfers={golfers} target={target} viewerId={viewerId} onPublicChange={setPublicOverride} /> : <>{r ? <><CoachResultsCard results={r} name={voice.first} /><CoachLevelsCard target={target} viewerId={viewerId} results={r} name={voice.first} business={kind === 'business'} slot={slot} /></> : slot}{coach && <CoachPeersCard target={target} viewerId={viewerId} first={voice.first} business={kind === 'business'} />}</>}{naming && <CoachNamingFlow business={namingTarget} current={mine.isSuccess ? mine.data ?? null : null} viewerId={viewerId} onClose={() => setNaming(false)} />}{how && <CoachHowSheet name={name} mode="visitor" business={kind === 'business'} gender={gender} onClose={() => setHow(false)} />}{dates && coach && viewerId && <ChangeDatesSheet coach={coach} viewerId={viewerId} first={voice.first} gender={kind === 'business' ? null : gender} onClose={() => setDates(false)} />}</section>;
}
/** Historical endpoint figures come only from this spell; never substitute a current index. */
export function FormerCoachCard({ spell, first, him, onName }: { spell: PastCoach; first: string; him: string; onName: () => void }) {
  const preview = formerPreviewOf(spell); const change = preview?.change ?? spell.change;
  const progress = change == null ? c122('formerUnmeasured') : Math.abs(change) < .05 ? c122('formerLevel') : c122(change < 0 ? 'formerDown' : 'formerUp', { x: Math.abs(change).toFixed(1) });
  return <div className="coach108-relationship coach113-waiting" data-coach-relationship="former"><div className="coach108-kicker">{c122('formerKicker')}</div><p>{rich121(c122('formerPage', { first, start: monthLabel(spell.started_at), end: monthLabel(spell.ended_at), progress }))}</p>{preview && <div className="coach113-prev coach121-prev" data-coach-former-preview><div><b>{formatHcp(preview.start)}</b><span>{shortMonth(spell.started_at)}</span></div><div><b>{formatHcp(preview.end)}</b><span>{shortMonth(spell.ended_at)}</span></div><div><b className={`coach-change-${coachChangeTone(change)}`}>{formatCoachChange(change ?? 0)}</b><span>Change</span></div></div>}<button type="button" className="coach113-white" data-coach-name-again onClick={onName}>{c122('namePronounAgain', { him })}</button></div>;
}
