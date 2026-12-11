import React, { useEffect, useMemo, useRef, useState } from 'react';
import { withoutRetiredActivity } from './retiredActivityKinds';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { toast } from '@/lib/toast';
import { useQueryClient } from '@tanstack/react-query';
import { startOfDay, startOfWeek, subDays } from 'date-fns';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { useActiveActor } from '@/context/ActiveActorContext';
import { supabase } from '@/integrations/supabase/client';

import {
  useActivityFeedV2,
  type ActivityFilterV2,
  type ActivityFeedRowV2,
} from './hooks/useActivityFeedV2';
import { useRecordsUnreadCount } from './hooks/useRecordsUnreadCount';
import { markNotificationRead } from './markNotificationRead';
import { GAME_NOTIF_TYPES, ACT } from './components/ledgerKinds';
import { FeaturedMomentCard, pickFeaturedRow } from './components/FeaturedMomentCard';
import { FriendRequestsRail } from './components/FriendRequestsRail';
import { FIGURE } from '@/lib/tokens/type';
import { LedgerRow } from './components/LedgerRow';
import { ActivityActionsSheet } from './components/ActivityActionsSheet';
import { ActivityRowsSkeleton } from '@/components/skeletons/ActivityPageSkeleton';
import { railChipStyle, RAIL_CHIP_GAP } from '@/components/ui/RailChips';
// BRIEF_SUGGESTED_GOLFERS S3.1 / S3.2 - reason-led suggestions inside the feed.
import { SuggestedGolfersBlock } from '@/features/social-suggestions/SuggestedGolfersBlock';
import { NobodySawThatRound } from '@/features/social-suggestions/NobodySawThatRound';
import { PAGE_CANVAS, surfaceWithAlpha } from '@/lib/tokens/surfaces';
import { activityRoundId, useActivityRoundPages } from './hooks/useActivityRoundSummaries';
import { burstKey, burstOpenOrder, burstSegments, foldKey, openOrder, rowCourseId, segmentRows, type FoldSegment } from './activityFoldRules';
import { ActivityFoldedRoundsRow } from './components/ActivityFoldedRoundsRow';
import { ActivityBurstRow } from './components/ActivityBurstRow';
import { useCourseThumbnails } from '@/features/search-v2/hooks/useCourseThumbnails';
import { DockBlur } from '@/features/tourhub/_shared/DockBlur';
import { Z } from '@/config/zIndex';
import { GAME_NOTIF_TYPES as GAME_TYPES_LIST } from './components/ledgerKinds';
import { PageTitle } from '@/features/chrome-v2/PageTitle';
import { IslandDock } from '@/features/chrome-v2/IslandDock';
import { IslandBackCapsule } from '@/features/chrome-v2/IslandBackCapsule';
import { useIslandBackName } from '@/features/chrome-v2/useIslandBackName';
import { useSetChromeLeftSlot } from '@/features/chrome-v2/leftOverride';
import { getPrimaryScrollElement } from '@/lib/getScrollParent';

const SF_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
// BRIEF_ACTIVITY_PAGE_DARK §2.1: these were five light literals declared
// beside the page. They now read from the converted Activity palette so the
// page and its rows cannot diverge.
const INK = ACT.INK;
const INK_60 = ACT.INK_60;
const AMBER = ACT.AMBER;
const AMBER_SOFT = ACT.AMBER_SOFT;
const AMBER_DEEP = ACT.AMBER_DEEP;
const HAIR2 = ACT.HAIR;
const PAGE = ACT.CANVAS;

type ChipKey = 'all' | 'new' | 'mentions' | 'friends' | 'crowns';
const CHIPS: { key: ChipKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'mentions', label: 'Mentions' },
  { key: 'friends', label: 'Friends' },
  // Game family (level ups, crowns, streaks). Server-side these types are
  // excluded from every other chip, so this is their only home in Activity.
  //
  // Label is Records, key is crowns. The key is the RPC's p_filter value and
  // the ?filter=crowns deep link target — it is an API contract, not a
  // display string. The family is thirteen types: level ups, tier
  // near-misses, legends, crowns, three streak types, status changes, rivals
  // and badges. 'Records' was chosen over 'Crowns' and 'Legends' because
  // both of those name two of the thirteen.
  { key: 'crowns', label: 'Records' },
];
const chipToFilter = (c: ChipKey): ActivityFilterV2 =>
  c === 'all' ? null : (c as ActivityFilterV2);

