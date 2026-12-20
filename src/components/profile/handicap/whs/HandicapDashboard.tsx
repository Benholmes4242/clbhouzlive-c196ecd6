import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { COPY106, reauthCopy } from './handicapTab106Rules';
import './profileHandicap106.css';
import { useHandicapTrend, useCounters, useAllScores, useHandicapHistory } from '@/lib/whs/hooks';
import { analyticsEvents } from '@/utils/analyticsEvents';
import type { WhsConnection } from '@/lib/whs/types';
import { getSyncHealth, SYNC_PARKED_COPY } from '@/lib/whs/syncHealth';

// Brief 106: existing shared score/history caches feed the section projections.
// Order: Index · What's next · Rounds that count · Strokes · Records · provenance.
// Real counting flags and all projection maths remain in the WHS helpers.

import IndexSection from './sections/IndexSection';
import { useLastFiveChartRounds } from '@/lib/whs/lastFive';
import WhatsNextSection from './sections/WhatsNextSection';
import RoundsThatCountSection from './sections/RoundsThatCountSection';
import HolesSection from './sections/HolesSection';
import PersonalBestsSection from './sections/PersonalBestsSection';
import HandicapFooter from './sections/HandicapFooter';
import { YourNextLine } from '@/features/status/YourNextLine';

interface Props {
  connection: WhsConnection;
  userId: string;
  /** Eyebrow-only identity from the parent signed-in user; no extra read. */
  isOwnProfile?: boolean;
  /**
   * Read-only mode — when true, hides Sync now, Disconnect, the re-auth/stale
   * banners, and the invite affordances. Used when viewing a friend's
   * handicap via /handicap/:userId.
   */
  readOnly?: boolean;
  /** First name of the profile owner — threaded through for name-prefixed friend-view copy. */
  ownerFirstName?: string | null;
}

export const HandicapDashboard: React.FC<Props> = ({ connection, userId, isOwnProfile = false, readOnly = false, ownerFirstName = null }) => {
  const navigate = useNavigate();
  const { data: scores } = useAllScores(connection.id);
  const { data: history } = useHandicapHistory(connection.id, 'all');
  // Single source of truth - see src/lib/whs/syncHealth.ts. Status only.
  const [syncHealth] = useState(() => getSyncHealth(connection));
  const reauthRequired = syncHealth.kind === 'reauth_auth';

  // ── Trend (used by hero + passed to sections as currentHandicap) ───────
  const { data: trend } = useHandicapTrend(connection.id);
  const currentHandicap = trend?.current ?? null;
  const lastFive = useLastFiveChartRounds(userId);

  const viewMode: 'owner' | 'friend' = readOnly ? 'friend' : 'owner';

  // ── handicap_viewed: one emit per (page, read_only) view. Fire-and-forget.
  // `tab` is retained as a property with the constant value 'page' so the
  // pre-cutover series (today/form/circle and the legacy five) keeps its shape
  // and the post-tab era is distinguishable rather than absent.
  /**
   * INSTRUMENTATION CUTOVER — 10 Sep 2026. `rounds_counting` CHANGES MEANING on
   * the day this ships. fetchCounters used to carry a hard `.limit(8)`, so this
   * property was the counter count CAPPED AT 8; the cap is gone, so it is now
   * the true count of rows with is_counter = true. Any chart or comparison that
   * spans 10 Sep 2026 will show a step at that date which is this change and
   * not member behaviour — read the series in two halves, as with the handicap
   * subtab cutover in Aug 2026. Eight counters is a WHS rule that applies at 20
   * or more rounds; encoding it in the query asserted it everywhere.
   */
  const { data: counters } = useCounters(connection.id);
  const roundsCounting = counters?.length ?? null;
  const viewedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const key = `page:${readOnly ? 1 : 0}`;
    if (viewedKeyRef.current === key) return;
    viewedKeyRef.current = key;
    analyticsEvents.track('handicap_viewed', {
      tab: 'page',
      read_only: readOnly,
      index: currentHandicap,
      rounds_counting: roundsCounting,
    });
  }, [readOnly, currentHandicap, roundsCounting]);

  const parked = syncHealth.kind === 'parked';
  const showReauthBanner = !readOnly && (reauthRequired || parked);

  return (
    /* SNAGS_01 §B: NO LOCAL NUMBER. HandicapPage already pays the shared
       CHROME_CLEARANCE (src/lib/chromeClearance.ts) — the measured island
       height plus CHROME_TOP_GAP + CHROME_BREATHING, from the island's BOTTOM
       edge — so this page-level 32 was a second, hero-sized clearance stacked
       on top of it. Removed; the shared constant is the only owner. */
    <div className="ph106-root">
      {showReauthBanner && <div className="ph106-reauth">{parked ? <p data-sync-parked>{SYNC_PARKED_COPY}</p> : <><b>{COPY106.reconnectTitle}</b><p>{reauthCopy(connection.last_synced_at)}</p></>}<Button type="button" variant="ghost" className="ph106-white-button" onClick={() => navigate('/manage/handicap')}>Reconnect</Button></div>}
      <div className={showReauthBanner ? 'ph106-faded' : undefined}>
      <IndexSection connection={connection} rounds={lastFive} scores={scores ?? []} currentHandicap={currentHandicap}/>
      {/* Brief 227: the owner's own tab only, directly under the index. */}
      {isOwnProfile && !readOnly && <YourNextLine userId={userId} />}
      <WhatsNextSection scores={scores ?? []} currentHandicap={currentHandicap}/>

      {/* 2 — ROUNDS THAT COUNT (the "Next round" dial section was cut in
          phase 1.6: no dial, no score stepper, no course picker) */}
      <RoundsThatCountSection connectionId={connection.id} userId={userId} currentHandicap={currentHandicap} />

      {/* 3 — HOW YOU SCORE A HOLE */}
      <HolesSection userId={userId} connectionId={connection.id} readOnly={readOnly} />

      {/* 4 — RECORDS TO BREAK */}
      <PersonalBestsSection
        connectionId={connection.id}
        userId={userId}
        currentHandicap={currentHandicap}
        viewMode={viewMode}
        ownerFirstName={ownerFirstName}
        history={history ?? []}
      />

      {/* FOOTER — provenance only. */}
      <HandicapFooter
        provider={connection.provider}
        lastSyncedAt={connection.last_synced_at}
      />

      </div>
    </div>
  );
};

export default HandicapDashboard;
