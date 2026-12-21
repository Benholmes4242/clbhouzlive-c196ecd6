/** Brief 235 §3 — the moment a title is won. HonourEarnedGate decides when it
 *  shows and marks it seen; this is the sheet alone, on the earned layout. */
import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import Pressable from '@/components/ui/Pressable';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from '@/features/honours/HonourMedal';
import { tierTone } from '@/features/honours/honourRules';
import type { UnseenTitle } from '@/features/honours/titleTypes';
import { titleName, wonBody, wonRare, wonShare } from './titleRules';
import '@/features/honours/honours.css';
import './titles.css';

export const TitleEarnedSheet: React.FC<{ event: UnseenTitle; userId: string; onClose: () => void; onSee: () => void }> = ({ event, userId, onClose, onSee }) => {
  const titleId = React.useId();
  const meta = { kind: event.kind, scope: event.scope_key, year: event.year };
  const share = async () => {
    void analyticsEvents.track('title_earned_share', meta);
    const url = `${window.location.origin}/profile/${userId}`;
    const text = wonShare(event);
    if (navigator.share) {
      try { await navigator.share({ title: text, text, url }); } catch { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(url); toast.success('Copied to clipboard'); } catch { /* nothing to copy to */ }
    }
  };
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="hon-sheet hon-earned tt-earned" data-title-earned={event.id} style={{ ['--tone' as string]: tierTone('gold') }}>
        <div className="hon-glow" aria-hidden="true" />
        <HonourMedal kind="title" tier="gold" size={104} />
        <h3 id={titleId}>{titleName(event.label)}</h3>
        <p className="hon-body" data-title-earned-body>{wonBody(event)}</p>
        <div className="hon-rare"><b>{wonRare(event.kind)}</b></div>
        <div className="hon-btns">
          <Pressable as="button" className="hon-btn ghost" innerClassName="hon-btn-in" data-title-earned-share onPress={() => void share()}>Share</Pressable>
          <Pressable as="button" className="hon-btn solid" innerClassName="hon-btn-in" data-title-earned-see
            onPress={() => { void analyticsEvents.track('title_earned_see', meta); onSee(); }}>See your honours</Pressable>
        </div>
      </div>
    </BottomSheet>
  );
};

export default TitleEarnedSheet;
