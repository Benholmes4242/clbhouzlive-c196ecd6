import React from 'react';
import { Loader2, Lock } from 'lucide-react';
import type { FriendshipStatus } from '@/hooks/useFriendship';
import { pronounFor } from '@/lib/profile/profile98Rules';

interface PrivateProfileGateProps {
  friendshipStatus: FriendshipStatus;
  onSendRequest: () => Promise<void>;
  onCancelRequest: () => Promise<void>;
  onAcceptRequest?: () => Promise<void>;
  isUpdating: boolean;
  ownerFirstName?: string | null;
  ownerGender?: string | null;
}

export function PrivateProfileGate({
  friendshipStatus, onSendRequest, onCancelRequest, onAcceptRequest,
  isUpdating, ownerFirstName = 'This member', ownerGender,
}: PrivateProfileGateProps) {
  const first = ownerFirstName || 'This member';
  const pronoun = pronounFor(ownerGender);
  const action = friendshipStatus === 'request_received'
    ? { label: 'Accept', busy: 'Accepting…', run: onAcceptRequest }
    : friendshipStatus === 'request_sent'
      ? { label: 'Request sent', busy: 'Cancelling…', run: onCancelRequest }
      : friendshipStatus === 'none' || friendshipStatus === 'declined'
        ? { label: 'Add friend', busy: 'Sending…', run: onSendRequest }
        : null;
  return (
    <div className="pf98-lock" data-private-profile-gate>
      <i className="pf98-lock-icon"><Lock size={20} aria-hidden /></i>
      <b className="pf98-lock-title">{first}&apos;s profile is for friends</b>
      <p className="pf98-lock-copy">Send a friend request to see {pronoun} posts, rounds, handicap and top ten.</p>
      {action && <button type="button" className="pf98-card-button" disabled={isUpdating || !action.run} onClick={() => void action.run?.()}>
        {isUpdating && <Loader2 size={15} className="animate-spin" aria-hidden />}
        {isUpdating ? action.busy : action.label}
      </button>}
    </div>
  );
}
