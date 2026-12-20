/** Brief 227 §6 — the moment a tier is earned. HonourEarnedGate decides when
 *  it shows and marks it seen; this is the sheet alone. */
import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import Pressable from '@/components/ui/Pressable';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { UnseenStatus } from '@/features/honours/statusTypes';
import { poolLabel, shareLine, sheetTitle, statusGlow } from './statusRules';
import '@/features/honours/honours.css';
import './status.css';

export const StatusEarnedSheet: React.FC<{ event: UnseenStatus; userId: string; onClose: () => void; onSee: () => void }> = ({ event, userId, onClose, onSee }) => {
  const titleId = React.useId();
  const meta = { tier: event.tier };
  const share = async () => {
    void analyticsEvents.track('status_earned_share', meta);
    const url = `${window.location.origin}/profile/${userId}`;
    const text = shareLine(event);
    if (navigator.share) {
      try { await navigator.share({ title: text, text, url }); } catch { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(url); toast.success('Copied to clipboard'); } catch { /* nothing to copy to */ }
    }
  };
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="st-sheet st-earned" data-status-earned={event.id} style={{ ['--st-glow' as string]: statusGlow(event.tier) }}>
        <div className="st-glow" aria-hidden="true" />
        <div className="st-bigplate"><StatusPlate tier={event.tier} pct={event.pct} size="big" /></div>
        <h3 id={titleId}>{sheetTitle(event, true)}</h3>
        <p className="st-body" data-status-body>Your index moved to <b className="st-own" data-status-own-figure>{event.index_text}</b>. That puts you {event.rank_text} of the {event.pool_size} {poolLabel(event)} with a handicap on clbhouz.</p>
        <div className="hon-btns">
          <Pressable as="button" className="hon-btn ghost" innerClassName="hon-btn-in" data-status-earned-share onPress={() => void share()}>Share</Pressable>
          <Pressable as="button" className="hon-btn solid" innerClassName="hon-btn-in" data-status-earned-see
            onPress={() => { void analyticsEvents.track('status_earned_see', meta); onSee(); }}>See your next line</Pressable>
        </div>
      </div>
    </BottomSheet>
  );
};

export default StatusEarnedSheet;
