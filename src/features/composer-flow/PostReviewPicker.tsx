/**
 * PostReviewPicker — Brief 135 full-screen Post or review picker (mock135).
 * Rendered by ComposerFlowSheet, which keeps the reads, the handoff and the
 * close-first navigation; this file owns presentation, dismissal, the history
 * marker and the anchored file inputs. Chips are fixed by the caller at open.
 *
 * NAVIGATING AWAY FROM THIS SHEET — ORDER AND OWNERSHIP. This is the August
 * incident, and the rule below is carried over verbatim from the create sheet
 * this screen replaced, because the incident lived there first: this sheet
 * holds a sheet-history marker and closing it unwinds that marker with
 * history.back(). A handler that closed and navigated in the same tick pushed
 * its route BEFORE the back landed, so the back ate the push and the member was
 * returned to the page they started on. THE SHEET CLOSES FIRST, ITS ENTRY IS
 * RELEASED, AND ONLY THEN DO WE NAVIGATE — afterSheetHistorySettled runs the
 * navigation once the unwind has landed. Not a delay: with nothing outstanding
 * it runs on the next microtask.
 *
 * Brief 136 (mock136): picker state is 'tiles' | 'search'. The Review tile and
 * Find a course expand the tile into the course search (ReviewCourseSearchBody,
 * glass surface); 'search' holds its own sheet-history entry, so the first back
 * collapses and the next closes. Swipe down follows the finger in both states.
 * The keyboard lifts the tile from visualViewport and hides the nav.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Camera, ChevronLeft, Image as ImageIcon, Images, Search, Star, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { Z } from '@/config/zIndex';
import { courseShortName } from './courseShortName';
import type { ReviewSuggestion } from './hooks/useReviewSuggestions';
import ReviewCourseSearchBody from './ReviewCourseSearchBody';
import type { ReviewCourseRow } from './reviewCourseSearchRules';
import { useComposerFlowStore } from './composerFlowStore';
import './post-review-picker.css';

/** A tile under this measured height drops its line (Brief 135 short screens). */
export const PICKER_TIGHT_TILE_PX = 250;
export const pickerTileTight = (height: number) => height > 0 && height < PICKER_TIGHT_TILE_PX;
/** Downward swipe that closes the picker, or a fast flick. */
export const PICKER_SWIPE_PX = 80;
/** Brief 136 §5: a flick over this closes. */
export const PICKER_FLICK_PX_PER_MS = 0.6;
/** Scrim alpha and blur fall to half at this drag distance. */
export const PICKER_HALF_FADE_PX = 200;
/** Expand/collapse: 300ms; the Post tile leaves the layout once it is over. */
export const PICKER_EXPAND_MS = 300;
const SPRING_MS = 220;
const CLOSE_MS = 220;
const CLOSE_MS_REDUCED = 150;
/** The tile's bottom sits this far above the keyboard. */
export const PICKER_KEYBOARD_GAP_PX = 12;

export type PickerView = 'tiles' | 'search';

interface Props {
  open: boolean;
  onClose: () => void;
  chips: ReviewSuggestion[];
  userId: string | null;
  onChip: (c: ReviewSuggestion) => void;
  onPickCourse: (row: ReviewCourseRow) => void;
  /** Closes the picker before the request-a-course sheet opens. */
  onBeforeRequest: () => void;
  onFiles: (source: 'camera' | 'library', e: ChangeEvent<HTMLInputElement>) => void;
  /** How a pick leaves: 'black' settles to #0A0A0C, 'morph' unmounts at once for the view transition. */
  leave?: 'black' | 'morph' | null;
  namedRowId?: string | null;
}

/** Height the on-screen keyboard covers, from visualViewport; 0 when it is down. */
export function keyboardInset(innerHeight: number, vv: { height: number; offsetTop: number } | null | undefined): number {
  if (!vv) return 0;
  const covered = innerHeight - (vv.height + vv.offsetTop);
  return covered > 40 ? covered : 0;
}

/** Drag distance to the scrim/blur factor: 1 at rest, half at 200px. */
export const dragFade = (dy: number) => Math.max(0, 1 - Math.max(0, dy) / (2 * PICKER_HALF_FADE_PX));

