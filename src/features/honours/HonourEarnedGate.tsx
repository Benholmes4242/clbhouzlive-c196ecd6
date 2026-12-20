/** Brief 225 §5 — the moment a new tier is earned. Mounted once in the app
 *  shell. Reads the member's unseen honours on open, on resume and when an
 *  honour link is followed; shows ONE sheet at a time, best tier first, and
 *  only while nothing else is open. An event is marked seen as it is shown. */
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { afterSheetHistorySettled, sheetStackDepth } from '@/components/ui/sheetHistory';
import Pressable from '@/components/ui/Pressable';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from './HonourMedal';
import { honoursKeys, markHonoursSeen, useUnseenHonours } from './useHonours';
import { HONOURS_SECTION_LINK, bestFirst, earnedBody, earnedTitle, rarityLine, shareText, tierTone } from './honourRules';
import type { UnseenHonour } from './honourTypes';
import './honours.css';

/** Another sheet, dialog or modal on screen: the moment waits its turn. */
export function somethingElseIsOpen(): boolean {
  if (sheetStackDepth() > 0) return true;
  if (typeof document === 'undefined') return false;
  return !!document.querySelector('[data-sheet-canon], [role="dialog"], [role="alertdialog"], [aria-modal="true"]');
}

const WAIT_MS = 800;

export const HonourEarnedSheet: React.FC<{ event: UnseenHonour; userId: string; onClose: () => void; onSee: () => void }> = ({ event, userId, onClose, onSee }) => {
  const titleId = React.useId();
  const scope = event.scope_key ?? '';
  const meta = { kind: event.kind, scope, tier: event.tier };
  const rarity = rarityLine(event);
  const share = async () => {
    void analyticsEvents.track('honour_earned_share', meta);
    const url = `${window.location.origin}/profile/${userId}`;
    const text = shareText(event);
    if (navigator.share) {
      try { await navigator.share({ title: text, text, url }); } catch { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(url); toast.success('Copied to clipboard'); } catch { /* nothing to copy to */ }
    }
  };
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="hon-sheet hon-earned" data-honour-earned={event.id} style={{ ['--tone' as string]: tierTone(event.tier) }}>
        <div className="hon-glow" aria-hidden="true" />
        <HonourMedal kind={event.kind} tier={event.tier} size={104} />
        <h3 id={titleId}>{earnedTitle(event)}</h3>
        <p className="hon-body">{earnedBody(event)}</p>
        {rarity && <div className="hon-rare"><b>{rarity}</b></div>}
        <div className="hon-btns">
          <Pressable as="button" className="hon-btn ghost" innerClassName="hon-btn-in" data-honour-earned-share onPress={() => void share()}>Share</Pressable>
          <Pressable as="button" className="hon-btn solid" innerClassName="hon-btn-in" data-honour-earned-see
            onPress={() => { void analyticsEvents.track('honour_earned_see', meta); onSee(); }}>See your honours</Pressable>
        </div>
      </div>
    </BottomSheet>
  );
};

export const HonourEarnedGate: React.FC = () => {
  const { user } = useSupabaseSession();
  const userId = user?.id ?? null;
  const client = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const unseen = useUnseenHonours(!!userId);
  const [current, setCurrent] = React.useState<UnseenHonour | null>(null);
  /** Shown in this session: never offered twice, whatever a refetch returns. */
  const shown = React.useRef<Set<number>>(new Set());
  const [tick, setTick] = React.useState(0);

  /* On resume. */
  React.useEffect(() => {
    if (!userId) return;
    const onVisible = () => { if (!document.hidden) void client.invalidateQueries({ queryKey: honoursKeys.unseen }); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [userId, client]);

  /* When an honour push or Activity row is opened (both arrive on ?honour=). */
  const followed = new URLSearchParams(location.search).get('honour');
  React.useEffect(() => {
    if (userId && followed) void client.invalidateQueries({ queryKey: honoursKeys.unseen });
  }, [userId, followed, client]);

  const queue = React.useMemo(
    () => bestFirst(unseen.data ?? []).filter((event) => !shown.current.has(event.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [unseen.data, current],
  );
  const next = queue[0] ?? null;

  React.useEffect(() => {
    if (!userId || current || !next) return;
    if (somethingElseIsOpen()) {
      const id = window.setTimeout(() => setTick((n) => n + 1), WAIT_MS);
      return () => window.clearTimeout(id);
    }
    shown.current.add(next.id);
    setCurrent(next);
    /* Seen as it is shown, not when it is dismissed. */
    void markHonoursSeen([next.id]);
    void analyticsEvents.track('honour_earned_shown', { kind: next.kind, scope: next.scope_key ?? '', tier: next.tier });
  }, [userId, current, next, tick]);

  if (!userId || !current) return null;
  const close = () => setCurrent(null);
  return <HonourEarnedSheet event={current} userId={userId} onClose={close}
    onSee={() => { close(); afterSheetHistorySettled(() => navigate(HONOURS_SECTION_LINK)); }} />;
};

export default HonourEarnedGate;