// -- Empty copy per chip ------------------------------------------------
const EMPTY_COPY: Record<ChipKey, { title: string; sub: string }> = {
  all: { title: 'No activity yet', sub: 'When people react, reply, or follow you, it lands here.' },
  new: { title: 'All caught up', sub: 'Nothing new since your last visit.' },
  mentions: { title: 'No mentions yet', sub: 'When someone @-mentions you, it shows up here.' },
  friends: { title: 'No friend activity yet', sub: 'Follow people and their moves will appear here.' },
  crowns: { title: 'No records yet', sub: 'Lowest gross scores, crowns, tiers and streaks land here as you play.' },
};

interface ChipProps {
  docked?: boolean;
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}
const ChipButton: React.FC<ChipProps> = ({ active, label, count, onClick, docked = false }) => (
  <button
    onClick={onClick}
    role={docked ? 'tab' : undefined}
    aria-selected={docked ? active : undefined}
    className="shrink-0 inline-flex items-center transition-all active:opacity-70"
    style={docked ? { height: 34, padding: '0 13px', borderRadius: 13, border: '1px solid var(--island-back-edge)', color: active ? 'var(--island-back-ink)' : INK_60, fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', flex: 'none' } : { ...railChipStyle(active), gap: 6 }}
  >
    {label}
    {typeof count === 'number' && count > 0 && (
      <span
        style={{
          ...FIGURE,
          // READ 11: a chip count is a number a member reads, not a coordinate.
          fontSize: 11,
          padding: '2px 7px',
          borderRadius: 20,
          background: AMBER_SOFT,
          color: AMBER_DEEP,
          lineHeight: 1,
        }}
      >
        {count}
      </span>
    )}
  </button>
);

// -- Section header (dispatch caps) ------------------------------------
const SectionHeader: React.FC<{ label: string; tone?: 'new' | 'date' }> = ({ label, tone = 'date' }) => (
  <div data-eyebrow="activity-page-v2-1"
    style={{
      padding: '18px 18px 8px',
      // READ 11 floor (section headers: TODAY / THIS WEEK / EARLIER).
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: ACT.INK,
      fontFamily: SF_STACK,
    }}
  >
    {label}
  </div>
);

// -- Bucket labels (legacy: new / today / yesterday / thisWeek / earlier)
// From groupNotificationsByDateBucket in src/hooks/useActivityFeed.ts.
const BUCKET_LABELS: Record<'new' | 'today' | 'yesterday' | 'thisWeek' | 'earlier', string> = {
  new: 'New',
  today: 'Today',
  yesterday: 'Yesterday',
  thisWeek: 'This week',
  earlier: 'Earlier',
};

function bucketise(rows: ActivityFeedRowV2[], visitUnreadIds: Set<string>) {
  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = subDays(todayStart, 1);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });

  const newBucket: ActivityFeedRowV2[] = [];
  const today: ActivityFeedRowV2[] = [];
  const yesterday: ActivityFeedRowV2[] = [];
  const thisWeek: ActivityFeedRowV2[] = [];
  const earlier: ActivityFeedRowV2[] = [];

  const seen = new Set<string>();
  for (const r of rows) {
    // visit-snapshot: rows unread at page-open (or arriving unread mid-visit)
    // stay in "New" even if a realtime-triggered refetch returns them read.
    if (!r.is_read || visitUnreadIds.has(r.notif_id)) {
      newBucket.push(r);
      seen.add(r.notif_id);
    }
  }
  for (const r of rows) {
    if (seen.has(r.notif_id)) continue;
    const created = new Date(r.created_at);
    if (created >= todayStart) today.push(r);
    else if (created >= yesterdayStart) yesterday.push(r);
    else if (created >= weekStart) thisWeek.push(r);
    else earlier.push(r);
  }

  return { new: newBucket, today, yesterday, thisWeek, earlier };
}


