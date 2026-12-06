/** Brief 108: member-only search reuses the mentions query; server decides eligibility and confirmation. */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { searchMentionMembers } from '@/components/mentions/MentionsComposerInput';
import { toast } from '@/lib/toast';
import { addCoachGolfer, useInvalidateCoach } from './hooks';
import { coachTargetParts, type CoachGolfers, type CoachReadTarget } from './contracts';
import { addGolferToast } from './coaching108Rules';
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
  const add = async (id: string, name: string) => {
    if (busy) return; setBusy(id);
    try {
      const result = await addCoachGolfer(id, 'businessId' in target ? target.businessId : undefined);
      toast.success(addGolferToast(name, result.status, !!golfers?.named.some(g => g.user_id === id), !!golfers?.requests?.some(g => g.user_id === id)));
      await invalidate(parts.id ?? '', id);
    } catch { toast.error('Something went wrong. Please try again.'); }
    finally { setBusy(null); }
  };
  return <BottomSheet open onClose={onClose} scrollBody style={{ height: '75dvh' }}><div className="coach-sheet" data-coach-add-golfer><h2>Add a golfer</h2><Input className="coach-search" aria-label="Find a golfer" value={search} onChange={e => setSearch(e.target.value)} />{q.isFetching && <p className="coach-search-state" role="status">Searching…</p>}{q.isError && <p className="coach-search-state">Something went wrong. Please try again.</p>}{!q.isError && q.data?.map(g => {
    const name = g.display_name?.trim() || g.username?.trim();
    if (!name) return null;
    return <Button key={g.id} variant="ghost" className="coach-person-row" data-coach-add-result={g.id} disabled={!!busy} onClick={() => void add(g.id, name)}><SquircleAvatar size={34} src={g.profile_photo_url} alt={name} hairlineRing /><span className="coach-person-text"><b>{name}</b>{'home_club' in g && typeof g.home_club === 'string' && <small>{g.home_club}</small>}</span></Button>;
  })}</div></BottomSheet>;
}