function useNavTop(active: boolean) {
  const [top, setTop] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!active) return;
    const measure = () => {
      const nav = document.querySelector<HTMLElement>('[data-chrome="bottom-nav"]');
      const r = nav?.getBoundingClientRect();
      setTop(r && r.height > 0 ? r.top : null);
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    const nav = document.querySelector<HTMLElement>('[data-chrome="bottom-nav"]');
    const ro = typeof ResizeObserver !== 'undefined' && nav ? new ResizeObserver(measure) : null;
    if (ro && nav) ro.observe(nav);
    return () => { window.removeEventListener('resize', measure); window.removeEventListener('orientationchange', measure); ro?.disconnect(); };
  }, [active]);
  return top;
}

function useTight(ref: React.RefObject<HTMLElement>, active: boolean) {
  const [tight, setTight] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(entries => {
      const h = entries[0]?.contentRect.height ?? el.getBoundingClientRect().height;
      // contentRect excludes padding; the rule is the tile's border-box height.
      const box = el.getBoundingClientRect().height || h;
      setTight(pickerTileTight(box));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, active]);
  return tight;
}

export default function PostReviewPicker({ open, onClose, chips, userId, onChip, onPickCourse, onBeforeRequest, onFiles, leave = null, namedRowId = null }: Props) {
  const { t } = useTranslation('composerFlow');
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [view, setView] = useState<PickerView>('tiles');
  const [postGone, setPostGone] = useState(false);
  const [everExpanded, setEverExpanded] = useState(false);
  const [q, setQ] = useState('');
  const [kb, setKb] = useState(0);
  const setPickerKeyboard = useComposerFlowStore(s => s.setPickerKeyboard);
  const rootRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  const postRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const viewRef = useRef(view);
  viewRef.current = view;

  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); return; }
    if (!mounted) return;
    if (leave === 'morph') { setMounted(false); setClosing(false); return; }
    setClosing(true);
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => { setMounted(false); setClosing(false); }, reduced ? CLOSE_MS_REDUCED : CLOSE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Unmounted: back to the tiles for the next open.
  useEffect(() => {
    if (mounted) return;
    setView('tiles'); setPostGone(false); setEverExpanded(false); setQ(''); setKb(0);
  }, [mounted]);

  // Sheet-history marker, as BottomSheet: the OS back closes the picker.
  useEffect(() => {
    if (!open) return;
    const entry = pushSheetEntry(() => closeRef.current());
    return () => releaseSheetEntry(entry);
  }, [open]);

  const collapse = () => {
    fieldRef.current?.blur();
    setQ('');
    setView('tiles');
  };
  const collapseRef = useRef(collapse);
  collapseRef.current = collapse;
  const expand = () => {
    if (viewRef.current === 'search') return;
    setEverExpanded(true);
    setView('search');
  };

  // Brief 136 §2: 'search' holds its own entry, so the first back collapses.
  useEffect(() => {
    if (!open || view !== 'search') return;
    const entry = pushSheetEntry(() => collapseRef.current());
    return () => releaseSheetEntry(entry);
  }, [open, view]);

  // The Post tile leaves the layout once the expand is over; it returns at once on collapse.
  useEffect(() => {
    if (view !== 'search') { setPostGone(false); return; }
    const id = window.setTimeout(() => setPostGone(true), PICKER_EXPAND_MS);
    return () => window.clearTimeout(id);
  }, [view]);

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    reviewRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (viewRef.current === 'search') collapseRef.current(); else closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Brief 136 §4: the tile rides on the keyboard; the nav hides while it is up.
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!open || view !== 'search' || !vv) { setKb(0); return; }
    const read = () => setKb(keyboardInset(window.innerHeight, vv));
    read();
    vv.addEventListener('resize', read);
    vv.addEventListener('scroll', read);
    return () => { vv.removeEventListener('resize', read); vv.removeEventListener('scroll', read); };
  }, [open, view]);
  useEffect(() => {
    setPickerKeyboard?.(kb > 0);
  }, [kb, setPickerKeyboard]);
  useEffect(() => () => { setPickerKeyboard?.(false); }, [setPickerKeyboard]);

  // A downward drag on the list at its top belongs to the picker, not the page bounce.
  useEffect(() => {
    const list = listRef.current;
    if (!list || view !== 'search') return;
    let startY = 0;
    const start = (e: TouchEvent) => { startY = e.touches[0]?.clientY ?? 0; };
    const move = (e: TouchEvent) => {
      const dy = (e.touches[0]?.clientY ?? 0) - startY;
      if (list.scrollTop <= 0 && dy > 0 && e.cancelable) e.preventDefault();
    };
    list.addEventListener('touchstart', start, { passive: true });
    list.addEventListener('touchmove', move, { passive: false });
    return () => { list.removeEventListener('touchstart', start); list.removeEventListener('touchmove', move); };
  }, [view, mounted]);

  const navTop = useNavTop(mounted);
  const reviewTight = useTight(reviewRef, mounted);
  const postTight = useTight(postRef, mounted);

  // Brief 136 §5: the tiles follow the finger 1:1; a swipe never also counts as a tap.
  const drag = useRef<{ y: number; t: number; lastY: number; lastT: number; v: number; dy: number } | null>(null);
  const swallowClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [springing, setSpringing] = useState(false);
  const setDrag = (dy: number) => {
    const root = rootRef.current;
    if (!root) return;
    root.style.setProperty('--prp-dy', `${Math.max(0, dy)}px`);
    root.style.setProperty('--prp-k', String(dragFade(dy)));
  };
  const onPointerDown = (e: RPointerEvent) => {
    swallowClick.current = false;
    const list = listRef.current;
    if (list && list.contains(e.target as Node) && list.scrollTop > 0) { drag.current = null; return; }
    drag.current = { y: e.clientY, t: e.timeStamp, lastY: e.clientY, lastT: e.timeStamp, v: 0, dy: 0 };
  };
  const onPointerMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.y;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = (e.clientY - d.lastY) / dt; d.lastY = e.clientY; d.lastT = e.timeStamp; d.dy = dy;
    if (dy <= 0) { if (dragging) setDrag(0); return; }
    if (dy > 8) swallowClick.current = true;
    if (!dragging) setDragging(true);
    setDrag(dy);
  };
  const endDrag = (e: RPointerEvent | null) => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    const dy = e ? e.clientY - d.y : d.dy;
    const overall = dy / Math.max(1, (e ? e.timeStamp : d.lastT) - d.t);
    const v = Math.max(d.v, overall);
    setDragging(false);
    if (dy > PICKER_SWIPE_PX || (dy > 24 && v > PICKER_FLICK_PX_PER_MS)) {
      swallowClick.current = true;
      fieldRef.current?.blur();
      onClose();
      return;
    }
    if (dy > 0) {
      setSpringing(true);
      setDrag(0);
      window.setTimeout(() => setSpringing(false), SPRING_MS);
    }
  };
  const guard = (fn: () => void) => () => { if (swallowClick.current) { swallowClick.current = false; return; } if (open) fn(); };

  if (!mounted || typeof document === 'undefined') return null;
  const navBottom = navTop != null ? `${Math.max(0, window.innerHeight - navTop) + 12}px` : 'calc(env(safe-area-inset-bottom, 0px) + 94px)';
  const bottom = kb > 0 ? `${kb + PICKER_KEYBOARD_GAP_PX}px` : navBottom;
  const search = view === 'search';

  return createPortal(
    <div ref={rootRef} className="prp" role="dialog" aria-modal="true" aria-label={t('title', { defaultValue: 'Post or review' })}
      data-closing={closing || undefined} data-view={view} data-expanded-once={everExpanded || undefined}
      data-dragging={dragging || undefined} data-springing={springing || undefined} data-leave={leave ?? undefined}
      data-keyboard={kb > 0 || undefined} style={{ zIndex: Z.postPicker }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={() => endDrag(null)}
      onClick={e => { if (e.target === e.currentTarget) guard(onClose)(); }}>
      <div className="prp-blur" data-testid="post-picker-backdrop" onClick={guard(onClose)} />
      <div ref={colRef} className="prp-col" data-testid="post-picker-column" style={{ bottom }} onClick={e => { if (e.target === e.currentTarget) guard(onClose)(); }}>
        <div ref={reviewRef} className="prp-tile" data-tile="review" data-tight={(!search && reviewTight) || undefined} data-expanded={search || undefined} tabIndex={-1}
          aria-labelledby="prp-review-title" onClick={guard(expand)}>
          {(search || everExpanded) && <div className="prp-x" data-testid="picker-search" aria-hidden={!search || undefined} onClick={e => e.stopPropagation()}>
            <div className="prp-x-head">
              <button type="button" className="prp-x-back" aria-label={t('back', { defaultValue: 'Back' })} tabIndex={search ? undefined : -1} onClick={guard(collapse)}>
                <ChevronLeft size={16} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <b className="prp-x-title">{t('picker.review.title', { defaultValue: 'Review a course' })}</b>
            </div>
            <label className="prp-x-field" data-filled={q.length > 0 || undefined}>
              <Search size={17} aria-hidden="true" />
              <input ref={fieldRef} type="search" value={q} onChange={e => setQ(e.target.value)} tabIndex={search ? undefined : -1}
                placeholder={t('reviewSearch.placeholder', { defaultValue: 'Search 23,000 courses' })} aria-label={t('reviewSearch.placeholder', { defaultValue: 'Search 23,000 courses' })}
                autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
              {q.length > 0 && <button type="button" className="prp-x-clear" aria-label={t('reviewSearch.clear', { defaultValue: 'Clear search' })} onClick={() => { setQ(''); fieldRef.current?.focus(); }}>
                <X size={9} strokeWidth={2.6} aria-hidden="true" />
              </button>}
            </label>
            <div ref={listRef} className="prp-x-list" data-testid="picker-search-list">
              <ReviewCourseSearchBody open={search} userId={userId} q={q} surface="glass" namedRowId={namedRowId}
                onPick={row => { if (swallowClick.current) { swallowClick.current = false; return; } fieldRef.current?.blur(); onPickCourse(row); }}
                onBeforeRequest={onBeforeRequest} />
            </div>
          </div>}
          <span className="prp-disc" aria-hidden="true"><Star strokeWidth={2.4} /></span>
          <h2 id="prp-review-title" className="prp-title">{t('picker.review.title', { defaultValue: 'Review a course' })}</h2>
          <p className="prp-line">{t('picker.review.line', { defaultValue: 'Score it out of 10 and say how it plays.' })}</p>
          {chips.length > 0 && <div className="prp-chips" data-count={chips.length}>
            {chips.map(c => <button type="button" key={c.courseId} className="prp-chip" data-picker-chip tabIndex={search ? -1 : undefined}
              onClick={e => { e.stopPropagation(); if (swallowClick.current) { swallowClick.current = false; return; } if (!search) onChip(c); }}>{courseShortName(c.courseName)}</button>)}
          </div>}
          <div className="prp-actions">
            <button type="button" className="prp-btn" data-filled="" tabIndex={search ? -1 : undefined} onClick={e => { e.stopPropagation(); guard(expand)(); }}>
              <Search strokeWidth={2.4} aria-hidden="true" />{t('picker.review.find', { defaultValue: 'Find a course' })}
            </button>
          </div>
        </div>
        <div ref={postRef} className="prp-tile" data-tile="post" data-tight={postTight || undefined} data-gone={postGone || undefined} tabIndex={-1}
          aria-hidden={search || undefined} style={postGone ? ({ display: 'none' } as CSSProperties) : undefined}
          aria-labelledby="prp-post-title" onClick={guard(() => { if (!search) library.current?.click(); })}>
          <span className="prp-disc" aria-hidden="true"><ImageIcon strokeWidth={2.2} /></span>
          <h2 id="prp-post-title" className="prp-title">{t('picker.post.title', { defaultValue: 'Post photos or video' })}</h2>
          <p className="prp-line">{t('picker.post.line', { defaultValue: 'For the Clubhouse. Tag the course, the hole and anyone in it.' })}</p>
          <div className="prp-actions">
            <div className="pw-input-owner">
              <button type="button" className="prp-btn" data-filled="" onClick={e => { e.stopPropagation(); if (e.target !== library.current) library.current?.click(); }}>
                <Images strokeWidth={2.2} aria-hidden="true" />{t('picker.post.library', { defaultValue: 'Library' })}
                <input ref={library} type="file" accept="image/*,video/*" multiple className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={e => onFiles('library', e)} />
              </button>
            </div>
            <div className="pw-input-owner">
              <button type="button" className="prp-btn" onClick={e => { e.stopPropagation(); if (e.target !== camera.current) camera.current?.click(); }}>
                <Camera strokeWidth={2.2} aria-hidden="true" />{t('picker.post.camera', { defaultValue: 'Camera' })}
                <input ref={camera} type="file" accept="image/*,video/*" capture="environment" className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={e => onFiles('camera', e)} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