export const ActivityPageV2: React.FC = () => {
  useHideBottomNav();
  // G2F: Activity opts out of the legacy header; the flush left slot reuses
  // canonical back chrome while retaining its replace-aware push exit callback.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const chipsAnchor = useRef<HTMLDivElement>(null);
  useIslandBackName('Activity', titleRef);

  const navigate = useNavigate();
  const location = useLocation();
  /* A synthesised exit from a push-opened round, or Activity as the session's
     first entry, has nothing safe behind it: go to Clubhouse instead. */
  const goBack = () => {
    const fromPush = (location.state as { exitFromPushRound?: boolean } | null)?.exitFromPushRound === true;
    if (fromPush || location.key === 'default') navigate('/', { replace: true });
    else navigate(-1);
  };
  const backSlot = useMemo(() => <div data-island-flush><IslandBackCapsule label="Go back" onBack={goBack} /></div>, [location.key, location.state, navigate]);
  useSetChromeLeftSlot(backSlot);
  const qc = useQueryClient();
  const { user } = useSupabaseSession();
  const { activeActor } = useActiveActor();
  const { unreadCount } = useUnreadNotifications();

  const recipientActorType: 'personal' | 'business' =
    activeActor?.type === 'business' ? 'business' : 'personal';
  const recipientActorId = activeActor?.id ?? user?.id ?? '';


  // ?filter=crowns deep link: the retired gam NotificationsSheet's entry
  // points land here, so the initial chip honours the query param once.
  const [searchParams] = useSearchParams();
  const initialChip: ChipKey = (() => {
    const f = searchParams.get('filter');
    return CHIPS.some((c) => c.key === f) ? (f as ChipKey) : 'all';
  })();
  const [chip, setChip] = useState<ChipKey>(initialChip);

  // Records chip count — separate head query, see useRecordsUnreadCount (§2.1).
  const { data: recordsUnread = 0 } = useRecordsUnreadCount(
    recipientActorType,
    recipientActorId,
  );
  /**
   * ONE PREDICATE FOR "NEW" (BRIEF_ACTIVITY_NEW_TAB_AND_LIKE_COUNTS §1.3).
   *
   * The server's p_filter='new' is `n.is_read = false`, evaluated at request
   * time. The chip count and the NEW section are `!is_read || visit-snapshot`,
   * evaluated against the rows already on screen. Those two disagree the moment
   * anything marks read mid-visit, which is exactly the reported fault: chip
   * said 2, the New tab said "all caught up".
   *
   * So the New chip DOES NOT ask the server for a filtered page. It reads the
   * SAME rows the All tab reads and applies the SAME predicate as bucketise().
   * The chip count and the New tab list are then literally the same array and
   * can never diverge.
   */
  const filter = chipToFilter(chip === 'new' ? 'all' : chip);
  const feed = useActivityFeedV2(filter);
  const roundSummaries = useActivityRoundPages(feed.data?.pages ?? []);

  const [sheetRow, setSheetRow] = useState<ActivityFeedRowV2 | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** AC2: open fold identities. Page state only — survives feed refetches,
   * resets when the page unmounts. Opening never marks anything read. */
  const [openFolds, setOpenFolds] = useState<Set<string>>(new Set());

  const firstPage = useMemo(() => withoutRetiredActivity(feed.data?.pages?.[0] ?? []), [feed.data]);
  const allRows: ActivityFeedRowV2[] = useMemo(
    () => withoutRetiredActivity((feed.data?.pages ?? []).flat()),
    [feed.data],
  );


  // Visit snapshot: capture notif_ids that were unread at any point during
  // this visit. Keeps them presented as "New" even after auto-read + a
  // realtime-triggered mid-visit refetch returns them with is_read=true.
  const visitUnreadIds = useRef<Set<string>>(new Set());

  // Records read-scope (§3.1). A REF, not state: it must not re-render and must
  // not reset on a mid-visit refetch. It resets on unmount — one visit.
  const visitedRecordsRef = useRef(false);
  useEffect(() => {
    if (chip === 'crowns') visitedRecordsRef.current = true;
  }, [chip]);
  useEffect(() => {
    for (const r of allRows) {
      if (!r.is_read) visitUnreadIds.current.add(r.notif_id);
    }
  }, [allRows]);

  const featured = useMemo(() => pickFeaturedRow(firstPage), [firstPage]);
  /* Brief 157 §3/§4: ONE thumbnail read per page for every course on screen
     (review rows, bursts and game rows that name a course). */
  const courseIds = useMemo(() => {
    const game = new Set<string>(GAME_TYPES_LIST);
    return allRows.map((r) => {
      if (r.notif_type === 'friend_course_review' || r.notif_type === 'course_review' || r.notif_type === 'course_review_received') return rowCourseId(r);
      if (game.has(r.notif_type)) { const c = (r.data as Record<string, unknown> | null)?.course_id; return typeof c === 'string' ? c : null; }
      return null;
    });
  }, [allRows]);
  const courseThumbs = useCourseThumbnails(courseIds);
  const [docked, setDocked] = useState(false);
  const buckets = useMemo(
    () => bucketise(allRows, visitUnreadIds.current),
    [allRows],
  );


  // Single-row mark-read — the shared one (also used by push taps).
  const markRead = (notifId: string) => markNotificationRead(qc, notifId);

  const openSheet = (row: ActivityFeedRowV2) => {
    setSheetRow(row);
    setSheetOpen(true);
  };

  // -- Auto-read ON EXIT, NEVER ON ARRIVAL ----------------------------
  //
  // BRIEF_ACTIVITY_NEW_TAB_AND_LIKE_COUNTS §1.2. This ran on MOUNT, which is
  // the exact failure the Discover "new since you last looked" work already
  // ruled out: the marker is cleared before the member can read it. Landing on
  // Activity flipped every row read, so tapping the New chip (server predicate
  // is_read=false) returned nothing while the chip still counted the visit
  // snapshot. Marking read on view stays — it just happens when they LEAVE.
  //
  // SCOPE (BRIEF_RECORDS_TAB_COUNT_AND_READ_SCOPE §2): game-family types are
  // swept ONLY IF the Records tab was actually viewed during this visit.
  // The same principle that moved this to exit applies to the scope — a
  // count the member never saw must not be cleared by a visit to a different
  // tab. Records rows are excluded from every other chip server-side
  // (get_activity_feed :107-108), so landing on Activity does not show them
  // and must not read them.
  //
  // Signals: visibilitychange -> hidden (the dependable background signal in
  // the Median WebView, it fires before suspension so the write dispatches)
  // plus unmount, which always fires. Never on mount, tab change or scroll.
  //
  // The stamp (user_profiles.last_notifications_seen_at) is SERVER-SIDE but
  // does NOT go through mark_surface_seen, so GREATEST is not doing the work:
  // monotonicity is enforced here by only writing rows whose current stamp is
  // null or older than this one.
  const markReadOnExitRef = useRef<() => void>(() => {});
  markReadOnExitRef.current = () => {
    if (!recipientActorId || !user?.id) return;
    const now = new Date().toISOString();
    void (async () => {
      let sweep = supabase
        .from('notifications')
        // Both columns, always — see §2. `read` is abandoned but must not
        // drift further apart from is_read.
        .update({ is_read: true, read: true })
        .eq('recipient_actor_type', recipientActorType)
        .eq('recipient_actor_id', recipientActorId)
        .eq('is_read', false)
        .neq('type', 'friend_request')
        .lte('created_at', now);
      if (!visitedRecordsRef.current) {
        sweep = sweep.not('type', 'in', `(${GAME_NOTIF_TYPES.join(',')})`);
      }
      await sweep;
      await supabase
        .from('user_profiles')
        .update({ last_notifications_seen_at: now })
        .eq('id', user.id)
        .or(`last_notifications_seen_at.is.null,last_notifications_seen_at.lt.${now}`);
      qc.invalidateQueries({ queryKey: ['activity-unread-count'] });
      qc.invalidateQueries({ queryKey: ['actor-unread-counts'] });
      qc.invalidateQueries({ queryKey: ['records-unread-count'] });
    })();
  };

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) markReadOnExitRef.current();
    };
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      markReadOnExitRef.current();
    };
  }, []);


  // -- Mark-all-read (actor-scoped) -----------------------------------
  const handleMarkAllRead = async () => {
    if (!user?.id || !recipientActorId) return;
    const now = new Date().toISOString();
    const { error: notifErr } = await supabase
      .from('notifications')
      // Both read-state columns (§2).
      .update({ is_read: true, read: true })
      .eq('recipient_actor_type', recipientActorType)
      .eq('recipient_actor_id', recipientActorId)
      .eq('is_read', false)
      .neq('type', 'friend_request')
      .lte('created_at', now);
    const { error: seenErr } = await supabase
      .from('user_profiles')
      .update({ last_notifications_seen_at: now })
      .eq('id', user.id)
      // Monotonic: the stamp only ever moves forwards.
      .or(`last_notifications_seen_at.is.null,last_notifications_seen_at.lt.${now}`);
    if (notifErr || seenErr) {
      toast.error("Couldn't mark all read. Try again.");
      return;
    }
    // Explicit "mark all read" is the ONE place the visit snapshot is dropped:
    // the member asked for the New marker to go, so the chip must fall to 0.
    visitUnreadIds.current.clear();
    // Explicit mark-all clears Records too, so a later exit in this same visit
    // cannot re-run a sweep that has nothing left to do (§3.4).
    visitedRecordsRef.current = false;
    qc.invalidateQueries({ queryKey: ['activity-v2'] });
    qc.invalidateQueries({ queryKey: ['activity-feed'] });
    qc.invalidateQueries({ queryKey: ['activity-unread-count'] });
    qc.invalidateQueries({ queryKey: ['actor-unread-counts'] });
    qc.invalidateQueries({ queryKey: ['records-unread-count'] });

    toast.success('All caught up');
  };



  // -- Infinite sentinel ----------------------------------------------
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [hasUserScrolled, setHasUserScrolled] = useState(false);
  useEffect(() => {
    const scroller = getPrimaryScrollElement();
    if (!scroller) return;
    const onScroll = () => setHasUserScrolled(true);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  // New reads the unfiltered All feed. Rows are newest-first, so a loaded read
  // row proves no older page can add another unread row to the visible list.
  const oldestLoadedRow = allRows[allRows.length - 1];
  const canFetchNextPage = chip !== 'new' || Boolean(oldestLoadedRow && !oldestLoadedRow.is_read);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && canFetchNextPage && feed.hasNextPage && !feed.isFetchingNextPage) {
            feed.fetchNextPage();
          }
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [canFetchNextPage, feed.hasNextPage, feed.isFetchingNextPage, feed.fetchNextPage]);

  const chips = (docked = false) => (
    <div data-activity-chips={docked ? 'docked' : 'in-place'} role={docked ? 'tablist' : undefined} className={docked ? 'flex overflow-x-auto scrollbar-none' : 'px-4 flex overflow-x-auto scrollbar-none'} style={{ gap: RAIL_CHIP_GAP, paddingTop: docked ? 0 : 10, paddingBottom: docked ? 0 : 12, willChange: 'transform' }}>
      {CHIPS.map((c) => (
        <ChipButton
          key={c.key}
          docked={docked}
          active={chip === c.key}
          label={c.label}
          // "New" chip count equals the highlighted rows on screen (same
          // definition as bucketise -> !is_read) so the two never drift.
          count={
            c.key === 'new'
              ? buckets.new.length
              : c.key === 'crowns'
                ? recordsUnread
                : undefined
          }
          onClick={() => setChip(c.key)}
        />
      ))}
    </div>
  );

  const markAllRead = unreadCount > 0 ? (
    <button
      onClick={handleMarkAllRead}
      className="inline-flex items-center active:opacity-70"
      style={{
        gap: 5,
        padding: '6px 4px',
        background: 'transparent',
        border: 'none',
        color: 'hsl(var(--foreground) / 0.75)',
        fontSize: 13,
        fontWeight: 700,
        cursor: 'pointer',
        fontFamily: SF_STACK,
      }}
    >
      <CheckCheck size={14} strokeWidth={2.5} />
      Mark all read
    </button>
  ) : undefined;

  // AC2 §1: folding applies on the All and Friends chips only; the New
  // section/chip, Mentions and Records never fold.
  const foldEnabled = chip === 'all' || chip === 'friends';
  // Brief 157 §2: bursts fold on All, New and Friends (never Mentions/Records).
  const burstEnabled = chip === 'all' || chip === 'new' || chip === 'friends';

  const renderBucket = (
    label: string,
    rows: ActivityFeedRowV2[],
    tone: 'new' | 'date' = 'date',
  ) => {
    if (rows.length === 0) return null;
    const segments = burstSegments(segmentRows(rows, foldEnabled && tone !== 'new'), burstEnabled);
    const openFold = segments.find(
      (s): s is Extract<FoldSegment, { kind: 'fold' }> =>
        s.kind === 'fold' && openFolds.has(foldKey(label, s.rows)),
    );
    const headerLabel = openFold
      ? `${label} · ${openFold.rows.length} golfers posted rounds`
      : label;
    const toggleFold = (key: string, open: boolean) =>
      setOpenFolds((prev) => {
        const next = new Set(prev);
        if (open) next.add(key);
        else next.delete(key);
        return next;
      });
    return (
      <section key={label}>
        <SectionHeader label={headerLabel} tone={tone} />
        <div>
          {segments.map((seg) => {
            if (seg.kind === 'row') {
              return (
                <LedgerRow key={seg.row.notif_id} row={seg.row} roundSummary={roundSummaries.get(activityRoundId(seg.row) ?? '')} onMarkRead={markRead} onLongPress={openSheet} courseThumbs={courseThumbs} />
              );
            }
            if (seg.kind === 'burst') {
              const bKey = burstKey(label, seg.burst, seg.rows);
              if (openFolds.has(bKey)) {
                return (
                  <React.Fragment key={bKey}>
                    {burstOpenOrder(seg.burst, seg.rows).map((r) => (
                      <LedgerRow key={r.notif_id} row={r} onMarkRead={markRead} onLongPress={openSheet} courseThumbs={courseThumbs} />
                    ))}
                    <button type="button" className="activity-fold-less" onClick={() => toggleFold(bKey, false)}>
                      Show less
                    </button>
                  </React.Fragment>
                );
              }
              return <ActivityBurstRow key={bKey} burst={seg.burst} rows={seg.rows} courseThumbs={courseThumbs} onOpen={() => toggleFold(bKey, true)} />;
            }
            const key = foldKey(label, seg.rows);
            if (openFolds.has(key)) {
              return (
                <React.Fragment key={key}>
                  {openOrder(seg.rows, roundSummaries).map((r) => (
                    <LedgerRow key={r.notif_id} row={r} roundSummary={roundSummaries.get(activityRoundId(r) ?? '')} onMarkRead={markRead} onLongPress={openSheet} courseThumbs={courseThumbs} />
                  ))}
                  <button type="button" className="activity-fold-less" onClick={() => toggleFold(key, false)}>
                    Show less
                  </button>
                </React.Fragment>
              );
            }
            return (
              <ActivityFoldedRoundsRow key={key} rows={seg.rows} summaries={roundSummaries} onOpen={() => toggleFold(key, true)} />
            );
          })}
        </div>
      </section>
    );
  };

  // On the New chip the visible rows ARE buckets.new — the same array the chip
  // counts (§1.3/§1.4: the All tab's NEW section is authoritative).
  const isNewChip = chip === 'new';
  const visibleRows = isNewChip ? buckets.new : allRows;

  const isErrored = feed.isError && allRows.length === 0;
  const isEmpty = !feed.isLoading && !feed.isError && visibleRows.length === 0;


  return (
    <ManagePageShell
      title="Activity"
      headerB
      onBack={goBack}
      theme="dark"
    >
      <PageTitle ref={titleRef} title="Activity" trailingAction={markAllRead} />
      <div ref={chipsAnchor}>{chips()}</div>
      <DockBlur visible={docked} rowHeight={34} zIndex={Z.header - 2} />
      <IslandDock anchorRef={chipsAnchor} onShownChange={setDocked}>{() => chips(true)}</IslandDock>
      <div style={{ background: PAGE, fontFamily: SF_STACK, minHeight: '100%' }}>
        {featured && <FeaturedMomentCard row={featured} />}
        <FriendRequestsRail />
        {/* S3.2 - after a round syncs: once per round, 7-day dismissal. */}
        <NobodySawThatRound />

        {feed.isLoading && <ActivityRowsSkeleton buckets={2} />}

        {isErrored && (
          <div data-activity-state="error" style={{ padding: '56px 32px', textAlign: 'center' }}>
            <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', color: INK }}>
              Couldn’t load your activity
            </div>
            <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: 1.45, color: 'rgba(248,250,252,0.62)' }}>
              Check your connection and try again.
            </div>
            <button
              type="button"
              onClick={() => feed.refetch()}
              className="active:opacity-70"
              style={{
                marginTop: 18,
                background: 'transparent',
                color: INK,
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: 12,
                padding: '10px 18px',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: SF_STACK,
              }}
            >
              Try again
            </button>
          </div>
        )}

        {isEmpty && (
          <div data-activity-state="empty" style={{ padding: '56px 32px', textAlign: 'center' }}>
            <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', color: INK }}>
              {EMPTY_COPY[chip].title}
            </div>
            <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: 1.45, color: 'rgba(248,250,252,0.62)' }}>
              {EMPTY_COPY[chip].sub}
            </div>
          </div>
        )}

        {!isEmpty && !isErrored && !feed.isLoading && (
          <div style={{ paddingBottom: 40 }}>
            {isNewChip ? (
              renderBucket(BUCKET_LABELS.new, buckets.new, 'new')
            ) : (
              <>
                {/* S3.1 - the suggestion block sits AFTER the first day group. */}
                {(() => {
                  const rendered = [
                    renderBucket(BUCKET_LABELS.new, buckets.new, 'new'),
                    renderBucket(BUCKET_LABELS.today, buckets.today),
                    renderBucket(BUCKET_LABELS.yesterday, buckets.yesterday),
                    renderBucket(BUCKET_LABELS.thisWeek, buckets.thisWeek),
                    renderBucket(BUCKET_LABELS.earlier, buckets.earlier),
                  ];
                  const firstIdx = rendered.findIndex((n) => n !== null);
                  const out: React.ReactNode[] = [];
                  rendered.forEach((node, i) => {
                    if (node) out.push(node);
                    if (i === firstIdx) out.push(<SuggestedGolfersBlock key="suggested" />);
                  });
                  return out;
                })()}
              </>
            )}

            <div ref={sentinelRef} style={{ height: 1 }} />
            {feed.isFetchingNextPage && hasUserScrolled && chip !== 'new' && feed.hasNextPage && (
              <div style={{ padding: '8px 0' }}>
                <ActivityRowsSkeleton buckets={1} />
              </div>
            )}
          </div>
        )}

        <ActivityActionsSheet
          open={sheetOpen}
          row={sheetRow}
          onClose={() => setSheetOpen(false)}
        />
      </div>
    </ManagePageShell>
  );
};

export default ActivityPageV2;
