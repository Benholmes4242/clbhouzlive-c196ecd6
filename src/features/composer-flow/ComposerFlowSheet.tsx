/**
 * ComposerFlowSheet — direct Post or Review entry, not a numbered step.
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
import { Camera, Images, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import { useProfileData } from '@/hooks/useProfileData';
import { usePostStudioStore } from '@/stores/usePostStudioStore';
import { analyticsEvents } from '@/utils/analyticsEvents';
import BottomSheet from '@/features/post-v2/components/BottomSheet';
import ReviewCourseSearchSheet from './ReviewCourseSearchSheet';
import { MAX_MEDIA } from '@/features/post-v2/hooks/useStageComposer';
import { useComposerFlowStore } from './composerFlowStore';
import { useReviewSuggestions } from './hooks/useReviewSuggestions';
import './post-or-review.css';

interface Props { open: boolean; onClose: () => void; returnPath?: string }
export default function ComposerFlowSheet({ open, onClose, returnPath }: Props) {
  const { t } = useTranslation('composerFlow');
  const { profile } = useProfileData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const openPostStudio = usePostStudioStore(s => s.openPostStudio);
  const beginHandoff = useComposerFlowStore(s => s.beginHandoff);
  const [courseOpen, setCourseOpen] = useState(false);
  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const suggestions = useReviewSuggestions(open);
  const courses = suggestions.isError ? [] : suggestions.data ?? [];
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
    <BottomSheet open={open && !courseOpen} onClose={onClose} surfaceClassName="post-or-review-surface pw134-sheet">
      <div className="post-or-review pw128-sheet">
        <header className="post-or-review-header">
          <h1>{t('title')}</h1>
          <button type="button" className="pw-close post-or-review-close" aria-label={t('close')} onClick={onClose}><X size={14} strokeWidth={2.2} /></button>
        </header>
        <div className="post-or-review-body">
          <section data-entry-section="review">
            <div className="pw-head"><span className="pw-kicker">Review</span></div>
            <p className="pw-lead">Score a course out of 10 and say how it plays.</p>
            <button type="button" className="pw-field post-or-review-search" onClick={() => setCourseOpen(true)}><Search size={17} /><span>Find a course to review</span></button>
            {courses.length > 0 && <div className="post-or-review-suggestions">
              {courses.slice(0, 2).map(c => <button type="button" key={c.courseId} className="post-or-review-suggestion" onClick={() => {
                analyticsEvents.track('composer_course_source', { source: 'suggested', reason: c.reasonKind });
                review(c.courseId);
              }}>
                {c.thumbnail && <img src={c.thumbnail} alt="" />}
                <span className="post-or-review-tile-shade" />
                <span className="post-or-review-course"><strong>{c.courseName}</strong><small>{c.reason}</small></span>
                <span className="post-or-review-pill">Review</span>
              </button>)}
            </div>}
          </section>
          <section className="pw-section" data-entry-section="post">
            <div className="pw-head"><span className="pw-kicker">Post</span></div>
            <p className="pw-lead">Photos or video for the Clubhouse. Tag the course, the hole and anyone in it.</p>
            <div className="post-or-review-actions">
              <div className="pw-input-owner">
                <button type="button" className="pw-pill post-or-review-library" onClick={e => { if (e.target !== library.current) library.current?.click(); }}><Images size={16} />Choose from library
                  <input ref={library} type="file" accept="image/*,video/*" multiple className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={e => post('library', e)} />
                </button>
              </div>
              <div className="pw-input-owner">
                <button type="button" className="pw-pill pw-pill-outline post-or-review-camera" onClick={e => { if (e.target !== camera.current) camera.current?.click(); }}><Camera size={16} />Take photo or video
                  <input ref={camera} type="file" accept="image/*,video/*" capture="environment" className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={e => post('camera', e)} />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </BottomSheet>
    <ReviewCourseSearchSheet open={courseOpen} userId={profile?.id ?? null} onClose={() => setCourseOpen(false)}
      onBeforeRequest={() => setCourseOpen(false)}
      onPick={id => {
        setCourseOpen(false);
        analyticsEvents.track('composer_course_source', { source: 'search' });
        review(id);
      }} />
  </>;
}
