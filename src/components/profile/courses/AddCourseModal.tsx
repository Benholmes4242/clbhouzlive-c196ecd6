/**
 * AddCourseModal - the ONE Top 10 sheet (Brief 162, signed-off mock162_top_ten_sheet.html).
 *
 * Fixed header, order switch and hint; only the list scrolls (its own body,
 * masked at the foot, ending with the 24px end gutter). Rows drag from the
 * handle only and renumber live; a tap opens one action band. Remove is
 * deferred five seconds behind an Undo toast, then commits remove + compacted
 * pinned reorder so the saved ten matches what was shown. Any failed write
 * refetches the server's ten and shows one app-owned error toast.
 *
 * PRESERVED: dnd-kit sensors, restrictToVerticalAxis, handleDragEnd's
 * arrayMove + reorderTopTen is_pinned rule, pick(), confirmSwap()'s
 * remove-then-add, goAuto()'s delete-and-refetch, goMine(), the hook's
 * mutations and every analytics event. The By-your-scores order is exactly
 * get_top_ten_block's; it is never re-sorted here.
 *
 * Ranks come from useCourseListRanks (the membership authority).
 * TOPTEN_SHEET_1: the end gutter belongs to the scroll body; BottomSheet owns safe-area padding.
 */
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserCourseActivity } from '@/hooks/useUserCourseActivity';
import { useUserTopTenCourses, type TopTenCourse } from '@/hooks/useUserTopTenCourses';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Search, X, ArrowLeft, Plus, Check, AlertCircle } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { toast } from '@/lib/toast';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { A, SANS, FIGS } from '@/features/courses/components/holes/analytical/tokens';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { useCourseListRanks, formatListRank, type ListRank } from '@/lib/courses/listRank';
import { numberWord } from '@/lib/text/numbers';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { openRequestCourseSheet } from '@/components/courses/requestCourseSheetStore';

// Mock162 values.
const RULE = 'rgba(255,255,255,0.08)';
const CIRCLE = 'rgba(255,255,255,0.08)';
const SUB = 'rgba(248,250,252,0.62)';
const HINT = 'rgba(248,250,252,0.5)';
const FAINT = 'rgba(248,250,252,0.38)';
const CARD = '#16161A';
const LIFT = '#1E1E23';
const RED = '#F0616D';
const BLACK = '#0A0A0C';
const BLOCK = 'rgba(255,255,255,0.06)';
const SCROLL_MASK = 'linear-gradient(to bottom, #000 calc(100% - 40px), transparent)';
const UNDO_MS = 5000;
const ERROR_MS = 4000;

const regionOf = (c: { sub_country?: string | null; region?: string | null; country?: string | null }) =>
  c.sub_country || c.region || c.country || null;
const fmt = (v: number | null | undefined) => (v != null ? Number(v).toFixed(1) : null);

interface AddCourseModalProps {
  userId: string;
  onClose: () => void;
  existingCourseIds: string[];
  /** 'add' opens straight onto the add panel for the first empty position. */
  initialTab?: 'manage' | 'add';
}

type PickCourse = {
  id: string; name: string; country?: string | null; sub_country?: string | null;
  region?: string | null; thumbnail_image?: string | null;
};

type Dims = { gap: number; handle: number; rank: number; rankSize: number; photoW: number; photoH: number; photoR: number; fig: number; figSize: number; labSize: number; labTrack: string };
const WIDE: Dims = { gap: 10, handle: 20, rank: 22, rankSize: 17, photoW: 56, photoH: 42, photoR: 10, fig: 42, figSize: 16, labSize: 9, labTrack: '0.14em' };
const NARROW: Dims = { gap: 8, handle: 14, rank: 18, rankSize: 15, photoW: 44, photoH: 34, photoR: 9, fig: 38, figSize: 15, labSize: 8.5, labTrack: '0.06em' };

