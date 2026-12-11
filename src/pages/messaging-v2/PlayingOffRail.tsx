/**
 * BRIEF_GROUP_THREAD_PLAYING_OFF — every group member's handicap index.
 *
 * Indexes come ONLY from get_visible_handicaps (gated on can_view_handicap).
 * A withheld index returns no row, identical to no index. No row = em dash.
 * NEVER replace the dash with "Hidden"/"Private"/a lock/0 — that would leak
 * the distinction the RPC exists to hide.
 *
 * Renders nothing when no member has an index. Brief 158 §3: your own index
 * chip is AMBER (amber means you); everyone else's is INK.
 *
 * BRIEF_PLAYING_OFF_NO_POP_IN — while the RPC is in flight the rail is reserved
 * with one em-dash tile per personal member (same geometry as resolved), so the
 * message list never shifts when the numbers arrive. If the answer is "nobody
 * has an index", the rail collapses once; that shift is deliberate.
 */
import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { fmtHcp } from '@/lib/whs/format';
import { MSG, MT } from '@/features/messaging-dark/tokens';
import type { ConversationMember } from '@/types/messaging';
import { MemberRailTile } from './MemberRailTile';

interface Props {
  members: ConversationMember[];
  viewerActorType: string | null;
  viewerActorId: string | null;
}

export const PlayingOffRail: React.FC<Props> = ({ members, viewerActorType, viewerActorId }) => {
  const { t } = useTranslation('messaging');
  const navigate = useNavigate();

  const personalIds = useMemo(
    () => members.filter((m) => m.actor_type === 'personal').map((m) => m.actor_id).sort(),
    [members],
  );

  const { data: byId, isLoading } = useQuery({
    queryKey: ['messaging', 'playing-off', personalIds],
    enabled: personalIds.length > 0,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_visible_handicaps', { p_ids: personalIds });
      if (error) throw error;
      const map: Record<string, number> = {};
      for (const r of (data ?? []) as { user_id: string; handicap_index: number | null }[]) {
        if (r.handicap_index != null && Number.isFinite(Number(r.handicap_index))) {
          map[r.user_id] = Number(r.handicap_index);
        }
      }
      return map;
    },
  });

  const ordered = useMemo(() => {
    const idx = byId ?? {};
    const withIdx = members
      .filter((m) => m.actor_type === 'personal' && idx[m.actor_id] != null)
      .sort((a, b) => idx[a.actor_id] - idx[b.actor_id]);
    const without = members.filter((m) => !(m.actor_type === 'personal' && idx[m.actor_id] != null));
    return { withIdx, without, idx };
  }, [members, byId]);

  // Placeholder order while loading: personal members in their existing order,
  // each showing the em-dash bubble (idx is empty, so tile() renders dashes).
  const placeholder = useMemo(
    () => members.filter((m) => m.actor_type === 'personal'),
    [members],
  );

  if (!isLoading && ordered.withIdx.length === 0) return null;

  const bubbleBase: React.CSSProperties = {
    display: 'inline-block',
    borderRadius: 10,
    padding: '3px 8px',
    fontSize: 12,
    letterSpacing: '-0.01em',
    fontVariantNumeric: 'tabular-nums',
    marginBottom: 6,
    whiteSpace: 'nowrap',
  };

  const tile = (m: ConversationMember) => {
    const isYou = m.actor_type === viewerActorType && m.actor_id === viewerActorId;
    const value = m.actor_type === 'personal' ? ordered.idx[m.actor_id] : undefined;
    const bubble =
      value != null ? (
        <span style={{ ...bubbleBase, background: MSG.RAISED, color: isYou ? MSG.AMBER : MSG.INK, fontWeight: 700 }}>
          {fmtHcp(value)}
        </span>
      ) : (
        <span style={{ ...bubbleBase, background: MSG.RAISED, color: MSG.INK_3, fontWeight: 600 }}>
          {'\u2014'}
        </span>
      );
    const first = (m.name ?? '').trim().split(/\s+/)[0] || m.name || '';
    return (
      <MemberRailTile
        key={`${m.actor_type}-${m.actor_id}`}
        width={62}
        nameGap={6}
        avatarSize={46}
        labelStyle={{ fontSize: 11.5, fontWeight: 600, color: MSG.INK_2 }}
        hairlineRing
        avatarUrl={m.avatar_url}
        userId={m.actor_type === 'personal' ? m.actor_id : null}
        name={m.name ?? ''}
        label={isYou ? t('shared.you', { defaultValue: 'You' }) : first}
        bubble={bubble}
        onClick={() =>
          m.actor_type === 'business'
            ? navigate(`/business/${m.actor_id}`)
            : navigate(`/profile/${m.username ?? m.actor_id}`)
        }
      />
    );
  };

  return (
    <div>
      <div style={{ ...MT.EYEBROW, letterSpacing: '0.14em', color: MSG.INK, padding: '6px 16px 8px' }}>
        {t('playingOff.eyebrow', { defaultValue: 'Playing off' })}
      </div>
      <div className="msg-rail" style={{ gap: 12, padding: '0 16px 14px' }}>
        {isLoading ? placeholder.map(tile) : (
          <>
            {ordered.withIdx.map(tile)}
            {ordered.without.map(tile)}
          </>
        )}
      </div>
    </div>
  );
};

export default PlayingOffRail;
