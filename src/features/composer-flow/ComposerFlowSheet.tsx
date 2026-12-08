/**
 * ComposerFlowSheet — direct Post or Review entry, not a numbered step.
 * Brief 135: renders the full-screen PostReviewPicker instead of a BottomSheet;
 * name, props and file are kept for the nav import and test mocks.
 * File inputs belong to their buttons and click in the user-activation tick.
 * Suggestion/read ownership lives in useReviewSuggestions; handoff remains shared.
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
 * Brief 136: Find a course expands the Review tile into the search (the picker
 * owns that); a pick from it comes back here. With view transitions the photo
 * morph runs the same close-first order inside startViewTransition: close with
 * flushSync, await the unwind, navigate, await the hero decode. Without them
 * (or with reduced motion, or a chip pick with no thumb) the picker settles to
 * black for 200ms and then the ordinary close-first navigation runs.
 */
import { useContext, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { flushSync } from 'react-dom';
import { QueryClientContext } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import { useProfileData } from '@/hooks/useProfileData';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { analyticsEvents } from '@/utils/analyticsEvents';
import PostReviewPicker from './PostReviewPicker';
import { MAX_MEDIA } from '@/features/post-v2/hooks/useStageComposer';
import { useComposerFlowStore } from './composerFlowStore';
import { useReviewSuggestions, type ReviewSuggestion } from './hooks/useReviewSuggestions';
import { reviewCourseIdleQuery } from './hooks/useReviewCourseSearch';
import type { ReviewCourseRow } from './reviewCourseSearchRules';
import { top100ConfigQuery, subscoreMinFrom } from '@/hooks/top100/useTop100Config';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { isGuestUser } from '@/features/guest/useIsGuest';

/** Black settle before the fallback navigation. */
export const PICK_BLACK_MS = 200;
/** Cap on waiting for the review hero's photo to decode inside the transition. */
export const HERO_DECODE_CAP_MS = 600;

type VTDocument = Document & { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } };

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const settled = () => new Promise<void>(resolve => afterSheetHistorySettled(resolve));

function heroDecoded(cap: number): Promise<void> {
  return new Promise<void>(resolve => {
    const start = Date.now();
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    window.setTimeout(finish, cap);
    const look = () => {
      if (done) return;
      const img = document.querySelector<HTMLImageElement>('img[data-morph-photo]');
      if (img) { (img.decode ? img.decode() : Promise.resolve()).then(finish, finish); return; }
      if (Date.now() - start < cap) requestAnimationFrame(look);
    };
    look();
  });
}
import './post-or-review.css';

interface Props { open: boolean; onClose: () => void; returnPath?: string }
export default function ComposerFlowSheet({ open, onClose, returnPath }: Props) {
  const { profile } = useProfileData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const openPostStudio = usePostStudioStore(s => s.openPostStudio);
  const beginHandoff = useComposerFlowStore(s => s.beginHandoff);
  const queryClient = useContext(QueryClientContext);
  const { user: sessionUser } = useSupabaseSession();
  const setMorphCourseId = useComposerFlowStore(s => s.setMorphCourseId);
  const [leave, setLeave] = useState<'black' | 'morph' | null>(null);
  const [namedRowId, setNamedRowId] = useState<string | null>(null);
  const suggestions = useReviewSuggestions(open);
  const courses = suggestions.isError ? [] : suggestions.data ?? [];
  // Brief 135: the chips are decided when the picker opens and never added
  // while it stays open, so nothing in the Review tile moves.
  const [chips, setChips] = useState<ReviewSuggestion[] | null>(null);
  if (open && chips === null) setChips(courses.slice(0, 2));
  if (!open && chips !== null) setChips(null);
  const pendingNav = useRef<string | null>(null);
  const navigateAfterClose = (to: string) => { pendingNav.current = to; onClose(); };
  // Brief 136 §2: the idle lists are prefetched on open, same key and queryFn; never for a guest.
  useEffect(() => {
    if (!open || !queryClient || !sessionUser || isGuestUser(sessionUser)) return;
    // Ben's stop-2 ruling: wait for the real config; a failed read skips the prefetch, never the fallback.
    let live = true;
    queryClient.fetchQuery(top100ConfigQuery).then(
      map => { if (live) void queryClient.prefetchQuery(reviewCourseIdleQuery(sessionUser.id, subscoreMinFrom(map))); },
      () => {},
    );
    return () => { live = false; };
  }, [open, queryClient, sessionUser]);
  useEffect(() => {
    if (open) { setLeave(null); return; }
    const to = pendingNav.current;
    if (!to) return;
    pendingNav.current = null;
    afterSheetHistorySettled(() => navigate(to));
  }, [open, navigate]);
  const review = (id: string) => {
    beginHandoff(returnPath ?? pathname);
    navigateAfterClose(`/courses/${id}/rate`);
  };
  /** Brief 136 §6: seed step 1's course so its photo and masthead draw on the first frame. */
  const seed = (row: ReviewCourseRow) => {
    if (!queryClient || queryClient.getQueryData(['rv2-course', row.id]) !== undefined) return;
    queryClient.setQueryData(['rv2-course', row.id], { id: row.id, name: row.name, thumbnail_image: row.thumbnail, country: row.country, sub_country: row.subCountry, region: row.region });
  };
  const viaBlack = (id: string) => {
    setLeave('black');
    window.setTimeout(() => review(id), PICK_BLACK_MS);
  };
  const pickCourse = (row: ReviewCourseRow) => {
    analyticsEvents.track('composer_course_source', { source: 'search' });
    seed(row);
    const doc = document as VTDocument;
    if (!doc.startViewTransition || reducedMotion() || !row.thumbnail) { viaBlack(row.id); return; }
    const to = `/courses/${row.id}/rate`;
    flushSync(() => setNamedRowId(row.id));
    setMorphCourseId?.(row.id);
    const vt = doc.startViewTransition(async () => {
      flushSync(() => { setLeave('morph'); beginHandoff(returnPath ?? pathname); onClose(); });
      await settled();
      navigate(to);
      await heroDecoded(HERO_DECODE_CAP_MS);
    });
    const clear = () => { setMorphCourseId?.(null); setNamedRowId(null); };
    vt.finished.then(clear, clear);
  };
  const post = (source: 'camera' | 'library', e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files ?? []).slice(0, MAX_MEDIA);
    e.currentTarget.value = '';
    if (!files.length) return;
    analyticsEvents.track('composer_post_source', { source, count: files.length });
    beginHandoff(returnPath ?? pathname);
    openPostStudio({ media: files, returnPath });
    onClose();
  };
  return <>
    <PostReviewPicker open={open} onClose={onClose} chips={chips ?? []} userId={profile?.id ?? null}
      leave={leave} namedRowId={namedRowId}
      onPickCourse={pickCourse}
      onBeforeRequest={onClose}
      onChip={c => {
        analyticsEvents.track('composer_course_source', { source: 'suggested', reason: c.reasonKind });
        viaBlack(c.courseId);
      }}
      onFiles={post} />
  </>;
}
