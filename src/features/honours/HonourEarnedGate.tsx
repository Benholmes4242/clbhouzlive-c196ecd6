/** Brief 225 §5 — the moment a new tier is earned. Mounted once in the app
 *  shell. Reads the member's unseen honours on open, on resume and when an
 *  honour link is followed; shows ONE sheet at a time, best tier first, and
 *  only while nothing else is open. An event is marked seen as it is shown.
 *  Brief 227 §6: unseen status events are read too and come first, best tier
 *  first, then honours; both are marked seen through the one existing write. */
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import Pressable from '@/components/ui/Pressable';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from './HonourMedal';
import { honoursKeys, markHonoursSeen, useUnseenHonours } from './useHonours';
import { HONOURS_SECTION_LINK, bestFirst, earnedBody, earnedTitle, rarityLine, shareText, tierTone } from './honourRules';
import type { UnseenHonour } from './honourTypes';
import type { UnseenStatus } from './statusTypes';
import { statusKeys, useUnseenStatus } from './useStatus';
import { StatusEarnedSheet } from '@/features/status/StatusEarnedSheet';
import { STATUS_NEXT_LINK, statusBestFirst } from '@/features/status/statusRules';
import { somethingElseIsOpen } from './honourSheetAvailability';
import type { UnseenTitle } from './titleTypes';
import { markTitlesSeen, titlesKeys, useUnseenTitles } from './useTitles';
import { TitleEarnedSheet } from '@/features/titles/TitleEarnedSheet';
import { CourseStatusMoment } from '@/features/course-status/CourseStatusMoment';
import { markCourseStatusSeen, useUnseenCourseStatus } from '@/features/course-status/useCourseStatus';
import { insightsLink } from '@/features/course-status/courseStatusRules';
import type { UnseenCourseStatus } from '@/features/course-status/courseStatusTypes';
import './honours.css';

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

type Moment = { type: 'title'; key: string; event: UnseenTitle } | { type: 'status'; key: string; event: UnseenStatus } | { type: 'honour'; key: string; event: UnseenHonour }
  | { type: 'course'; key: string; event: UnseenCourseStatus };

export const HonourEarnedGate: React.FC = () => {
  const { user } = useSupabaseSession();
  const userId = user?.id ?? null;
  const client = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const unseen = useUnseenHonours(!!userId);
  const unseenStatus = useUnseenStatus(!!userId);
  /* Brief 235 §3: unseen titles are read alongside and come first; they are rarer. */
  const unseenTitles = useUnseenTitles(!!userId);
  /* Brief 247 §6: a club's course status, read once per app open for the signed-in
     member whatever account they act as; it comes after the member's own moments. */
  const unseenCourse = useUnseenCourseStatus(!!userId);
  const [current, setCurrent] = React.useState<Moment | null>(null);
  /** Shown in this session: never offered twice, whatever a refetch returns. */
  const shown = React.useRef<Set<string>>(new Set());
  const [tick, setTick] = React.useState(0);

  /* On resume. */
  React.useEffect(() => {
    if (!userId) return;
    const onVisible = () => {
      if (document.hidden) return;
      void client.invalidateQueries({ queryKey: honoursKeys.unseen });
      void client.invalidateQueries({ queryKey: statusKeys.unseen });
      void client.invalidateQueries({ queryKey: titlesKeys.unseen });
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [userId, client]);

  /* When an honour push or Activity row is opened (both arrive on ?honour=). */
  const followed = new URLSearchParams(location.search).get('honour');
  React.useEffect(() => {
    if (userId && followed) void client.invalidateQueries({ queryKey: honoursKeys.unseen });
  }, [userId, followed, client]);
  const followedTitle = new URLSearchParams(location.search).get('title');
  React.useEffect(() => {
    if (userId && followedTitle) void client.invalidateQueries({ queryKey: titlesKeys.unseen });
  }, [userId, followedTitle, client]);

  /* Status first, best tier first, then honours. Honours wait for the status
     read to settle, so a slow status read can never be overtaken. */
  const titlesSettled = !unseenTitles.isPending && !unseenTitles.isFetching;
  const statusSettled = !unseenStatus.isPending && !unseenStatus.isFetching;
  const queue = React.useMemo(
    () => {
      /* Titles first, in the server's order; status and honours wait for that read. */
      const titles: Moment[] = (unseenTitles.data ?? []).map((event) => ({ type: 'title', key: `title:${event.id}`, event }));
      const status: Moment[] = titlesSettled ? statusBestFirst(unseenStatus.data ?? []).map((event) => ({ type: 'status', key: `status:${event.id}`, event })) : [];
      const honours: Moment[] = titlesSettled && statusSettled ? bestFirst(unseen.data ?? []).map((event) => ({ type: 'honour', key: `honour:${event.id}`, event })) : [];
      const honoursSettled = !unseen.isPending && !unseen.isFetching;
      const course: Moment[] = titlesSettled && statusSettled && honoursSettled && unseenCourse.data
        ? [{ type: 'course', key: `course:${unseenCourse.data.event_id}`, event: unseenCourse.data }] : [];
      return [...titles, ...status, ...honours, ...course].filter((moment) => !shown.current.has(moment.key));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [unseen.data, unseenStatus.data, unseenTitles.data, unseenCourse.data, unseen.isPending, unseen.isFetching, statusSettled, titlesSettled, current],
  );
  const next = queue[0] ?? null;
  const nextKey = next?.key ?? null;

  React.useEffect(() => {
    if (!userId || current || !next) return;
    if (somethingElseIsOpen()) {
      const id = window.setTimeout(() => setTick((n) => n + 1), WAIT_MS);
      return () => window.clearTimeout(id);
    }
    shown.current.add(next.key);
    setCurrent(next);
    /* Seen as it is shown, not when it is dismissed. */
    if (next.type === 'title') {
      void markTitlesSeen([next.event.id]);
      void analyticsEvents.track('title_earned_shown', { kind: next.event.kind, scope: next.event.scope_key, year: next.event.year });
      return;
    }
    if (next.type === 'course') {
      void markCourseStatusSeen(next.event.event_id);
      void analyticsEvents.track('course_status_moment_shown', { tier: next.event.tier });
      return;
    }
    void markHonoursSeen([next.event.id]);
    if (next.type === 'status') void analyticsEvents.track('status_earned_shown', { tier: next.event.tier });
    else void analyticsEvents.track('honour_earned_shown', { kind: next.event.kind, scope: next.event.scope_key ?? '', tier: next.event.tier });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, current, nextKey, tick]);

  if (!userId || !current) return null;
  const close = () => setCurrent(null);
  if (current.type === 'title') {
    return <TitleEarnedSheet event={current.event} userId={userId} onClose={close}
      onSee={() => { close(); afterSheetHistorySettled(() => navigate(HONOURS_SECTION_LINK)); }} />;
  }
  if (current.type === 'course') {
    const business = current.event.business_id;
    return <CourseStatusMoment event={current.event} onClose={close}
      onSee={() => { close(); if (business) afterSheetHistorySettled(() => navigate(insightsLink(business))); }} />;
  }
  if (current.type === 'status') {
    return <StatusEarnedSheet event={current.event} userId={userId} onClose={close}
      onSee={() => { close(); afterSheetHistorySettled(() => navigate(STATUS_NEXT_LINK)); }} />;
  }
  return <HonourEarnedSheet event={current.event} userId={userId} onClose={close}
    onSee={() => { close(); afterSheetHistorySettled(() => navigate(HONOURS_SECTION_LINK)); }} />;
};

export default HonourEarnedGate;
