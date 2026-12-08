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
 */
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Image as ImageIcon, Images, Search, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/bodyScrollLock';
import { Z } from '@/config/zIndex';
import { courseShortName } from './courseShortName';
import type { ReviewSuggestion } from './hooks/useReviewSuggestions';
import './post-review-picker.css';

/** A tile under this measured height drops its line (Brief 135 short screens). */
export const PICKER_TIGHT_TILE_PX = 250;
export const pickerTileTight = (height: number) => height > 0 && height < PICKER_TIGHT_TILE_PX;
/** Downward swipe that closes the picker, or a fast flick. */
export const PICKER_SWIPE_PX = 80;
const FLICK_PX_PER_MS = 0.5;
const CLOSE_MS = 220;
const CLOSE_MS_REDUCED = 150;

interface Props {
  open: boolean;
  onClose: () => void;
  chips: ReviewSuggestion[];
  onFindCourse: () => void;
  onChip: (c: ReviewSuggestion) => void;
  onFiles: (source: 'camera' | 'library', e: ChangeEvent<HTMLInputElement>) => void;
}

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

export default function PostReviewPicker({ open, onClose, chips, onFindCourse, onChip, onFiles }: Props) {
  const { t } = useTranslation('composerFlow');
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const reviewRef = useRef<HTMLDivElement>(null);
  const postRef = useRef<HTMLDivElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); return; }
    if (!mounted) return;
    setClosing(true);
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => { setMounted(false); setClosing(false); }, reduced ? CLOSE_MS_REDUCED : CLOSE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Sheet-history marker, as BottomSheet: the OS back closes the picker.
  useEffect(() => {
    if (!open) return;
    const entry = pushSheetEntry(() => closeRef.current());
    return () => releaseSheetEntry(entry);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    reviewRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const navTop = useNavTop(mounted);
  const reviewTight = useTight(reviewRef, mounted);
  const postTight = useTight(postRef, mounted);

  // Swipe down from the backdrop or a tile; a swipe never also counts as a tap.
  const swipe = useRef<{ y: number; t: number } | null>(null);
  const swallowClick = useRef(false);
  const onPointerDown = (e: RPointerEvent) => { swipe.current = { y: e.clientY, t: e.timeStamp }; swallowClick.current = false; };
  const onPointerUp = (e: RPointerEvent) => {
    const s = swipe.current; swipe.current = null;
    if (!s) return;
    const dy = e.clientY - s.y;
    const v = dy / Math.max(1, e.timeStamp - s.t);
    if (dy > PICKER_SWIPE_PX || (dy > 24 && v > FLICK_PX_PER_MS)) { swallowClick.current = true; onClose(); }
  };
  const guard = (fn: () => void) => () => { if (swallowClick.current) { swallowClick.current = false; return; } if (open) fn(); };

  if (!mounted || typeof document === 'undefined') return null;
  const bottom = navTop != null ? `${Math.max(0, window.innerHeight - navTop) + 12}px` : 'calc(env(safe-area-inset-bottom, 0px) + 94px)';

  return createPortal(
    <div className="prp" role="dialog" aria-modal="true" aria-label={t('title', { defaultValue: 'Post or review' })}
      data-closing={closing || undefined} style={{ zIndex: Z.postPicker }}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null; }}
      onClick={e => { if (e.target === e.currentTarget) guard(onClose)(); }}>
      <div className="prp-blur" data-testid="post-picker-backdrop" onClick={guard(onClose)} />
      <div className="prp-col" style={{ bottom }} onClick={e => { if (e.target === e.currentTarget) guard(onClose)(); }}>
        <div ref={reviewRef} className="prp-tile" data-tile="review" data-tight={reviewTight || undefined} tabIndex={-1}
          aria-labelledby="prp-review-title" onClick={guard(onFindCourse)}>
          <span className="prp-disc" aria-hidden="true"><Star strokeWidth={2.4} /></span>
          <h2 id="prp-review-title" className="prp-title">{t('picker.review.title', { defaultValue: 'Review a course' })}</h2>
          <p className="prp-line">{t('picker.review.line', { defaultValue: 'Score it out of 10 and say how it plays.' })}</p>
          {chips.length > 0 && <div className="prp-chips" data-count={chips.length}>
            {chips.map(c => <button type="button" key={c.courseId} className="prp-chip" data-picker-chip
              onClick={e => { e.stopPropagation(); if (swallowClick.current) { swallowClick.current = false; return; } onChip(c); }}>{courseShortName(c.courseName)}</button>)}
          </div>}
          <div className="prp-actions">
            <button type="button" className="prp-btn" data-filled="" onClick={e => { e.stopPropagation(); guard(onFindCourse)(); }}>
              <Search strokeWidth={2.4} aria-hidden="true" />{t('picker.review.find', { defaultValue: 'Find a course' })}
            </button>
          </div>
        </div>
        <div ref={postRef} className="prp-tile" data-tile="post" data-tight={postTight || undefined} tabIndex={-1}
          aria-labelledby="prp-post-title" onClick={guard(() => library.current?.click())}>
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
