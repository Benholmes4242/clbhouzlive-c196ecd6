/** Brief 122: dedicated coach picker only; status, former identity/index and reopen eligibility are server-owned. */
import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { toast } from '@/lib/toast';
import { addCoachGolfer, cancelCoachRequest, useCoachGolferPicker, useInvalidateCoach } from './hooks';
import { coachTargetParts, type CoachGolfers, type CoachReadTarget, type FormerGolfer, type CoachPickerGolfer } from './contracts';
import { coachVoice } from './coaching108Rules';
import { CoachPeriodPicker } from './CoachPeriodPicker';
import { coachErrorCode, coachErrorCopy, coachErrorNeedsRefresh, latestMonth, monthLabel, shortMonth, toMonth } from './coachPeriodRules';
import { c122 } from './coach122Copy';
import { rich121, verbs121 } from './coach121Copy';
import { CoachPanel, CoachSearchField, CoachGroup, CoachPickerRow, CoachIdentity, golferPickerSub, formerPickerSub, GolferIndex, dateDay } from './coach122Ui';
import { addBackPresentation } from './coachingStates122Rules';
import './coach.css';

type Choice = { user_id: string; display_name: string; profile_photo_url: string | null; official_index?: number | null; home_club?: string | null; started_at?: string; ended_at?: string; status?: string };
export function AddGolferSheet({ target, viewerId, golfers, onClose, initialFormer }: { target: CoachReadTarget; viewerId: string; golfers: CoachGolfers | null; onClose: () => void; initialFormer?: FormerGolfer }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [heldHeight, setHeldHeight] = useState<number | null>(null);
  const [search, setSearch] = useState(''); const [busy, setBusy] = useState<string | null>(null); const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Choice | null>(initialFormer ? { ...initialFormer, status: 'former' } : null);
  const invalidate = useInvalidateCoach(viewerId); const parts = coachTargetParts(target);
  const q = useCoachGolferPicker(target, search, !chosen);
  const now = new Date(); const [start, setStart] = useState(initialFormer ? toMonth(initialFormer.started_at) : latestMonth(now));
  const [end, setEnd] = useState(latestMonth(now)); const [still, setStill] = useState(true);
  const choose = (g: Choice) => { setChosen(g); setStart(g.status === 'former' && g.started_at ? toMonth(g.started_at) : latestMonth(now)); setEnd(latestMonth(now)); setStill(true); setError(null); };
  const withdraw = async (id: string) => {
    if (busy) return; setBusy(id); setError(null);
    try { await cancelCoachRequest(id); await invalidate(parts.id ?? ''); }
    catch (e) { const code = coachErrorCode(e); setError(coachErrorCopy(code)); if (coachErrorNeedsRefresh(code)) await invalidate(parts.id ?? ''); }
    finally { setBusy(null); }
  };
  const add = async () => {
    if (busy || !chosen) return; setBusy(chosen.user_id); setError(null); const first = coachVoice(chosen.display_name).first;
    try {
      await addCoachGolfer(chosen.user_id, 'businessId' in target ? target.businessId : undefined, start, still ? null : end);
      toast.success(c122(chosen.official_index == null ? 'sentNoHandicap' : 'sent', { first }));
      await invalidate(parts.id ?? '', chosen.user_id); onClose();
    } catch (e) { const code = coachErrorCode(e); setError(coachErrorCopy(code, first, { side: 'coach', month: start })); if (coachErrorNeedsRefresh(code)) await invalidate(parts.id ?? ''); }
    finally { setBusy(null); }
  };
  if (chosen) {
    const v = coachVoice(chosen.display_name); const former = chosen.status === 'former' && chosen.started_at && chosen.ended_at;
    const period = former ? `${shortMonth(chosen.started_at)} – ${shortMonth(chosen.ended_at)}` : '';
    const presentation = former ? addBackPresentation(chosen.started_at ?? start, chosen.ended_at ?? end, start, still) : null;
    const resume = presentation?.resumes; const earlier = presentation?.start ?? start;
    const sub = former ? <>{c122('formerCardSub', { period })} · <GolferIndex value={chosen.official_index} /></> : golferPickerSub({ ...chosen, username: null, home_club: chosen.home_club ?? null, official_index: chosen.official_index ?? null, status: 'none' });
    return <CoachPanel onClose={onClose} busy={!!busy} label="coach113-add-title"><div data-coach-add-period><h3 id="coach113-add-title">{c122('golferDatesTitle', { first: v.first })}</h3><div className="coach122-card" data-coach-golfer-card><CoachIdentity size={44} name={chosen.display_name} photo={chosen.profile_photo_url} /><span><b>{chosen.display_name}</b><small>{sub}</small></span></div>{!former && <p className="coach122-dates-lead">{c122('golferDatesLead', { first: v.first, he: v.he, his: v.his, ...verbs121(v.he) })}</p>}<CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={'businessId' in target ? `We still coach ${v.first}` : `I still coach ${v.first}`} startLabel={still ? 'Since' : 'From'} now={now} showFloor={!former} />{former && still && <div className="coach122-note" data-coach-reopen-note={resume ? 'resume' : 'gap'}>{rich121(c122(resume ? 'resumeNote' : 'gapNote', { first: v.first, his: v.his, start: monthLabel(earlier), period, end: monthLabel(chosen.ended_at) }))}</div>}{error && <div className="coach113-err" data-coach-add-error>{error}</div>}<button type="button" className="coach109-remove coach113-send" data-coach-period-send disabled={!!busy} onClick={() => void add()}>Send to {v.first}</button><button type="button" className="coach109-cancel" disabled={!!busy} onClick={() => initialFormer ? onClose() : setChosen(null)}>Back</button></div></CoachPanel>;
  }
  const changeSearch = (next: string) => { if (!next.length) setHeldHeight(null); else if (!search.length) setHeldHeight(bodyRef.current?.getBoundingClientRect().height ?? null); setSearch(next); };
  const typing = !!search.trim(); const rows = q.isError ? [] : (q.searchQuery && !(q.isPlaceholderData && !q.data?.results.length) ? q.data?.results : q.data?.following) ?? []; const following = q.isError ? [] : q.data?.following ?? [];
  const pick = (g: CoachPickerGolfer) => <CoachPickerRow size={40} key={g.user_id} marker={g.user_id} name={g.display_name} photo={g.profile_photo_url} sub={golferPickerSub(g)} action={g.status === 'former' ? 'back' : g.status === 'none' ? 'add' : g.status} disabled={!!busy} onClick={() => choose(g)} />;
  return <CoachPanel onClose={onClose} busy={!!busy} label="coach122-add-title"><div ref={bodyRef} data-coach171 data-coach-add-golfer style={{ minHeight: heldHeight ?? undefined }}><div className="coach171-head"><h3 id="coach122-add-title">{c122('addTitle')}</h3><button type="button" className="coach171-close" aria-label="Close" disabled={!!busy} onClick={onClose}><X size={14}/></button></div><p className="coach122-lead">{c122('addLead')}</p><CoachSearchField value={search} clear onChange={changeSearch} label={c122('golferSearchLabel')} placeholder={c122('golferPlaceholder')} />{q.isError && <p className="coach-search-state" data-coach-search-error>{c122('golferSearchError')}</p>}{error && <div className="coach113-err">{error}</div>}{typing ? <><CoachGroup card title={c122('golfersHead')} count={rows.length} marker="results">{rows.map(pick)}</CoachGroup>{!q.isError && !q.isPending && !q.isSearching && rows.length === 0 && <div className="coach122-empty" data-coach-search-empty><b>{c122('golferEmpty', { query: search.trim() })}</b><p>{c122('golferEmptyBody')}</p></div>}</> : <><CoachGroup card title={c122('waitingThem')} count={golfers?.invites.length ?? 0} marker="invites">{golfers?.invites.map(g => <CoachPickerRow size={40} key={g.link_id} marker={g.link_id} name={g.display_name} photo={g.profile_photo_url} sub={rich121(c122('invitedSince', { date: dateDay(g.requested_at), month: monthLabel(g.start) }))} action="withdraw" disabled={!!busy} onClick={() => void withdraw(g.link_id)} />)}</CoachGroup><CoachGroup card title={c122('formerGolfers')} count={golfers?.former_list?.length ?? 0} marker="former">{golfers?.former_list?.map(g => <CoachPickerRow size={40} key={g.link_id} marker={g.user_id} name={g.display_name} photo={g.profile_photo_url} sub={formerPickerSub(g)} action="back" disabled={!!busy} onClick={() => choose({ ...g, status: 'former' })} />)}</CoachGroup><CoachGroup card title={c122('followingYou')} count={following.length} marker="following">{following.map(pick)}</CoachGroup></>}</div></CoachPanel>;
}
