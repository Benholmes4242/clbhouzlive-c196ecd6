/** Brief 108: member-only search reuses the mentions query; server decides eligibility and confirmation. */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Input } from '@/components/ui/input';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { searchMentionMembers } from '@/components/mentions/MentionsComposerInput';
import { toast } from '@/lib/toast';
import { addCoachGolfer, useInvalidateCoach } from './hooks';
import { coachTargetParts, type CoachGolfers, type CoachReadTarget } from './contracts';
import { addGolferToast, coachVoice } from './coaching108Rules';
import { CoachPeriodPicker } from './CoachPeriodPicker';
import { coachErrorCode, coachErrorCopy, latestMonth } from './coachPeriodRules';
import './coach.css';

export function AddGolferSheet({ target, viewerId, golfers, onClose }: { target: CoachReadTarget; viewerId: string; golfers: CoachGolfers | null; onClose: () => void }) {
  const [search, setSearch] = useState(''); const [busy, setBusy] = useState<string | null>(null);
  const invalidate = useInvalidateCoach(viewerId); const parts = coachTargetParts(target);
  const q = useQuery({ queryKey: ['mention-member-search', search.trim()], enabled: !!search.trim(), retry: false, queryFn: async () => {
    const escaped = search.trim().replace(/[,%()]/g, '');
    const { data, error } = await searchMentionMembers(`%${escaped}%`, 6, true);
    if (error) throw error;
    return data ?? [];
  } });
  const now = new Date();
  const [chosen, setChosen] = useState<{ id: string; name: string } | null>(null);
  const [start, setStart] = useState(latestMonth(now)); const [end, setEnd] = useState(latestMonth(now)); const [still, setStill] = useState(true);
  const add = async (id: string, name: string) => {
    if (busy) return; setBusy(id);
    try {
      const result = await addCoachGolfer(id, 'businessId' in target ? target.businessId : undefined, start, still ? null : end);
      toast.success(addGolferToast(name, result.status, !!golfers?.named.some(g => g.user_id === id), !!golfers?.requests?.some(g => g.user_id === id)));
      await invalidate(parts.id ?? '', id);
      setChosen(null);
    } catch (error) { toast.error(coachErrorCopy(coachErrorCode(error), name)); }
    finally { setBusy(null); }
  };
  /* Brief 113 3(b): "Since when have you coached {First}?" after choosing the golfer. */
  if (chosen) {
    const first = coachVoice(chosen.name).first;
    return <BottomSheet open onClose={() => { if (!busy) onClose(); }} surface="panel" topRadius={24} grabberPadding="10px 0 14px" scrollBody className="coach109-sheet" ariaLabelledBy="coach113-add-title"><div className="coach109-sheet-body" data-coach-add-period><h3 id="coach113-add-title">Since when have you coached {first}?</h3><p>{first} confirms the dates. Once they do, their progress over that time counts towards your results.</p><CoachPeriodPicker start={start} end={end} still={still} onStart={setStart} onEnd={setEnd} onStill={setStill} stillLabel={'businessId' in target ? `We still coach ${first}` : `I still coach ${first}`} now={now} /><button type="button" className="coach109-remove coach113-send" data-coach-period-send disabled={!!busy} onClick={() => void add(chosen.id, chosen.name)}>Send to {first}</button><button type="button" className="coach109-cancel" disabled={!!busy} onClick={() => setChosen(null)}>Back</button></div></BottomSheet>;
  }
  return <BottomSheet open onClose={onClose} scrollBody style={{ height: '75dvh' }}><div className="coach-sheet" data-coach-add-golfer><h2>Add a golfer</h2><Input className="coach-search" aria-label="Find a golfer" value={search} onChange={e => setSearch(e.target.value)} />{q.isFetching && <p className="coach-search-state" role="status">Searching…</p>}{q.isError && <p className="coach-search-state">Something went wrong. Please try again.</p>}{!q.isError && q.data?.map(g => {
    const name = g.display_name?.trim() || g.username?.trim();
    if (!name) return null;
    return <button type="button" key={g.id} className="coach-person-row" data-coach-add-result={g.id} disabled={!!busy} onClick={() => setChosen({ id: g.id, name })}><SquircleAvatar size={34} src={g.profile_photo_url} alt={name} hairlineRing /><span className="coach-person-text"><b>{name}</b>{'home_club' in g && typeof g.home_club === 'string' && <small>{g.home_club}</small>}</span></button>;
  })}</div></BottomSheet>;
}