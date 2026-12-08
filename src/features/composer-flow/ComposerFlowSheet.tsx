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
 */
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import { useProfileData } from '@/hooks/useProfileData';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { analyticsEvents } from '@/utils/analyticsEvents';
import ReviewCourseSearchSheet from './ReviewCourseSearchSheet';
import PostReviewPicker from './PostReviewPicker';
import { MAX_MEDIA } from '@/features/post-v2/hooks/useStageComposer';
import { useComposerFlowStore } from './composerFlowStore';
import { useReviewSuggestions, type ReviewSuggestion } from './hooks/useReviewSuggestions';
import './post-or-review.css';

interface Props { open: boolean; onClose: () => void; returnPath?: string }
export default function ComposerFlowSheet({ open, onClose, returnPath }: Props) {
  const { profile } = useProfileData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const openPostStudio = usePostStudioStore(s => s.openPostStudio);
  const beginHandoff = useComposerFlowStore(s => s.beginHandoff);
  const [courseOpen, setCourseOpen] = useState(false);
  const suggestions = useReviewSuggestions(open);
  const courses = suggestions.isError ? [] : suggestions.data ?? [];
  // Brief 135: the chips are decided when the picker opens and never added
  // while it stays open, so nothing in the Review tile moves.
  const [chips, setChips] = useState<ReviewSuggestion[] | null>(null);
  if (open && chips === null) setChips(courses.slice(0, 2));
  if (!open && chips !== null) setChips(null);
  const pendingNav = useRef<string | null>(null);
  const navigateAfterClose = (to: string) => { pendingNav.current = to; onClose(); };
  useEffect(() => {
    if (open) return;
    setCourseOpen(false);
    const to = pendingNav.current;
    if (!to) return;
    pendingNav.current = null;
    afterSheetHistorySettled(() => navigate(to));
  }, [open, navigate]);
  const review = (id: string) => {
    beginHandoff(returnPath ?? pathname);
    navigateAfterClose(`/courses/${id}/rate`);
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
    <PostReviewPicker open={open && !courseOpen} onClose={onClose} chips={chips ?? []}
      onFindCourse={() => setCourseOpen(true)}
      onChip={c => {
        analyticsEvents.track('composer_course_source', { source: 'suggested', reason: c.reasonKind });
        review(c.courseId);
      }}
      onFiles={post} />
    <ReviewCourseSearchSheet open={courseOpen} userId={profile?.id ?? null} onClose={() => setCourseOpen(false)}
      onBeforeRequest={() => setCourseOpen(false)}
      onPick={id => {
        setCourseOpen(false);
        analyticsEvents.track('composer_course_source', { source: 'search' });
        review(id);
      }} />
  </>;
}
