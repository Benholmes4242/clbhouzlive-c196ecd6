/** Brief 121: "Also coached by" for a signed-in current golfer of this coach only. get_coach_peers owns membership, sharing, order and the hidden count; no peer handicap is ever shown. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { toast } from '@/lib/toast';
import { setCoachOptions, useCoachPeers } from './hooks';
import type { CoachReadTarget } from './contracts';
import { shortMonth } from './coachPeriodRules';
import { c121, peersFooter121 } from './coach121Copy';
import './coach.css';

export function CoachPeersCard({ target, viewerId, first, business = false }: { target: CoachReadTarget; viewerId?: string; first: string; business?: boolean }) {
  const { t } = useTranslation(); const navigate = useNavigate(); const client = useQueryClient();
  const q = useCoachPeers(target, viewerId); const [busy, setBusy] = useState(false);
  const data = q.isSuccess && !q.isError ? q.data : null;
  if (!data || !data.golfer || data.others === 0) return null;
  const optIn = async () => {
    if (busy) return; setBusy(true);
    try {
      await setCoachOptions(null, true);
      await Promise.all([client.invalidateQueries({ queryKey: ['get_coach_peers'] }), client.invalidateQueries({ queryKey: ['get_my_coach'] })]);
    } catch { toast.error('Something went wrong. Please try again.'); } finally { setBusy(false); }
  };
  if (!data.sharing) return <div className="coach121-peers coach121-peers-prompt" data-coach-peers="prompt"><b>{c121('peersPromptTitle', { first }, t)}</b><p>{c121('peersPromptBody', { first }, t)}</p><button type="button" className="coach121-peers-btn" data-coach-peers-optin disabled={busy} onClick={() => void optIn()}>{c121('peersPromptAction', {}, t)}</button></div>;
  const head = c121(business ? 'peersHeadBusiness' : 'peersHead', { first }, t);
  return <div className="coach121-peers coach121-peers-list" data-coach-peers={data.peers.length ? 'list' : 'empty'}>
    <div className="coach121-peers-head"><span>{head}</span>{data.peers.length > 0 && <span data-coach-peers-count>{data.peers.length}</span>}</div>
    {data.peers.map(p => <button type="button" key={p.user_id} className="coach121-peer" data-coach-peer={p.user_id} onClick={() => navigate(`/profile/${p.user_id}`)}><span className="coach121-peer-av">{p.profile_photo_url ? <img src={p.profile_photo_url} alt="" /> : getInitialsFromName(p.display_name)}</span><span className="coach121-peer-text"><b>{p.display_name}</b><small>{c121('peerSince', { month: shortMonth(p.started_at) }, t)}</small></span><i aria-hidden>›</i></button>)}
    <p className="coach121-peers-foot" data-coach-peers-foot>{data.peers.length ? peersFooter121(data.hidden, first, t) : c121('peersEmpty', { first }, t)}</p>
  </div>;
}
