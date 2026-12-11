/**
 * ONE RAIL TILE for Messages: optional bubble above, 56px SquircleAvatar,
 * first name below. Shared by the inbox Played-with rail and the group
 * thread's Playing off rail so the two cannot drift. The scroll container is
 * the existing `.msg-rail` class at each call site.
 */
import React from 'react';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { MSG } from '@/features/messaging-dark/tokens';

interface Props {
  avatarUrl: string | null;
  userId: string | null;
  name: string;
  label: string;
  /** MS1 §6 — a small dim line UNDER the first name (e.g. the last-played date). */
  subLabel?: string | null;
  bubble?: React.ReactNode;
  width?: number;
  nameGap?: number;
  hairlineRing?: boolean;
  onClick?: () => void;
  /** Brief 158 — avatar size (default 56 so other callers are unchanged). */
  avatarSize?: number;
  /** Brief 158 — the first-name line's type (default 11 INK_2). */
  labelStyle?: React.CSSProperties;
  /** Brief 158 — the date line's top margin (default 1). */
  subLabelStyle?: React.CSSProperties;
}

export const MemberRailTile: React.FC<Props> = ({
  avatarUrl, userId, name, label, subLabel, bubble, width = 62, nameGap = 5, hairlineRing, onClick, avatarSize = 56, labelStyle, subLabelStyle,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="active:opacity-60"
    style={{ width, flex: 'none', background: 'transparent', border: 'none', padding: 0, textAlign: 'center' }}
  >
    {bubble ?? null}
    <div style={{ width: avatarSize, height: avatarSize, margin: '0 auto' }}>
      <SquircleAvatar src={avatarUrl} alt={name} userId={userId ?? undefined} size={avatarSize} hairlineRing={hairlineRing} />
    </div>
    <div style={{ marginTop: nameGap, fontSize: 11, color: MSG.INK_2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...labelStyle }}>
      <InlineProMemberName userId={userId}>{label}</InlineProMemberName>
    </div>
    {subLabel ? (
      <div style={{ marginTop: 1, fontSize: 11, color: MSG.INK_3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...subLabelStyle }}>
        {subLabel}
      </div>
    ) : null}
  </button>
);

export default MemberRailTile;