function useNarrow() {
  const q = '(max-width: 359px)';
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;
  const [narrow, setNarrow] = useState(get);
  useEffect(() => {
    const m = window.matchMedia?.(q);
    if (!m) return;
    const on = () => setNarrow(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return narrow;
}

const ellipsis: React.CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const clamp2: React.CSSProperties = { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' };
const btnReset: React.CSSProperties = { background: 'transparent', border: 'none', padding: 0, fontFamily: SANS, cursor: 'pointer', color: 'inherit' };
const circle: React.CSSProperties = { ...btnReset, width: 32, height: 32, borderRadius: '50%', background: CIRCLE, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: A.INK };
const pill: React.CSSProperties = { ...btnReset, flex: 1, minWidth: 0, height: 40, borderRadius: 999, background: CIRCLE, fontSize: 13, fontWeight: 600, color: A.INK };

const Grip: React.FC = () => (
  <svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true">
    {[3, 9].map((x) => [3, 9, 15].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill={FAINT} />))}
  </svg>
);

const Figure: React.FC<{ value: number | null | undefined; label: string; tone: string; d: Dims; testId: string }> = ({ value, label, tone, d, testId }) => (
  <span data-testid={testId} style={{ width: d.fig, textAlign: 'center', flexShrink: 0 }}>
    <span style={{ display: 'block', fontSize: d.figSize, fontWeight: 700, letterSpacing: '-0.02em', color: value != null ? tone : FAINT, ...FIGS }}>
      {fmt(value) ?? '–'}
    </span>
    <span style={{ display: 'block', marginTop: 3, fontSize: d.labSize, fontWeight: 700, letterSpacing: d.labTrack, textTransform: 'uppercase', color: A.DIM }}>{label}</span>
  </span>
);

// ---- Sortable row ----
const SortableRow: React.FC<{
  course: TopTenCourse;
  first: boolean;
  shownRank: number;
  rank: ListRank;
  d: Dims;
  open: boolean;
  onToggle: () => void;
}> = ({ course, first, shownRank, rank, d, open, onToggle }) => {
  const { t } = useTranslation('profile');
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: course.course_id });
  const line = [regionOf(course), formatListRank(rank)].filter(Boolean).join(' · ');
  return (
    <div
      ref={setNodeRef}
      data-testid="top-ten-row"
      data-course={course.course_id}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 50 : undefined,
        display: 'flex', alignItems: 'center', gap: d.gap, minHeight: 72,
        padding: isDragging ? '10px' : '10px 0',
        margin: isDragging ? '0 -10px' : 0,
        borderTop: !first && !isDragging ? `1px solid ${RULE}` : 'none',
        background: isDragging ? LIFT : 'transparent',
        borderRadius: isDragging ? 14 : 0,
        boxShadow: isDragging ? '0 18px 40px rgba(0,0,0,0.6)' : 'none',
      }}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        data-testid="top-ten-handle"
        aria-label={t('topTen.sheet.reorder', { name: course.name, defaultValue: 'Reorder {{name}}' })}
        style={{ ...btnReset, width: d.handle, alignSelf: 'stretch', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', touchAction: 'none', cursor: 'grab' }}
      >
        <Grip />
      </button>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        data-testid="top-ten-row-open"
        style={{ ...btnReset, flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: d.gap, textAlign: 'left' }}
      >
        <span data-testid="top-ten-rank" style={{ width: d.rank, textAlign: 'right', flexShrink: 0, fontSize: d.rankSize, fontWeight: 700, letterSpacing: '-0.02em', color: A.INK, ...FIGS }}>{shownRank}</span>
        <CourseImageFallback courseId={course.course_id} courseName={course.name} imageUrl={course.thumbnail_image} cssWidth={d.photoW} style={{ width: d.photoW, height: d.photoH, borderRadius: d.photoR, flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.25, color: A.INK, ...clamp2 }}>{course.name}</span>
          {line && <span style={{ display: 'block', marginTop: 3, fontSize: 12, color: HINT, ...ellipsis, ...FIGS }}>{line}</span>}
        </span>
        <Figure testId="top-ten-you" value={course.rating ?? null} label={t('topTen.you', { defaultValue: 'You' })} tone={A.INK} d={d} />
        <Figure testId="top-ten-golfers" value={course.golfers_score ?? null} label={t('topTen.golfers', { defaultValue: 'Golfers' })} tone={SUB} d={d} />
      </button>
    </div>
  );
};

const joinNames = (names: string[]) =>
  names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

// =====================================================================
export const AddCourseModal: React.FC<AddCourseModalProps> = ({ userId, onClose, initialTab }) => {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const d = useNarrow() ? NARROW : WIDE;

  const { data: userActivity = [] } = useUserCourseActivity(userId);
  const { addCourse, removeCourseAsync, reorderTopTen, reorderTopTenAsync, topTen: rawTopTen, isLoading } = useUserTopTenCourses(userId);
  const topTen = useMemo(() => [...rawTopTen].sort((a, b) => a.position - b.position), [rawTopTen]);

  const [addAt, setAddAt] = useState<number | null>(null);
  const [didInit, setDidInit] = useState(false);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [confirmAuto, setConfirmAuto] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [swapFor, setSwapFor] = useState<PickCourse | null>(null);
  const [swapChoice, setSwapChoice] = useState<string | null>(null);
  const [swapAll, setSwapAll] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hiddenId, setHiddenId] = useState<string | null>(null);
  const [toastState, setToastState] = useState<{ kind: 'removed'; name: string } | { kind: 'error' } | null>(null);

  // ---- Toasts and error recovery ----
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (next: typeof toastState, ms: number) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastState(next);
    toastTimer.current = setTimeout(() => setToastState(null), ms);
  };
  const fail = () => {
    void queryClient.refetchQueries({ queryKey: ['user-top-ten-courses', userId], exact: true, type: 'all' });
    showToast({ kind: 'error' }, ERROR_MS);
  };

  // ---- Deferred removal (§4) ----
  const pending = useRef<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const topTenRef = useRef(topTen);
  topTenRef.current = topTen;
  const commitPending = () => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    clearTimeout(p.timer);
    const remaining = topTenRef.current.filter((c) => c.course_id !== p.id);
    const compacted = remaining.map((c, i) => ({ course_id: c.course_id, position: i + 1, is_pinned: true }));
    // Brief 162b: mutateAsync in one detached sequence, so closing or unmounting cannot drop the compaction.
    void (async () => {
      try { await removeCourseAsync(p.id); await reorderTopTenAsync(compacted); } catch { onFailure(); }
    })();
    setHiddenId(null);
    setToastState((s) => (s?.kind === 'removed' ? null : s));
  };
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const failRef = useRef(fail);
  failRef.current = fail;
  const onFailure = () => {
    if (mounted.current) failRef.current();
    else toast.error(t('topTen.sheet.saveErrorClosed', { defaultValue: "Couldn't save your top 10. Try again." }));
  };
  const commitRef = useRef(commitPending);
  commitRef.current = commitPending;
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    commitRef.current();
  }, []);

  const startRemove = (c: TopTenCourse) => {
    commitPending();
    setOpenId(null);
    setHiddenId(c.course_id);
    pending.current = { id: c.course_id, timer: setTimeout(() => commitRef.current(), UNDO_MS) };
    showToast({ kind: 'removed', name: c.name }, UNDO_MS);
  };
  const undo = () => {
    const p = pending.current;
    if (p) clearTimeout(p.timer);
    pending.current = null;
    setHiddenId(null);
    setToastState(null);
  };
  const close = () => { commitPending(); onClose(); };

  // The ten as shown: a pending removal closes up and renumbers 1..n.
  const shown = useMemo(() => (hiddenId ? topTen.filter((c) => c.course_id !== hiddenId) : topTen), [topTen, hiddenId]);
  const positionOf = (c: TopTenCourse, i: number) => (hiddenId ? i + 1 : c.position);
  const used = new Set(shown.map(positionOf));
  const emptyPositions = Array.from({ length: 10 }, (_, i) => i + 1).filter((p) => !used.has(p));

  // initialTab 'add' lands on the add panel for the first empty position.
  useEffect(() => {
    if (didInit || initialTab !== 'add') return;
    if (rawTopTen.length === 0 && emptyPositions.length === 10) { setAddAt(1); setDidInit(true); return; }
    setAddAt(emptyPositions[0] ?? 10);
    setDidInit(true);
  }, [didInit, initialTab, rawTopTen.length, emptyPositions]);

  // DnD sensors — preserved verbatim
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = topTen.findIndex((c) => c.course_id === active.id);
      const newIndex = topTen.findIndex((c) => c.course_id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = arrayMove(topTen, oldIndex, newIndex);
        reorderTopTen(newOrder.map((c, i) => ({
          course_id: c.course_id,
          position: i + 1,
          is_pinned: c.is_pinned || (c.position !== i + 1),
        })), { onError: fail });
      }
    }
  }, [topTen, reorderTopTen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live renumbering: the order arrayMove would give.
  const projected = useMemo(() => {
    if (!activeId || !overId) return null;
    const ai = shown.findIndex((c) => c.course_id === activeId);
    const oi = shown.findIndex((c) => c.course_id === overId);
    if (ai === -1 || oi === -1) return null;
    return new Map(arrayMove(shown, ai, oi).map((c, i) => [c.course_id, i + 1]));
  }, [activeId, overId, shown]);

  // ---- Played courses (useUserCourseActivity, excluding the ten) ----
  const inTen = useMemo(() => new Set(topTen.map((c) => c.course_id)), [topTen]);
  const activityById = useMemo(() => new Map(userActivity.map((a) => [a.course_id, a])), [userActivity]);
  const playedIds = useMemo(() => userActivity.map((a) => a.course_id).filter((id) => !inTen.has(id)), [userActivity, inTen]);

  const { data: played = [] } = useQuery({
    queryKey: ['user-played-courses-for-top10', userId, playedIds],
    enabled: playedIds.length > 0,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('golf_courses')
        .select('id, name, country, sub_country, region, thumbnail_image')
        .in('id', playedIds);
      if (error) throw error;
      return (data || []) as PickCourse[];
    },
  });

  const q = query.trim();
  const { data: searchHits = [], isFetching: searching } = useQuery({
    queryKey: ['top10-sheet-search', q],
    enabled: addAt != null && q.length >= 2,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('golf_courses')
        .select('id, name, country, sub_country, region, thumbnail_image')
        .ilike('name', `%${q}%`)
        .limit(20);
      if (error) throw error;
      return ((data || []) as PickCourse[]).filter((c) => !inTen.has(c.id));
    },
  });

  const playedShown = useMemo(() => {
    const list = q ? played.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())) : played;
    return [...list].sort((a, b) => (activityById.get(b.id)?.rating_value ?? -1) - (activityById.get(a.id)?.rating_value ?? -1));
  }, [played, q, activityById]);
  const playedSet = new Set(playedShown.map((c) => c.id));
  const otherHits = q.length >= 2 ? searchHits.filter((c) => !playedSet.has(c.id)) : [];

  const { data: rankMap } = useCourseListRanks([
    ...topTen.map((c) => c.course_id), ...playedShown.map((c) => c.id), ...otherHits.map((c) => c.id),
  ]);
  const rankOf = (id: string): ListRank => rankMap?.get(id) ?? null;

  // ---- Actions ----
  const hasPins = topTen.some((c) => c.is_pinned);

  const goAuto = async () => {
    setConfirmAuto(false);
    try {
      const { error } = await supabase.from('user_top_ten_courses').delete().eq('user_id', userId);
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ['user-top-ten-courses'], refetchType: 'all' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['top-ten-block'] }),
        queryClient.invalidateQueries({ queryKey: ['top-ten-post-blocks'] }),
      ]);
    } catch {
      fail();
    }
  };
  const goMine = () => {
    if (hasPins || topTen.length === 0) return;
    reorderTopTen(topTen.map((c) => ({ course_id: c.course_id, position: c.position, is_pinned: true })), { onError: fail });
  };

  const rate = (id: string) => { close(); navigate(`/courses/${id}/rate`); };
  const openCourse = (id: string) => { close(); navigate(`/courses/${id}`); };

  const closeAdd = () => { setAddAt(null); setQuery(''); setSwapFor(null); setSwapChoice(null); setSwapAll(false); };
  const openAdd = (p: number) => { commitPending(); setOpenId(null); setAddAt(p); };

  const pick = (c: PickCourse) => {
    if (addAt == null) return;
    if (topTen.length >= 10) { setSwapFor(c); setSwapChoice(null); setSwapAll(false); return; }
    const position = addAt;
    const snapshot = topTen.map((x) => ({ course_id: x.course_id, position: x.position, is_pinned: x.is_pinned }));
    addCourse(c.id, {
      // Land it AT the tapped position: restate the list with the new entry pinned there.
      onSuccess: () => {
        reorderTopTen([...snapshot.filter((x) => x.position !== position), { course_id: c.id, position, is_pinned: true }], { onError: fail });
        analyticsEvents.track('profile_top10_slot_filled', { course_id: c.id, position });
      },
      onError: fail,
    });
    closeAdd();
  };

  const confirmSwap = () => {
    if (!swapFor || !swapChoice) return;
    const out = topTen.find((x) => x.course_id === swapChoice);
    if (!out) return;
    const incoming = swapFor;
    // Brief 162b: remove then land the incoming course at the vacated position in one detached
    // sequence; reorder writes the pinned ten and clears its exclusion, as addCourse would.
    const next = topTen.map((x) => (x.course_id === out.course_id
      ? { course_id: incoming.id, position: out.position, is_pinned: true }
      : { course_id: x.course_id, position: x.position, is_pinned: true }));
    void (async () => {
      try {
        await removeCourseAsync(out.course_id);
        await reorderTopTenAsync(next);
        analyticsEvents.track('profile_top10_slot_filled', { course_id: incoming.id, position: out.position });
      } catch { onFailure(); }
    })();
    closeAdd();
  };

  // ---- Header ----
  const adding = addAt != null;
  const swapping = adding && !!swapFor;
  const titleText = swapping
    ? t('topTen.sheet.fullTitle', { defaultValue: 'Your ten is full' })
    : adding
      ? t('topTen.sheet.slotTitle', { word: numberWord(addAt!, false), defaultValue: 'Your number {{word}}' })
      : t('topTen.sheet.title', { defaultValue: 'Your top 10' });
  const subText = swapping
    ? t('topTen.sheet.fullSub', { name: swapFor!.name, defaultValue: 'Choose the course {{name}} replaces.' })
    : adding
      ? t('topTen.sheet.addSub', { defaultValue: "Pick a course you've played, or search any course." })
      : isLoading ? '' : t('topTen.sheet.countCourses', { count: shown.length, defaultValue: '{{count}} of 10 courses' });

  const header = (
    <div style={{ padding: '8px 16px 0', display: 'flex', alignItems: 'flex-start', gap: 12, flexShrink: 0 }}>
      {adding && (
        <button type="button" aria-label={t('topTen.sheet.back', { defaultValue: 'Back' })} onClick={swapping ? () => { setSwapFor(null); setSwapChoice(null); setSwapAll(false); } : closeAdd} style={circle}>
          <ArrowLeft size={16} strokeWidth={2.4} />
        </button>
      )}
      <div style={{ flex: 1, minWidth: 0, paddingTop: 6 }}>
        <div id="add-course-title" style={{ fontSize: 21, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.05, color: A.INK }}>{titleText}</div>
        <div data-testid="top-ten-sub" style={{ marginTop: 6, fontSize: 13, color: SUB, minHeight: 16, ...FIGS }}>{subText}</div>
      </div>
      <div style={{ flexShrink: 0 }}>
        <button type="button" aria-label={t('topTen.sheet.close', { defaultValue: 'Close' })} onClick={close} style={circle}>
          <X size={14} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );

  // ---- Order switch, hint, confirm card ----
  const seg = (on: boolean): React.CSSProperties => ({
    ...btnReset, flex: 1, minWidth: 0, borderRadius: 9, fontSize: 13, fontWeight: 600,
    color: on ? A.INK : SUB, background: on ? 'rgba(255,255,255,0.12)' : 'transparent',
  });
  const mine = isLoading || hasPins;
  const orderBar = (
    <div style={{ flexShrink: 0 }}>
      <div style={{ margin: '16px 16px 0', height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.06)', padding: 3, display: 'flex', boxSizing: 'border-box' }}>
        <button type="button" aria-pressed={mine} style={seg(mine)} onClick={goMine}>{t('topTen.sheet.myOrder', { defaultValue: 'My order' })}</button>
        <button type="button" aria-pressed={!mine} style={seg(!mine)} onClick={() => { if (hasPins) setConfirmAuto(true); }}>{t('topTen.sheet.byScores', { defaultValue: 'By your scores' })}</button>
      </div>
      <div style={{ padding: '10px 16px 2px', fontSize: 12.5, lineHeight: 1.4, color: HINT }}>
        {mine
          ? t('topTen.sheet.hintMine', { defaultValue: 'Hold the handle and drag to reorder. Tap a course for more.' })
          : t('topTen.sheet.hintScores', { defaultValue: 'Sorted by your scores, highest first. Drag one to set your own order.' })}
      </div>
    </div>
  );
  const unscored = topTen.filter((c) => c.rating == null);
  const confirmCard = confirmAuto && (
    <div data-testid="top-ten-confirm" style={{ margin: '12px 16px 0', background: CARD, border: `1px solid ${RULE}`, borderRadius: 16, padding: 14, flexShrink: 0 }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: A.INK }}>{t('topTen.sheet.confirmTitle', { defaultValue: 'Sort by your scores?' })}</div>
      <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.45, color: SUB }}>
        {t('topTen.sheet.confirmBody', { defaultValue: 'Your ten will follow your scores, highest first.' })}
        {unscored.length > 0 ? (
          <>
            <span style={{ color: A.INK, fontWeight: 600 }}>
              {' '}{t('topTen.sheet.confirmLeave', { count: unscored.length, defaultValue: "{{count}} courses you haven't scored will leave it:" })}{' '}
            </span>
            <span data-testid="top-ten-confirm-names">{joinNames(unscored.map((c) => c.name))}.</span>
          </>
        ) : (
          <>{' '}{t('topTen.sheet.confirmReplace', { defaultValue: 'Your own order will be replaced.' })}</>
        )}
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setConfirmAuto(false)} style={{ ...pill, fontWeight: 700 }}>{t('topTen.sheet.keepOrder', { defaultValue: 'Keep my order' })}</button>
        <button type="button" onClick={goAuto} style={{ ...pill, fontWeight: 700, background: A.INK, color: BLACK }}>{t('topTen.sheet.sortByScore', { defaultValue: 'Sort by score' })}</button>
      </div>
    </div>
  );

  // ---- Band ----
  const band = (c: TopTenCourse) => {
    const scored = c.rating != null;
    const strong = (v: string) => <span style={{ color: A.INK, fontWeight: 600 }}>{v}</span>;
    const parts: React.ReactNode[] = [];
    parts.push(scored
      ? <React.Fragment key="you">{t('topTen.sheet.scoredIt', { defaultValue: 'You scored it' })} {strong(fmt(c.rating)!)}</React.Fragment>
      : <React.Fragment key="you">{t('topTen.sheet.notScoredIt', { defaultValue: "You haven't scored it yet" })}</React.Fragment>);
    if (c.golfers_score != null) parts.push(<React.Fragment key="g">{t('topTen.golfers', { defaultValue: 'Golfers' })} {strong(fmt(c.golfers_score)!)}</React.Fragment>);
    const lr = formatListRank(rankOf(c.course_id));
    if (lr) parts.push(<React.Fragment key="r">{strong(lr)}</React.Fragment>);
    return (
      <div data-testid="top-ten-band" style={{ margin: '0 0 10px', background: CARD, border: `1px solid ${RULE}`, borderRadius: 14, padding: 12 }}>
        <div style={{ fontSize: 12.5, lineHeight: 1.4, color: SUB, ...FIGS }}>
          {parts.map((p, i) => <React.Fragment key={i}>{i > 0 && ' · '}{p}</React.Fragment>)}
        </div>
        <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
          <button type="button" style={pill} onClick={() => rate(c.course_id)}>{scored ? t('topTen.sheet.editScore', { defaultValue: 'Edit score' }) : t('topTen.sheet.scoreIt', { defaultValue: 'Score it' })}</button>
          <button type="button" style={pill} onClick={() => openCourse(c.course_id)}>{t('topTen.sheet.openCourse', { defaultValue: 'Open course' })}</button>
          <button type="button" style={{ ...pill, color: RED }} onClick={() => startRemove(c)}>{t('topTen.sheet.remove', { defaultValue: 'Remove' })}</button>
        </div>
      </div>
    );
  };

  const emptyPlace = (p: number, i: number, ruled: boolean) => (
    <button key={`slot-${p}`} type="button" data-testid="top-ten-empty" onClick={() => openAdd(p)}
      style={{ ...btnReset, width: '100%', display: 'flex', alignItems: 'center', gap: d.gap, minHeight: 72, padding: '10px 0', borderTop: ruled ? `1px solid ${RULE}` : 'none', textAlign: 'left' }}>
      <span aria-hidden style={{ width: d.handle, flexShrink: 0 }} />
      <span style={{ width: d.rank, textAlign: 'right', flexShrink: 0, fontSize: d.rankSize, fontWeight: 700, letterSpacing: '-0.02em', color: FAINT, ...FIGS }}>{p}</span>
      <span style={{ width: d.photoW, height: d.photoH, borderRadius: d.photoR, border: '1.5px dashed rgba(255,255,255,0.22)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Plus size={16} color={HINT} />
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 600, color: i === 0 ? SUB : A.DIM, ...ellipsis }}>
        {i === 0 ? t('topTen.sheet.slotFirst', { word: numberWord(p, false), defaultValue: 'Add your number {{word}}' }) : t('topTen.sheet.slotRest', { defaultValue: 'Add a course' })}
      </span>
    </button>
  );

  const skeleton = (
    <div style={{ padding: '4px 16px 0' }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} data-testid="top-ten-skeleton-row" aria-hidden style={{ display: 'flex', alignItems: 'center', gap: d.gap, minHeight: 72, padding: '10px 0', boxSizing: 'border-box', borderTop: i > 0 ? `1px solid ${RULE}` : 'none' }}>
          <span style={{ width: d.handle, flexShrink: 0 }} />
          <span style={{ width: d.rank, height: 18, borderRadius: 6, background: BLOCK, flexShrink: 0 }} />
          <span style={{ width: d.photoW, height: d.photoH, borderRadius: d.photoR, background: BLOCK, flexShrink: 0 }} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', width: '80%', height: 14, borderRadius: 4, background: BLOCK }} />
            <span style={{ display: 'block', width: '50%', height: 10, marginTop: 8, borderRadius: 4, background: BLOCK }} />
          </span>
          <span style={{ width: d.fig, height: 30, borderRadius: 6, background: BLOCK, flexShrink: 0 }} />
          <span style={{ width: d.fig, height: 30, borderRadius: 6, background: BLOCK, flexShrink: 0 }} />
        </div>
      ))}
    </div>
  );

  const nothingYet = !isLoading && topTen.length === 0;
  const listRows = (
    <>
      {nothingYet && (
        <div style={{ padding: '18px 16px 0' }}>
          <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.1, whiteSpace: 'pre-line', color: A.INK }}>
            {t('topTen.sheet.emptyLede', { defaultValue: 'Ten courses.\nIn order. Your call.' })}
          </div>
          <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.45, color: SUB }}>
            {t('topTen.sheet.emptyBody', { defaultValue: 'Pick the best you have ever played, anywhere, any time. Courses you score fill it for you.' })}
          </div>
        </div>
      )}
      <div style={{ padding: nothingYet ? '12px 16px 0' : '4px 16px 0' }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => { setOpenId(null); setActiveId(String(e.active.id)); }}
          onDragOver={(e) => setOverId(e.over ? String(e.over.id) : null)}
          onDragCancel={() => { setActiveId(null); setOverId(null); }}
          onDragEnd={(e) => { setActiveId(null); setOverId(null); handleDragEnd(e); }}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={shown.map((c) => c.course_id)} strategy={verticalListSortingStrategy}>
            {shown.map((c, i) => (
              <React.Fragment key={c.course_id}>
                <SortableRow
                  course={c}
                  first={i === 0}
                  shownRank={projected?.get(c.course_id) ?? positionOf(c, i)}
                  rank={rankOf(c.course_id)}
                  d={d}
                  open={openId === c.course_id}
                  onToggle={() => setOpenId((o) => (o === c.course_id ? null : c.course_id))}
                />
                {openId === c.course_id && band(c)}
              </React.Fragment>
            ))}
          </SortableContext>
        </DndContext>
        {emptyPositions.map((p, i) => emptyPlace(p, i, shown.length > 0 || i > 0))}
      </div>
    </>
  );

  // ---- Add view ----
  const kicker = (text: string) => (
    <div data-eyebrow="add-course-modal-1" style={{ padding: '20px 16px 4px', fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: A.INK }}>{text}</div>
  );
  const scoreLine = (score: number | null) =>
    score != null ? t('topTen.sheet.you', { score: score.toFixed(1), defaultValue: 'You {{score}}' }) : t('topTen.sheet.notScored', { defaultValue: 'Not scored yet' });

  const pickRow = (c: PickCourse, i: number) => {
    const a = activityById.get(c.id);
    const score = a?.has_rating && a.rating_value != null ? Number(a.rating_value) : null;
    const line = [regionOf(c), formatListRank(rankOf(c.id)), scoreLine(score)].filter(Boolean).join(' · ');
    return (
      <div key={c.id} role="button" tabIndex={0} data-testid="top-ten-pick" onClick={() => pick(c)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } }}
        style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, padding: '10px 0', boxSizing: 'border-box', borderTop: i > 0 ? `1px solid ${RULE}` : 'none', cursor: 'pointer' }}>
        <CourseImageFallback courseId={c.id} courseName={c.name} imageUrl={c.thumbnail_image ?? null} cssWidth={48} style={{ width: 48, height: 36, borderRadius: 9, flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.25, color: A.INK, ...clamp2 }}>{c.name}</span>
          <span data-testid="top-ten-pick-meta" style={{ display: 'block', marginTop: 3, fontSize: 12, color: HINT, ...ellipsis, ...FIGS }}>{line}</span>
        </span>
        <button type="button" aria-label={t('topTen.sheet.addCourse', { name: c.name, defaultValue: 'Add {{name}}' })}
          onClick={(e) => { e.stopPropagation(); pick(c); }} style={circle}>
          <Plus size={16} color={A.INK} />
        </button>
      </div>
    );
  };

  const noMatch = q.length >= 2 && !searching && playedShown.length === 0 && otherHits.length === 0;
  const addRows = (
    <>
      {playedShown.length > 0 && (
        <>
          {kicker(t('topTen.sheet.playedKicker', { defaultValue: "Courses you've played" }))}
          <div style={{ padding: '0 16px' }}>{playedShown.map(pickRow)}</div>
        </>
      )}
      {otherHits.length > 0 && (
        <>
          {kicker(t('topTen.sheet.moreKicker', { defaultValue: 'More courses' }))}
          <div style={{ padding: '0 16px' }}>{otherHits.map(pickRow)}</div>
        </>
      )}
      {q.length >= 2 && searching && playedShown.length === 0 && otherHits.length === 0 && (
        <div style={{ padding: '20px 16px 0', fontSize: 13, color: HINT }}>{t('topTen.sheet.searching', { defaultValue: 'Searching…' })}</div>
      )}
      {noMatch && (
        <div data-testid="top-ten-no-match" style={{ padding: '28px 16px 0', textAlign: 'center' }}>
          <div style={{ fontSize: 14, lineHeight: 1.45, color: SUB }}>
            <div>{t('topTen.sheet.noMatch', { query: q, defaultValue: 'No courses match “{{query}}”.' })}</div>
            <div>{t('topTen.sheet.noMatchHelp', { defaultValue: 'Check the spelling, or ask us to add it.' })}</div>
          </div>
          <button type="button" onClick={() => openRequestCourseSheet(q)}
            style={{ ...btnReset, marginTop: 14, height: 40, padding: '0 18px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.2)', fontSize: 13, fontWeight: 700, color: A.INK }}>
            {t('topTen.sheet.requestCourse', { defaultValue: 'Request a course' })}
          </button>
        </div>
      )}
    </>
  );
  const field = (
    <div style={{ margin: '16px 16px 0', height: 44, boxSizing: 'border-box', borderRadius: 14, padding: '0 14px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
      background: focused ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)',
      border: `1px solid ${focused ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.10)'}` }}>
      <Search size={17} color="rgba(255,255,255,0.38)" />
      <input
        className="tt162-field"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={t('topTen.sheet.searchAny', { defaultValue: 'Search any course' })}
        style={{ flex: 1, minWidth: 0, background: 'transparent', border: 'none', outline: 'none', fontFamily: SANS, fontSize: 15, color: 'rgba(255,255,255,0.96)', caretColor: A.INK }}
      />
    </div>
  );

  // ---- Swap step ----
  const swapRows = swapAll ? topTen : topTen.filter((c) => c.position >= 8);
  const swapList = (
    <div style={{ padding: '12px 16px 0' }}>
      {swapRows.map((c, i) => {
        const on = swapChoice === c.course_id;
        return (
          <button key={c.course_id} type="button" role="radio" aria-checked={on} data-testid="top-ten-swap-row" onClick={() => setSwapChoice(c.course_id)}
            style={{ ...btnReset, width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, padding: '10px 0', borderTop: i > 0 ? `1px solid ${RULE}` : 'none' }}>
            <span style={{ width: 22, textAlign: 'right', flexShrink: 0, fontSize: 15, fontWeight: 700, color: A.INK, ...FIGS }}>{c.position}</span>
            <CourseImageFallback courseId={c.course_id} courseName={c.name} imageUrl={c.thumbnail_image} cssWidth={48} style={{ width: 48, height: 36, borderRadius: 9, flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.25, color: A.INK, ...clamp2 }}>{c.name}</span>
              <span style={{ display: 'block', marginTop: 3, fontSize: 12, color: HINT, ...ellipsis, ...FIGS }}>{scoreLine(c.rating ?? null)}</span>
            </span>
            <span data-testid="top-ten-radio" aria-hidden style={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box',
              border: on ? 'none' : '1.5px solid rgba(255,255,255,0.3)', background: on ? A.INK : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {on && <Check size={12} color={BLACK} strokeWidth={3} />}
            </span>
          </button>
        );
      })}
      {!swapAll && topTen.length > swapRows.length && (
        <button type="button" onClick={() => setSwapAll(true)} style={{ ...btnReset, padding: '14px 0 0', fontSize: 13, fontWeight: 600, color: SUB }}>
          {t('topTen.sheet.showAll', { defaultValue: 'Show all ten' })}
        </button>
      )}
    </div>
  );
  const swapFooter = (
    <div style={{ flexShrink: 0, borderTop: `1px solid ${RULE}`, paddingTop: 12, paddingRight: 16, paddingLeft: 16, paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
      <button type="button" disabled={!swapChoice} onClick={confirmSwap} data-testid="top-ten-replace"
        style={{ ...btnReset, width: '100%', height: 54, borderRadius: 999, fontSize: 15, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
          background: swapChoice ? A.INK : 'rgba(248,250,252,0.1)', color: swapChoice ? BLACK : A.DIM, cursor: swapChoice ? 'pointer' : 'default' }}>
        {t('topTen.sheet.swapConfirm', { defaultValue: 'Replace' })}
      </button>
    </div>
  );

  // ---- Toast ----
  const toastEl = toastState && (
    <div role="status" data-testid="top-ten-toast" style={{ position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)', height: 52, boxSizing: 'border-box', borderRadius: 14,
      background: LIFT, border: `1px solid ${RULE}`, boxShadow: '0 12px 30px rgba(0,0,0,0.5)', padding: '0 16px', display: 'flex', alignItems: 'center', gap: 10, zIndex: 60 }}>
      {toastState.kind === 'error' && <AlertCircle size={16} color={RED} style={{ flexShrink: 0 }} />}
      <span style={{ flex: 1, minWidth: 0, fontSize: 14, color: A.INK, ...ellipsis }}>
        {toastState.kind === 'error'
          ? t('topTen.sheet.saveError', { defaultValue: "Couldn't save that. Try again." })
          : t('topTen.sheet.removed', { name: toastState.name, defaultValue: '{{name}} removed' })}
      </span>
      {toastState.kind === 'removed' && (
        <button type="button" onClick={undo} style={{ ...btnReset, flexShrink: 0, fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: A.INK }}>
          {t('topTen.sheet.undo', { defaultValue: 'Undo' })}
        </button>
      )}
    </div>
  );

  const body = adding ? (swapping ? swapList : addRows) : isLoading ? skeleton : listRows;

  return (
    <BottomSheet
      open
      onClose={close}
      zIndexBase={1400}
      ariaLabelledBy="add-course-title"
      maxHeight="85dvh"
      topRadius={24}
      scrollBody
    >
      <div data-tt162 style={{ position: 'relative', display: 'flex', flexDirection: 'column', maxHeight: 'calc(85dvh - 30px)', fontFamily: SANS }}>
        <style>{'.tt162-field::placeholder{color:rgba(255,255,255,0.38);opacity:1}'}</style>
        {header}
        {!adding && (isLoading || topTen.length > 0) && orderBar}
        {!adding && confirmCard}
        {adding && !swapping && field}
        <div data-testid="top-ten-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', WebkitMaskImage: SCROLL_MASK, maskImage: SCROLL_MASK }}>
          {body}
          <div data-testid="top-ten-sheet-end-gutter" aria-hidden="true" style={{ height: 24, flexShrink: 0 }} />
        </div>
        {swapping && swapFooter}
        {toastEl}
      </div>
    </BottomSheet>
  );
};
