/** Brief 50 Part B (Ben's ruling) — opt-in played tick for BrowseCourseCard and
 * CourseListRow on the Courses and Top 100 lists only. The tick is a SIBLING of
 * the card's button (never nested), so tapping it never opens the course.
 * Brief 80B: reviewed list entries have a pill but no tick; Top 100 never
 * reserves a you-line slot. Courses retains its existing latched line slot. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayedCourses } from '@/hooks/played/usePlayedCourses';
import { useSetCoursePlayed } from '@/hooks/played/useSetCoursePlayed';
import { isPlayed, viewerPill, youLine, type TickSource } from '@/hooks/played/playedRules';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { CheckIcon } from './PlayedIcons';
import { pinPlayedTick } from './playedTickPin';
import './played.css';

export type PlayedTickSource = Extract<TickSource, 'courses_list' | 'top100_list'>;

export function usePlayedTick(courseId: string, source: PlayedTickSource | undefined) {
  const played = usePlayedCourses();
  const { toggle, toggleAndSettle } = useSetCoursePlayed();
  const on = Boolean(source) && Boolean(played.userId);
  const entry = played.get(courseId);
  return {
    on,
    entry,
    source,
    pill: on ? viewerPill(entry) : null,
    ready: played.isSuccess || !played.userId,
    toggle,
    toggleAndSettle,
  };
}
export type Tick = ReturnType<typeof usePlayedTick>;

/** No opt-in: no hooks, no tick, no pill. */
export const OFF_TICK: Tick = {
  on: false,
  entry: undefined,
  source: undefined,
  pill: null,
  ready: true,
  toggle: () => false,
  toggleAndSettle: () => false,
};

/** Mounts the played hooks only for opted-in cards (Ben ruling, Brief 50). */
export function WithPlayedTick({ courseId, source, render }: { courseId: string; source: PlayedTickSource; render: (tick: Tick) => React.ReactElement }) {
  return render(usePlayedTick(courseId, source));
}

export function PlayedPill({ status }: { status: 'rated' | 'played' | null }) {
  if (!status) return null;
  return <span className="pl-vp" data-viewer-pill={status}>{status === 'rated' ? 'REVIEWED' : 'PLAYED'}</span>;
}

export function PlayedTickButton({ courseId, name, variant, tick }: { courseId: string; name: string; variant: 'card' | 'row'; tick: Tick }) {
  if (!tick.on || !tick.source || tick.entry?.via_rating) return null;
  const source = tick.source;
  const active = isPlayed(tick.entry);
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    pinPlayedTick(e.currentTarget, () => tick.toggleAndSettle(tick.entry, courseId, name, source));
  };
  return variant === 'card'
    ? <button type="button" className="pl-tk" data-on={active} aria-pressed={active} aria-label={active ? `${name} played` : `Mark ${name} as played`} onClick={onClick}>
        <span><CheckIcon size={12.8} /></span>
      </button>
    : <button type="button" className="pl-rtk" aria-pressed={active} aria-label={active ? `${name} played` : `Mark ${name} as played`} onClick={onClick}>
        <span className="pl-cb" data-on={active}><CheckIcon size={14} /></span>
      </button>;
}

/** The first arrived played state owns this card's line slot for the mount.
 * Existing slots retain their measured height and hide their content on
 * untick; cards without an initial line never grow one mid-visit. */
export function PlayedYouLine({ courseId, tick }: { courseId: string; tick: Tick }) {
  const navigate = useNavigate();
  const line = tick.on ? youLine(tick.entry) : null;
  const initialHasLine = React.useRef<boolean | null>(null);
  if (initialHasLine.current === null && tick.ready) initialHasLine.current = Boolean(line);
  const keepSlot = initialHasLine.current === true;
  const slotRef = React.useRef<HTMLDivElement>(null);
  const [slotHeight, setSlotHeight] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    if (!keepSlot || slotHeight !== null || !slotRef.current) return;
    const height = slotRef.current.getBoundingClientRect().height;
    if (height > 0) setSlotHeight(height);
  }, [keepSlot, slotHeight]);

  if (!tick.on || !keepSlot || tick.source === 'top100_list') return null;
  const style: React.CSSProperties = {
    visibility: line ? 'visible' : 'hidden',
    ...(slotHeight !== null ? { height: slotHeight, boxSizing: 'border-box', overflow: 'hidden' } : null),
  };
  return <div ref={slotRef} className="pl-you" data-you-line={line?.kind ?? 'empty'} aria-hidden={line ? undefined : true} style={style}>
    {line?.kind === 'rated' ? <span>You rated it <span className="sc">{line.rating}</span></span> : null}
    {line?.kind === 'unrated' ? <>
      <span>{line.text}</span>
      <button type="button" onClick={(e) => { e.stopPropagation(); analyticsEvents.track('played_rate_tap', { course_id: courseId, source: tick.source }); navigate(`/courses/${courseId}/rate`); }}>Rate it ›</button>
    </> : null}
  </div>;
}
