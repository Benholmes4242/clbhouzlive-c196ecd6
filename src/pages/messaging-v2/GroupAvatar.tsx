/**
 * Brief 158 §2 — a group with no photo shows two members' faces: each at 68%
 * of the size, the first top-left, the second bottom-right with a 2px BLACK
 * ring (the first two participants that are not you). With a photo, or with
 * fewer than one other member, it is the ordinary squircle avatar.
 */
import React from 'react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { MSG } from '@/features/messaging-dark/tokens';

export interface FaceMember { actor_type: string; actor_id: string; name: string | null; avatar_url: string | null }

export function otherFaces<M extends FaceMember>(members: M[], selfType: string | null, selfId: string | null): M[] {
  return members.filter((m) => !(m.actor_type === selfType && m.actor_id === selfId)).slice(0, 2);
}

export const GroupAvatar: React.FC<{
  size: number;
  avatarUrl: string | null;
  id: string;
  name: string;
  faces: FaceMember[];
}> = ({ size, avatarUrl, id, name, faces }) => {
  if (avatarUrl || faces.length < 2) {
    return <SquircleAvatar src={avatarUrl ?? faces[0]?.avatar_url ?? null} userId={avatarUrl ? id : faces[0]?.actor_id ?? id} alt={name} size={size} hairlineRing />;
  }
  const s = Math.round(size * 0.68);
  const [a, b] = faces;
  return (
    <div data-testid="group-two-faces" style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <div style={{ position: 'absolute', top: 0, left: 0 }}>
        <SquircleAvatar src={a.avatar_url} userId={a.actor_id} alt={a.name ?? ''} size={s} hairlineRing />
      </div>
      <div style={{ position: 'absolute', right: 0, bottom: 0, borderRadius: '34%', boxShadow: `0 0 0 2px ${MSG.BLACK}` }}>
        <SquircleAvatar src={b.avatar_url} userId={b.actor_id} alt={b.name ?? ''} size={s} hairlineRing />
      </div>
    </div>
  );
};

export default GroupAvatar;
