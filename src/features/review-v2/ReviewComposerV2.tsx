import { SECTION_TITLE } from '@/lib/tokens/type';
import { useOpenOwnFeed } from '@/components/media-system/hooks/useOwnFeedPosts';
import { mediaCountKey } from './lib/mediaUploadSummary';
/**
 * ReviewComposerV2 - steps 2 and 3 of the unified composer's review path.
 *
 * THE ORDER, AND WHY IT IS THIS ORDER (phase 2 of BRIEF_THE_UNIFIED_COMPOSER):
 *   Step 1 of 3  What are you sharing? + which course   (a sheet, not this file)
 *   Step 2 of 3  Photos and a few words                 (here)
 *   Step 3 of 3  How good is it? - dial AND breakdown   (here, one screen)
 *   then         the receipt                            (rendered by the parent)
 *
 * The old order was Score -> Breakdown -> Words, and the measured funnel says
 * the crowded optional screen at the END was the leak: the old Words step lost
 * 44% of everyone who reached it with every mandatory field already filled,
 * while the Breakdown lost 21%. So words move IN FRONT of the score, the
 * breakdown joins the dial on one screen, and the rating - the thing the flow
 * exists for - is the last thing asked rather than the first.
 *
 * Step 1 retains the shared strip; Step 2 uses its heading's display-only
 * counter. ReviewScoreHeadings owns this choice and the shared category
 * average; SubmitBar measures its fixed score footer for the bottom reserve.
 *
 * All writes flow through the v2 RPCs - the client never touches
 * course_ratings, posts, notifications, user_courses, or
 * user_top10_exclusions directly.
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { claimOverlayChrome, releaseOverlayChrome } from '@/lib/routeChrome';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { notifyComposerCompleted } from '@/features/composer-flow/composerFlowStore';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { invalidateCourseRatingCaches } from '@/utils/invalidateCourseRatingCaches';
import { toast } from '@/lib/toast';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useActiveActor } from '@/context/ActiveActorContext';
import { MentionsComposerInput } from '@/components/mentions/MentionsComposerInput';
import AccessControl from '@/components/AccessControl';
import { useDraftDismissGuard } from '@/components/ui/useDraftDismissGuard';
import { ReviewLeaveSheet, countWords } from './components/ReviewLeaveSheet';
import { WizardIslands } from '@/features/post-v2/components/WizardIslands';
import { PostTaggedSection } from '@/features/post-v2/components/golf/PostTaggedSection';
import { Trash2 } from 'lucide-react';
import { DARK_CHROME_GLASS_MATERIAL } from '@/lib/tokens/glass';
import { useMyRatedScores, calibrationRank } from './hooks/useMyRatedScores';
import { ordinalWord } from '@/features/composer-flow/reviewCourseSearchRules';
import { useTranslation } from 'react-i18next';

import { RV2 } from './tokens';
import {
  useReviewComposer,
  FIRST_STEP,
  LAST_STEP,
  REVIEW_TOTAL_STEPS,
} from './hooks/useReviewComposer';
import { useReviewSubmit } from './hooks/useReviewSubmit';
import { useReviewMediaPipeline } from './hooks/useReviewMediaPipeline';
import { VoiceDictateButton } from './components/VoiceDictateButton';
import { OverallScrubber } from './components/OverallScrubber';
import { CategoryGrid, type CategoryCopy } from './components/CategoryGrid';
import { MediaTray } from './components/MediaTray';
import { createPortal } from 'react-dom';
import { ShotTagSheet } from '@/features/post-v2/components/golf/GolfPostSections';
import { shotTagLabel, type ShotTag } from '@/features/post-v2/lib/golfPostRules';
import { ReviewMediaPreview } from './components/ReviewMediaPreview';
import { MediaPreviewViewer } from '@/components/shared/media/MediaPreviewViewer';
import { generateStreamHlsUrl } from '@/config/cloudflareStream';
import { ReviewStepOneHero, useHeroFold } from './components/ReviewStepOneHero';
import { useReviewHeaderFacts } from './hooks/useReviewHeaderFacts';
import { useTextClearedTracking } from './hooks/useTextClearedTracking';
import { useReviewHoleTags } from './hooks/useReviewHoleTags';
import { ShareToggle } from './components/ShareToggle';
import { SubmitBar } from './components/SubmitBar';
import { ReviewReceipt, ordinal } from './components/ReviewReceipt';

import { EditLossSheet, editLoss, type EditLoss } from './components/EditLossSheet';
import { RemoveReviewSheetV2 } from './components/RemoveReviewSheetV2';
import type { CategoryKey, ExistingMedia, ExistingReview, ReviewV2Course } from './types';
import { RateCoursePageSkeleton } from '@/components/skeletons/RateCoursePageSkeleton';
import { ReviewStepHeading, ReviewCategoriesHeading } from './components/ReviewScoreHeadings';
import { shortCourseName } from '@/features/courses/_shared/courseLabel';
import { useComposerFlowStore } from '@/features/composer-flow/composerFlowStore';
import { useTop100Config } from '@/hooks/top100/useTop100Config';
import { missingScores, scoreAction, scoreFooter, scoreShareKey, thresholdLineKey } from './lib/scoreStepRules';
import { focusMissingScore } from './lib/scoreStepNavigation';
import { useReviewPlayedWith } from './hooks/useReviewPlayedWith';
import { saveReviewSocial } from './lib/saveReviewSocial';
import { useKeyboardDismiss } from '@/lib/keyboard/useKeyboardDismiss';
import { KeyboardDonePill } from '@/lib/keyboard/KeyboardDonePill';

/** Brief 130: the review flow's canvas, replacing RV2.canvas on these surfaces only. */
const RW_CANVAS = '#0A0A0C';

/* THE TEE ROW IS GONE FROM THE COMPOSER (phase 2 §7).
 *
 * A tee is a fact about the ROUND, not part of a review, and no screen in the
 * flow asks for one any more. `p_tee_label` and the `teeLabel` state stay: the
 * RPC parameter is unchanged and an EDIT still carries forward whatever label
 * the published review already holds, so editing a review never silently drops
 * its tee.
 *
 * THE DERIVATION IS NOT WIRED, DELIBERATELY. The brief has it resolved at
 * submit from the member's most recent gam_round_stats row at the course, read
 * from tee_marker - and tee_marker is NULL on all 3,563 rows in that table, so
 * the derivation would be a guaranteed null dressed up as a lookup. Reported
 * rather than shipped; see the reply accompanying this phase.
 *
 * review_tee_selected stays registered in eventLabels and stops firing. Its flat
 * line from this date is this removal, not a regression.
 */

interface ReceiptState {
  courseId: string;
  mediaCount: number;
  hasText: boolean;
  ratingId: string | null;
  pending?: boolean;
  uploadKey?: string | null;
  shareToFeed: boolean;
  overall: number | null;
  scores: Record<CategoryKey, number | null>;
  /** Brief 130 §5: composer state at submit, so the receipt never re-reads it. */
  taggedNames: string[];
  holeShots: number;
  holes: number[];
}

function InnerComposer() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const openOwnFeed = useOpenOwnFeed();
  const { user, loading: sessionLoading } = useSupabaseSession();
  const userId = user?.id ?? null;

  // Receipt + submitted flag live in this outer instance so they outlive the
  // keyed <Composer /> remount that follows a successful submit.
  const [success, setSuccess] = useState<ReceiptState | null>(null);
  const submittedRef = useRef(false);
  const [photoHeader, setPhotoHeader] = useState(false);

  // Receipts outlive create-to-edit remounts, never a course change. The
  // course identity guard below also covers the render before this effect.
  useEffect(() => {
    setSuccess(null);
    submittedRef.current = false;
  }, [courseId]);

  // The claim stack owns the notch in both route and overlay contexts.
  // Step 1's scrolling hero AND the confirmation receipt are transparent (the
  // photo runs behind the notch); loading and step 2 retain the canvas.
  const receiptShowing = !!(success && success.courseId === courseId);
  const immersiveNotch = photoHeader || receiptShowing;
  useLayoutEffect(() => {
    claimOverlayChrome({
      id: 'review-composer',
      statusBarStyle: 'light',
      statusBarColor: immersiveNotch ? '00000000' : 'FF' + RW_CANVAS.replace('#', '').toUpperCase(),
      shieldColor: immersiveNotch ? 'transparent' : RW_CANVAS,
    });
  }, [immersiveNotch]);
  useLayoutEffect(() => () => releaseOverlayChrome('review-composer'), []);


  const courseQ = useQuery({
    queryKey: ['rv2-course', courseId],
    enabled: !!courseId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('golf_courses')
        .select('id, name, thumbnail_image, country, sub_country, region')
        .eq('id', courseId!)
        .single();
      if (error) throw error;
      return data as ReviewV2Course;
    },
  });

  const existingQ = useQuery({
    queryKey: ['rv2-existing', courseId, userId],
    enabled: !!courseId && !!userId,
    queryFn: async () => {
      const { data } = await (supabase.from('course_ratings') as any)
        .select('id, rating, design_score, condition_score, clubhouse_score, facilities_score, review, verdict, share_to_feed, tee_label')
        .eq('course_id', courseId!)
        .eq('user_id', userId!)
        .maybeSingle();
      return (data as ExistingReview | null) ?? null;
    },
  });

  const existingMediaQ = useQuery({
    queryKey: ['rv2-existing-media', existingQ.data?.id],
    enabled: !!existingQ.data?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from('course_review_media')
        .select('id, media_url, media_type, poster_url, stream_id')
        .eq('review_id', existingQ.data!.id);
      return (data as ExistingMedia[] | null) ?? [];
    },
  });

  const profileQ = useQuery({
    queryKey: ['rv2-me', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase
        .from('user_profiles')
        .select('id, display_name, username, profile_photo_url')
        .eq('id', userId!)
        .maybeSingle();
      return (data as { display_name?: string | null; username?: string | null; profile_photo_url?: string | null } | null) ?? null;
    },
  });

  const ready =


    // eslint-disable-next-line settled/no-not-loading-empty-check -- this is a readiness gate over composed loading flags, not a claim that data is absent.
    !!courseQ.data &&
    !sessionLoading &&
    (!userId
      ? true
      // eslint-disable-next-line settled/no-not-loading-empty-check -- readiness gate: the branch already requires courseQ.data and a resolved userId.
      : !profileQ.isLoading && !existingQ.isLoading && (!existingQ.data || !existingMediaQ.isLoading));

  if (courseQ.isError) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: RW_CANVAS,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 17, fontWeight: 700, color: RV2.ink, marginBottom: 6 }}>
          Couldn&apos;t load this course
        </div>
        <div style={{ fontSize: 14, color: RV2.secondary, marginBottom: 20, maxWidth: 280 }}>
          Check your connection and try again.
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              background: RV2.ghost,
              border: `1px solid ${RV2.hairlineStrong}`,
              borderRadius: 999,
              padding: '10px 18px',
              /* CAPS ACTION (§5) at the size the brief's table gives. */
              fontSize: 15,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.10em',
              color: RV2.ink,
              cursor: 'pointer',
            }}
          >
            Go back
          </button>
          <button
            type="button"
            onClick={() => courseQ.refetch()}
            style={{
              background: RV2.ink,
              color: RV2.canvas,
              border: 0,
              borderRadius: 999,
              padding: '10px 18px',
              /* CAPS ACTION (§5). */
              fontSize: 15,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.10em',
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // The receipt lives HERE, above the keyed <Composer />, so it survives the
  // create-to-edit remount caused by invalidateCourseRatingCaches refetching
  // existingQ (the key flips from ":new" to ":<rating id>").
  if (success && success.courseId === courseId && courseQ.data) {
    return (
      <ReviewReceipt
        ratingId={success.ratingId}
        pending={!!success.pending}
        uploadKey={success.uploadKey ?? null}
        onPublished={(ratingId: string) =>
          setSuccess((s) =>
            s && (s.pending || s.ratingId !== ratingId) ? { ...s, ratingId, pending: false } : s)}
        course={courseQ.data}
        overall={success.overall}
        scores={success.scores}
        shareToFeed={success.shareToFeed}
        mediaCount={success.mediaCount}
        hasText={success.hasText}
        taggedNames={success.taggedNames}
        holeShots={success.holeShots}
        holes={success.holes}
        userId={userId}
        onClubhouse={() => openOwnFeed(success.ratingId)}
        onBack={() => navigate(`/courses/${courseQ.data!.id}`, { replace: true })}
        onNextCourse={(nextId) => {
          setSuccess(null);
          submittedRef.current = false;
          navigate(`/courses/${nextId}/rate`, { replace: true });
        }}
      />
    );
  }

  if (!ready) {
    return <RateCoursePageSkeleton />;
  }

  return (
    <Composer
      key={`${courseId}:${existingQ.data?.id ?? 'new'}`}
      course={courseQ.data!}
      userId={userId}
      existing={existingQ.data}
      existingMedia={existingMediaQ.data ?? []}
      onHeaderFormChange={setPhotoHeader}
      submittedRef={submittedRef}
      onSuccess={(payload) => {
        submittedRef.current = true;
        setSuccess({ ...payload, courseId: courseQ.data.id });
      }}
      author={{
        displayName:
          profileQ.data?.display_name ||
          profileQ.data?.username ||
          'You',
        avatarUrl: profileQ.data?.profile_photo_url ?? null,
        username: profileQ.data?.username ?? null,
      }}
      onExit={() => {
        const hs = window.history.state as { idx?: number } | null;
        if (hs && typeof hs.idx === 'number' && hs.idx > 0) {
          navigate(-1);
        } else if (courseId) {
          navigate(`/courses/${courseId}`, { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      }}
    />
  );
}


interface ComposerProps {
  onHeaderFormChange: (photo: boolean) => void;
  course: ReviewV2Course;
  userId: string | null;
  existing: ExistingReview | null | undefined;
  existingMedia: ExistingMedia[];
  author: { displayName: string; avatarUrl: string | null; username: string | null };
  onExit: () => void;
  /** Shared across remounts: true once any instance submitted successfully. */
  submittedRef: React.MutableRefObject<boolean>;
  onSuccess: (payload: Omit<ReceiptState, 'courseId'>) => void;
}

function Composer({ course, userId, existing, existingMedia, author, onExit, submittedRef, onSuccess, onHeaderFormChange }: ComposerProps) {

  const isEditMode = !!existing;
  const mode = isEditMode ? 'edit' : 'new';
  const { t } = useTranslation('courses');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { activeActor } = useActiveActor();

  /* WHY THE PIPELINE IS MOUNTED HERE AND NOT INSIDE STEP 2.
     `step` is state in THIS component, and the media pipeline and the composer
     state sit above the step branches, so crossing between step 2 and step 3
     re-renders one component - it does not remount anything that holds the
     member's work. MediaTray itself carries no state but a ref to its hidden
     input, and every preview URL belongs to the pipeline's items, so the tray
     unmounting on step 3 costs nothing: back from the dial restores the words
     and the attached files from LIVE state, never from the draft (which cannot
     carry media at all - it only counts it).
     DO NOT move this hook, or the composer state, inside a step block, and do
     not key the step bodies. Either would look like tidying and would silently
     lose a member's photographs the moment they went back to change a word. */
  const media = useReviewMediaPipeline({
    userId,
    existingMedia,
    identity: userId
      ? {
          actorType: 'personal',
          actorId: userId,
          viewerActorType: (activeActor?.type ?? 'personal') as 'personal' | 'business',
          viewerActorId: activeActor?.id ?? userId,
          authorName: author.displayName,
          authorAvatarUrl: author.avatarUrl,
          authorUsername: author.username,
          courseId: course.id,
          courseName: course.name,
        }
      : undefined,
  });
  /* LOCAL items only (_05 §1): media already on the server carries
     status 'existing' and is never at risk, so counting it would warn about
     something that is still there. */
  const draftMediaCounts = useMemo(() => {
    let photos = 0;
    let videos = 0;
    for (const it of media.items) {
      if (it.status === 'existing') continue;
      if (it.type === 'video') videos += 1;
      else photos += 1;
    }
    return { photos, videos };
  }, [media.items]);
  /* PHASE 3 RETRY. Arriving from a failed staged review's card: the member
     finished this review and the upload failed, so the part-finished draft
     notice is the wrong story. One line replaces it. Read BEFORE
     useReviewComposer so the retry flag can steer the draft key. */
  const retryLocation = useLocation();
  const retryOfPendingId =
    (retryLocation.state as { retryOfPendingId?: string } | null)?.retryOfPendingId ?? null;

  const composer = useReviewComposer(existing, course.id, draftMediaCounts, {
    retry: !!retryOfPendingId,
  });
  const personal = activeActor?.type !== 'business';
  // This wizard has no played-date field; null deliberately avoids inventing a
  // round from publication time. A future known date is supplied to this hook.
  const playedWith = useReviewPlayedWith({ userId, reviewId: existing?.id ?? null, personal, content: composer.state.reviewText, round: null });

  /* The one sentence that names the loss (_05 §1). Built from separate singular
     and plural keys rather than an interpolated count, because the six locales
     do not share one plural rule; the joiner is a key too, for the same reason.
     Null when the restored draft recorded no attached media. */

  const restoredMediaLine = useMemo(() => {
    const c = composer.restoredMediaCounts;
    if (!c) return null;
    const parts: string[] = [];
    if (c.photos > 0) {
      parts.push(
        c.photos === 1
          ? t('review.wizard.draftRestored.mediaPhoto', { count: 1 })
          : t('review.wizard.draftRestored.mediaPhotos', { count: c.photos }),
      );
    }
    if (c.videos > 0) {
      parts.push(
        c.videos === 1
          ? t('review.wizard.draftRestored.mediaVideo', { count: 1 })
          : t('review.wizard.draftRestored.mediaVideos', { count: c.videos }),
      );
    }
    if (!parts.length) return null;
    const subject = parts.join(t('review.wizard.draftRestored.mediaJoin'));
    return t('review.wizard.draftRestored.mediaLost', { subject });
  }, [composer.restoredMediaCounts, t]);


  const submit = useReviewSubmit();
  const holeTags = useReviewHoleTags(course.id, userId, media.items);



  const [removeOpen, setRemoveOpen] = useState(false);

  const [dictationFlashKey, setDictationFlashKey] = useState(0);
  /** Recording or transcribing from the Speak card (folds the photo header). */
  const [voiceActive, setVoiceActive] = useState(false);
  /** The tray chip's request to open the tagging sheet on one shot. */
  const [tagShotId, setTagShotId] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [withActive, setWithActive] = useState(false);
  const tagShot = media.items.find(item => item.id === tagShotId);
  const shotTag = (id: string): ShotTag | null => holeTags.assignments[id] != null ? { hole: holeTags.assignments[id] } : holeTags.places[id] ? { place: holeTags.places[id] } : null;
  const headerFacts = useReviewHeaderFacts(course.id);

  const step = composer.step;
  const shortName = shortCourseName(course.name ?? '');

  /* DID STEP 1 PUT US HERE? A member who came through the tiles has a step to
     go BACK to, and backing out returns them to it (the phase 1 handoff record
     reopens the sheet). A member who arrived through /courses/:id/rate, a
     course page, or an edit has no step behind them, so their leading control
     is a CLOSE, not a back arrow that would go somewhere they never were. */
  const cameFromStepOne = useComposerFlowStore((st) => st.handoff != null);
  const leadingIsClose = step === FIRST_STEP && !cameFromStepOne;

  /* THE THRESHOLD LINE'S TWO FACTS: how many ratings this course already has,
     and how many it needs before the course page prints the four bars. Both are
     reads; neither gates anything. */
  const { subscoreMinRatings } = useTop100Config();
  const ratingCountQ = useQuery({
    queryKey: ['rv2-rating-count', course.id],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { count } = await supabase
        .from('course_ratings')
        .select('id', { count: 'exact', head: true })
        .eq('course_id', course.id);
      return count ?? 0;
    },
  });

  // ---- instrumentation -------------------------------------------------
  const mountedAtRef = useRef(Date.now());
  const stepEnteredAtRef = useRef(Date.now());
  // submittedRef comes from the parent - it must survive this instance.

  const abandonRef = useRef({ step: FIRST_STEP as number, hasOverall: false, catsSet: 0 });
  abandonRef.current = {
    step,
    hasOverall: composer.overallTouched,
    catsSet: composer.catsSet,
  };

  useEffect(() => {
    // review_wizard_opened
    analyticsEvents.track('review_wizard_opened', { course_id: course.id, mode });
    return () => {
      if (submittedRef.current) return;
      // review_wizard_abandoned
      analyticsEvents.track('review_wizard_abandoned', {
        course_id: course.id,
        step: abandonRef.current.step,
        has_overall: abandonRef.current.hasOverall,
        cats_set: abandonRef.current.catsSet,
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const seenStepsRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    stepEnteredAtRef.current = Date.now();
    if (seenStepsRef.current.has(step)) return;
    seenStepsRef.current.add(step);
    // review_step_viewed
    analyticsEvents.track('review_step_viewed', { course_id: course.id, step, mode });
  }, [step, course.id, mode]);

  // rating_modal_opened: fired once when the composer mounts (open == mounted)
  useEffect(() => {
    analyticsEvents.ratings.modalOpened({
      courseId: course.id,
      courseName: course.name,
      isEditMode,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // rating_slider_changed: first slider interaction per open
  const sliderFiredRef = useRef(false);
  useEffect(() => {
    if (sliderFiredRef.current) return;
    if (
      composer.state.overall == null &&
      composer.state.scores.design == null &&
      composer.state.scores.condition == null &&
      composer.state.scores.clubhouse == null &&
      composer.state.scores.facilities == null
    ) return;
    sliderFiredRef.current = true;
    const s = composer.state.scores;
    const first: 'overall' | CategoryKey =
      composer.state.overall != null ? 'overall'
      : s.design != null ? 'design'
      : s.condition != null ? 'condition'
      : s.clubhouse != null ? 'clubhouse'
      : 'facilities';
    const value =
      first === 'overall' ? composer.state.overall!
      : (s[first] as number);
    analyticsEvents.ratings.sliderChanged({
      courseId: course.id,
      courseName: course.name,
      category: first,
      value,
    });
  }, [composer.state.overall, composer.state.scores, course.id, course.name]);

  // ---- navigation ------------------------------------------------------
  /* THE DRAFT GUARD (BRIEF_SHEET_BACK_BEHAVIOUR_03 §1a, amended by _04 §1).
   *
   * This is the longest authored text in the app and the back arrow at step 0
   * used to call clearDraft() and leave — several paragraphs of prose destroyed
   * by one 44px target with no question asked. It now asks.
   *
   * WHAT COUNTS AS DIRTY: anything the member put in — the overall score, any
   * category score, typed words, or an attached photo. NOT the tee label or
   * share toggle alone, which are defaults the member never touched.
   *
   * PATHS: this component is a ROUTE, not a sheet, so it has one in-app dismiss
   * (the header back arrow) and that is the path guarded. An OS or browser back
   * leaves the route WITHOUT calling this — and BOTH MODES now survive it,
   * because useReviewComposer writes the 24h sessionStorage draft for a create
   * AND for an edit (_04 §1). The guard is kept as well: a prompt helps the
   * member who is paying attention, a draft helps the one who was not, and this
   * is the one surface holding paragraphs of a member's own prose.
   *
   * WHAT THE DRAFT COVERS: overall score, the four category scores, the review
   * text, share-to-feed and tee label, plus the wizard step. WHAT IT DOES NOT:
   * ATTACHED MEDIA. Photos and video live in the upload pipeline, are not
   * serialisable to sessionStorage, and are still lost on an OS back.
   */

  const draftDirty =
    composer.overallTouched ||
    composer.catsSet > 0 ||
    composer.state.reviewText.trim().length > 0 ||
    media.count > 0 ||
    playedWith.tagged.length > 0;

  const exitForReal = useCallback(() => {
    composer.clearDraft();
    onExit();
  }, [composer, onExit]);

  const exitGuard = useDraftDismissGuard(draftDirty, exitForReal);

  const handleBack = useCallback(() => {
    if (step === LAST_STEP) {
      composer.setStep(FIRST_STEP);
      return;
    }
    exitGuard.requestClose();
  }, [step, composer, exitGuard]);

  /**
   * PHASE 2 — STAGED REVIEWS. handleSubmit splits on whether there is anything
   * to upload. No new files: submit_course_review_v2 directly, instant, as
   * before. Files attached: stage_course_review writes ONLY pending_reviews,
   * the member goes straight to the receipt, and reviewUploadController
   * uploads every file then publishes in one transaction — or marks the
   * staged row failed. The review never exists half-finished.
   */
  const commitSubmit = useCallback(async () => {
    if (!composer.canSubmit || submit.submitting) return;
    const overallTouched = composer.state.overall != null;
    const saveSocial = async (reviewId: string) => {
      if (!userId) return;
      await saveReviewSocial({ reviewId, userId, content: composer.state.reviewText, previous: playedWith.previous.current,
        next: playedWith.tagged.map(person => person.id), edit: isEditMode, personal });
      void qc.invalidateQueries({ queryKey: ['post-golf-tags'] });
    };
    try {
      const mediaExpected = media.pendingMediaCount();
      const capturedHoleJob = holeTags.capture();
      const holeJob = capturedHoleJob ? { ...capturedHoleJob, personal } : undefined;
      const holeValues = Object.values(holeJob?.assignments ?? {});
      const submitFacts = { taggedNames: playedWith.tagged.map(person => person.name), holeShots: holeValues.length, holes: holeValues };

      if (mediaExpected === 0) {
        // ---- NO NEW FILES: today's path, unchanged, and still instant. ----
        const { ratingId } = await submit.submit({
          courseId: course.id,
          state: composer.state,
        });
        await saveSocial(ratingId);
        // §1: the save succeeded — only now do removed published media go.
        media.commitRemovals({ courseId: course.id, mode });
        submittedRef.current = true;
        notifyComposerCompleted();
        composer.clearDraft();

        media.writeUploadedHolePhotos(holeJob);
        const attached = await media.attachToReview(ratingId, {
          queryClient: qc,
          caption: composer.state.reviewText,
        });
        if (attached.failed > 0) toast.error(t('review.toast.mediaAttachFailed'));
        else if (attached.held > 0) toast.error(t('review.toast.mediaAttachHeld'));

        invalidateCourseRatingCaches(qc);
        onSuccess({
          ratingId,
          mediaCount: media.items.length,
          hasText: composer.state.reviewText.trim().length > 0,
          pending: false,
          shareToFeed: composer.state.shareToFeed,
          overall: composer.state.overall,
          scores: composer.state.scores,
          ...submitFacts,
        });
      } else {
        // ---- FILES ATTACHED: stage, leave, let the controller finish. ----
        const pendingId = await submit.stage({
          courseId: course.id,
          state: composer.state,
          mediaExpected,
        });
        submittedRef.current = true;
        notifyComposerCompleted();
        composer.clearDraft();

        // NOT AWAITED, and NO cache sweep here: nothing the app reads has
        // changed yet; a refetch now would show the old review as current.
        media.writeUploadedHolePhotos(holeJob);
        media.startBackgroundPublish(pendingId, { queryClient: qc, holeJob, commit: { courseId: course.id, mode }, onPublished: saveSocial });

        onSuccess({
          ratingId: null,
          mediaCount: media.items.length,
          hasText: composer.state.reviewText.trim().length > 0,
          pending: true,
          uploadKey: media.uploadKey,
          shareToFeed: composer.state.shareToFeed,
          overall: composer.state.overall,
          scores: composer.state.scores,
          ...submitFacts,
        });
      }

      // review_submitted
      analyticsEvents.track('review_submitted', {
        course_id: course.id,
        mode,
        overall: composer.state.overall ?? 0,
        cats_set: composer.catsSet,
        has_text: composer.state.reviewText.trim().length > 0,
        text_len: composer.state.reviewText.trim().length,
        media_count: media.items.length,
        tee_set: composer.state.teeLabel != null,
        share_to_feed: composer.state.shareToFeed,
        staged: mediaExpected > 0,
        media_expected: mediaExpected,
        overall_touched: overallTouched,
        total_ms: Math.round(Date.now() - mountedAtRef.current),
      });
      analyticsEvents.ratings.submitted({
        courseId: course.id,
        courseName: course.name,
        isNewReview: !isEditMode,
        overallRating: composer.state.overall ?? 0,
        design: composer.state.scores.design ?? undefined,
        condition: composer.state.scores.condition ?? undefined,
        clubhouse: composer.state.scores.clubhouse ?? undefined,
        facilities: composer.state.scores.facilities ?? undefined,
      });
    } catch (e) {
      // §1: a failed save keeps every published photo on the review.
      media.discardRemovals();
      // R1 §1.3a — the silent `.catch(() => {})` that used to swallow the whole
      // flush is gone. Every failure in this function now ends in a sentence.
      toast.error(e instanceof Error ? e.message : "Couldn't save your review");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submit, media, composer, course.id, course.name, qc, isEditMode, mode, holeTags, userId, personal, playedWith]);

  /* REVIEW_EDITOR_SAFETY §2: an edit that loses published words or media asks first. */
  const [loss, setLoss] = useState<EditLoss | null>(null);
  const handleSubmit = useCallback(async () => {
    if (!composer.canSubmit || submit.submitting) return;
    const found = isEditMode ? editLoss((existing?.review ?? ''), composer.state.reviewText, media.pendingRemovals()) : null;
    if (found) { setLoss(found); return; }
    await commitSubmit();
  }, [composer.canSubmit, composer.state.reviewText, submit.submitting, isEditMode, existing, media, commitSubmit]);
  const keepLoss = useCallback(() => {
    if (loss) analyticsEvents.track('review_edit_loss_kept', { course_id: course.id, text_removed: loss.textRemoved, media_removed: loss.photos + loss.videos });
    setLoss(null);
  }, [loss, course.id]);
  const confirmLoss = useCallback(async () => {
    if (!loss) return;
    analyticsEvents.track('review_edit_loss_confirmed', { course_id: course.id, text_removed: loss.textRemoved, media_removed: loss.photos + loss.videos });
    setLoss(null);
    await commitSubmit();
  }, [loss, course.id, commitSubmit]);

  const overallCardRef = useRef<HTMLDivElement>(null);
  const scoreRowsRef = useRef<HTMLDivElement>(null);
  const handlePrimary = useCallback(() => {
    if (submit.submitting) return;
    if (step === LAST_STEP) {
      const missing = missingScores(composer.state);
      if (missing.overall) {
        analyticsEvents.track('review_score_nudge', { missing: 'overall', count: 1 });
        focusMissingScore(composer.state, overallCardRef.current, scoreRowsRef.current);
        return;
      }
      if (missing.categories.length) {
        analyticsEvents.track('review_score_nudge', { missing: 'categories', count: missing.categories.length });
        focusMissingScore(composer.state, overallCardRef.current, scoreRowsRef.current);
        return;
      }
    }
    analyticsEvents.track('review_step_completed', {
      course_id: course.id, step, ms_on_step: Math.round(Date.now() - stepEnteredAtRef.current),
    });
    if (step === FIRST_STEP) composer.setStep(LAST_STEP);
    else void handleSubmit();
  }, [step, composer, course.id, handleSubmit, submit.submitting]);

  const handleRemove = useCallback(async () => {
    if (!existing) return;
    try {
      await submit.remove(existing.id);
      // review_removed - fired only after the removal actually succeeded.
      analyticsEvents.track('review_removed', {
        course_id: course.id,
        rating_id: existing.id,
        had_text: (existing.review ?? '').trim().length > 0,
        media_count: existingMedia.length,
      });
      invalidateCourseRatingCaches(qc);
      if (existingMedia.length > 0) {
        supabase.functions
          .invoke('cleanup-review-media', {
            body: {
              mediaItems: existingMedia.map((m) => ({
                id: m.id,
                media_url: m.media_url,
                media_type: m.media_type === 'video' ? 'video' : 'image',
                stream_id: m.stream_id ?? null,
              })),
            },
          })
          .catch((err) => { console.warn('[review-v2] cleanup-review-media failed', err); });
      }
      setRemoveOpen(false);
      onExit();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't remove your review");
    }
  }, [existing, submit, existingMedia, onExit, qc, course.id]);

  // The confirmation receipt renders in the parent (InnerComposer) so it
  // outlives this instance across the create-to-edit remount.


  // Incomplete actions remain enabled: they guide, never implicitly score.
  const action = scoreAction(composer.state, isEditMode, submit.submitting);
  const buttonLabel = step === FIRST_STEP && !submit.submitting
    ? t('review.wizard.stepOne.continueToScore')
    : t(`review.wizard.${action.key}`, { count: action.count, category: action.category ? t(`review.subscore.${action.category}`) : undefined });

  /* THE FOOTER SUMMARY names what is actually there, and is omitted - never a
     placeholder - when there is nothing to name. */
  const hasWords = composer.state.reviewText.trim().length > 0;
  const hasAnyText = composer.state.reviewText.length > 0;
  /* Brief 130 §2.1: the hero shows in every step 1 state (edit and recording
     included) and scrolls; the notch is immersive while it is on screen. */
  useLayoutEffect(() => { onHeaderFormChange(step === FIRST_STEP); }, [step, onHeaderFormChange]);
  const markDictated = useTextClearedTracking(composer.state.reviewText, step === FIRST_STEP);
  const appendDictation = (text: string) => {
    const prev = composer.state.reviewText;
    const joiner = prev.length === 0 || /\s$/.test(prev) ? '' : ' ';
    composer.setReviewText(`${prev}${joiner}${text}`);
    setDictationFlashKey((k) => k + 1);
    markDictated();
  };
  const hasMedia = media.count > 0;

  /* THE FOOTER LINE (Brief 130 §2.5) names what is being sent, with <b> on
     the parts; with nothing added it says both are optional. */
  let footerSummary: React.ReactNode = null;
  if (step === FIRST_STEP) {
    const parts: string[] = [];
    if (hasMedia) parts.push(t(`review.wizard.step2.${mediaCountKey(media.items)}`, { count: media.count }));
    if (hasWords) parts.push(t('review.wizard.step2.summaryWords'));
    if (parts.length > 0) {
      const MARK = '\u0001';
      const [before = '', after = ''] = t(isEditMode ? 'review.wizard.step2.summaryEdit' : 'review.wizard.step2.summary', { what: MARK }).split(MARK);
      const joiner = t('review.wizard.step2.summaryJoin');
      footerSummary = <>{before}{parts.map((part, i) => <React.Fragment key={i}>{i > 0 && joiner}<b>{part}</b></React.Fragment>)}{after}</>;
    } else {
      footerSummary = t('review.wizard.stepOne.optionalLine');
    }
  }

  /* THE THRESHOLD LINE (Brief 130 §3.4): true for a first, second and the
     threshold review; nothing past it or on an edit. step3.threshold stays in
     the locale files unused. */
  const threshold = thresholdLineKey(ratingCountQ.data, subscoreMinRatings, isEditMode);
  const thresholdLine = threshold ? t(`review.wizard.${threshold.key}`, { ordinal: ordinalWord(threshold.n), min: ordinalWord(threshold.min) }) : null;
  if (step === LAST_STEP) {
    const line = scoreFooter(composer.state, thresholdLine);
    footerSummary = line?.threshold ?? null;
  }

  /* THE CALIBRATION LINE (Brief 130 §3.2): where the overall sits among the
     member's own rated courses, live while dragging; only with 5+ others. */
  const myRated = useMyRatedScores(userId, course.id);
  const calibration = step === LAST_STEP ? calibrationRank(composer.state.overall, myRated.data) : null;
  const calibrationShownRef = useRef(false);
  useEffect(() => { if (step !== LAST_STEP) calibrationShownRef.current = false; }, [step]);
  useEffect(() => {
    if (!calibration || calibrationShownRef.current) return;
    calibrationShownRef.current = true;
    analyticsEvents.track('review_calibration_shown', { course_id: course.id, ordinal: calibration.ordinal, total: calibration.total });
  }, [calibration, course.id]);
  const calibrationLine = calibration
    ? t(`review.wizard.step3.${calibration.ordinal === 1 ? 'calibrationFirst' : 'calibration'}`, { ordinal: ordinal(calibration.ordinal), count: calibration.total })
    : null;

  const cats: CategoryCopy[] = [
    { key: 'design', label: t('review.subscore.design'), hint: t('review.wizard.hint.design') },
    { key: 'condition', label: t('review.subscore.condition'), hint: t('review.wizard.hint.condition') },
    { key: 'clubhouse', label: t('review.subscore.clubhouse'), hint: t('review.wizard.hint.clubhouse') },
    { key: 'facilities', label: t('review.subscore.facilities'), hint: t('review.wizard.hint.facilities') },
  ];

  const composerRootRef = useRef<HTMLDivElement | null>(null);
  const keyboard = useKeyboardDismiss(composerRootRef);
  const [footerH, setFooterH] = useState(0);
  const heroFold = useHeroFold(step === FIRST_STEP);
  const islandBottom = useIslandBottom(step === LAST_STEP);
  const leaveFacts = {
    words: countWords(composer.state.reviewText),
    media: media.count,
    playedWith: playedWith.tagged.map(person => person.name),
    overall: composer.state.overall,
  };

  return (
    <div
      ref={composerRootRef}
      className="pw128 rw130"
      data-review-step={step}
      style={{ paddingBottom: step === FIRST_STEP ? footerH + 24 : footerH }}
    >
      {/* THE ISLANDS (Brief 130): the post wizard's markup and material, no
          Preview. Left: × when nothing is behind, else back; it grows the
          short name once the hero has scrolled away, and on step 2 from the
          start. Right, edit mode on step 1 only: the bin. */}
      <WizardIslands
        name={shortName}
        folded={step === LAST_STEP || heroFold.folded}
        leading={leadingIsClose ? 'close' : 'back'}
        onLeading={handleBack}
        canPreview={false}
        onPreview={() => {}}
        showPreview={false}
        trailing={isEditMode && step === FIRST_STEP ? (
          <button type="button" className="rw-island-bin" data-island-bin aria-label={t('review.wizard.deleteA11y')} style={DARK_CHROME_GLASS_MATERIAL} onClick={() => setRemoveOpen(true)}>
            <Trash2 strokeWidth={2.2} />
          </button>
        ) : null}
      />

      <div
        aria-live="polite"
        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}
      >
        {t('review.wizard.a11yStepNumber', { n: step, m: REVIEW_TOTAL_STEPS })}
      </div>

      {/* ================= STEP 1 — WORDS, PEOPLE, PHOTOS =================
          THE PIPELINE IS PATH-SPECIFIC AND THE SHELL IS NOT. The review path
          renders review-v2's MediaTray over useReviewMediaPipeline /
          reviewUploadController; the post path keeps its own tray and
          postUploadController. Not to be unified or adapted. */}
      {step === FIRST_STEP && (
        <>
          <ReviewStepOneHero
            courseId={course.id}
            courseRegion={course.region}
            subCountry={course.sub_country}
            country={course.country}
            name={course.name}
            thumbnail={course.thumbnail_image}
            facts={headerFacts}
            sentinelRef={heroFold.ref}
          />

          <section data-step1-heading className="rw-heading">
            <div className="pw-kicker">{t('step', { ns: 'composerFlow', n: 1, m: 2, defaultValue: 'Step 1 of 2' })}</div>
            <h1 style={{ ...SECTION_TITLE }}>{t(isEditMode ? 'review.wizard.stepOne.headingEdit' : 'review.wizard.stepOne.headingStep1')}</h1>
            <p>{t(isEditMode ? 'review.wizard.stepOne.ledeEdit' : 'review.wizard.stepOne.ledeStep1')}</p>
          </section>

          {/* THE NOTICES (retry / restored drafts) as one card; copy unchanged.
              Not amber: amber means the viewing member. */}
          {retryOfPendingId && (
            <div role="status" className="rw-notice" data-step1-notice="retry">
              <div className="rw-notice-body">{t('review.pending.retryNotice')}</div>
            </div>
          )}
          {!retryOfPendingId && composer.restoredFromDraft && (
            <div role="status" className="rw-notice" data-step1-notice="restored">
              <div className="rw-notice-title">{t('review.wizard.draftRestored.title')}</div>
              <div className="rw-notice-body">{t('review.wizard.draftRestored.body')}</div>
              {/* WHAT IT COULD NOT KEEP (_05 §1), inside the same notice. */}
              {restoredMediaLine && <div className="rw-notice-body">{restoredMediaLine}</div>}
              <button type="button" className="rw-notice-link" onClick={composer.discardRestoredDraft}>
                {t('review.wizard.draftRestored.discard')}
              </button>
            </div>
          )}
          {/* CREATE MODE (_05 §1): the media sentence stands alone and is
              dismissible without discarding the words. */}
          {!retryOfPendingId && !composer.restoredFromDraft && restoredMediaLine && (
            <div role="status" className="rw-notice" data-step1-notice="media">
              <div className="rw-notice-body">{restoredMediaLine}</div>
              <button type="button" className="rw-notice-link" data-quiet="true" onClick={composer.acknowledgeRestoredMedia}>
                {t('review.wizard.draftRestored.mediaDismiss')}
              </button>
            </div>
          )}

          {/* YOUR WORDS (§2.2): speaking and typing are one card. */}
          <section data-step1-words className="rw-words-section">
            <div className="pw-head"><span className="pw-kicker">{t('review.wizard.stepOne.wordsHeading')}</span></div>
            <div className="rw-words" data-words-card data-live={voiceActive}>
              <VoiceDictateButton
                idleVariant="hero"
                hasText={hasAnyText}
                onAppend={appendDictation}
                prompt={`A golf course review of ${course.name}.`}
                onActiveChange={setVoiceActive}
                onStart={() => {
                  // Analytics callsite: review_voice_started
                  analyticsEvents.track('review_voice_started', { has_text: hasAnyText });
                }}
              />
              <div className="rw-words-rule" aria-hidden />
              <div
                key={dictationFlashKey}
                data-step1-box
                className="rw-words-input"
                data-dim={voiceActive}
                data-flash={dictationFlashKey > 0}
              >
                <MentionsComposerInput
                  value={composer.state.reviewText}
                  onChange={composer.setReviewText}
                  placeholder={t('review.wizard.stepOne.typePlaceholder')}
                  currentUserId={userId}
                  emptyCaret
                  textStyle={{
                    fontSize: 16,
                    // PX, NOT A FACTOR: a unitless line-height is computed per
                    // element, so the two layers can resolve it differently.
                    lineHeight: '23px',
                    minHeight: 66,
                    maxHeight: 260,
                    padding: '0',
                    color: '#F8FAFC',
                    caretColor: '#F8FAFC',
                    placeholderColor: 'rgba(248,250,252,0.42)',
                  }}
                />
                {hasAnyText && <div className="rw-words-hint" data-mention-hint>{t('review.wizard.stepOne.mentionHint')}</div>}
              </div>
            </div>
          </section>

          {/* PLAYED WITH (§2.3): the post's Tagged presentation, review labels. */}
          {personal && (
            <PostTaggedSection
              suggestions={playedWith.suggestions}
              tagged={playedWith.tagged}
              mentioned={playedWith.mentioned}
              selfId={userId}
              search={playedWith.search}
              onToggle={playedWith.onToggle}
              kicker={t('review.wizard.stepOne.playedWithKicker')}
              lead={t('review.wizard.stepOne.playedWithLead')}
              placeholder={t('review.wizard.stepOne.playedWithPlaceholder')}
              offerWhere={t('review.wizard.stepOne.playedWithOffer')}
              inputLabel="Who did you play with?"
              context="review"
              onActiveChange={setWithActive}
            />
          )}

          {/* PHOTOS AND VIDEOS (§2.4). Tile chips open the tagging sheet. */}
          <section data-step1-photos className="pw-section">
            <div className="pw-head">
              <span className="pw-kicker">{t('review.wizard.stepOne.photosHeading')}</span>
              <span className="pw-meta" data-photos-count>
                {hasMedia ? t('review.wizard.stepOne.photosCount', { n: media.count }) : t('review.wizard.stepOne.photosUpTo')}
              </span>
            </div>
            {/* R1 §1.3c — onRetry wired: with no reviewId the item returns to
                pending and the pending set re-uploads. */}
            <MediaTray
              appearance="step1"
              onOpen={setViewerIndex}
              items={media.items}
              onPick={media.addFiles}
              onRemove={media.removeItem}
              onRetry={(id) => { void media.retryItem(id); }}
              pickerError={media.pickerError}
              onClearError={media.clearPickerError}
              emptyAside={holeTags.holes.length > 0 ? (
                <span data-hole-guide-hint>{t('review.wizard.stepOne.holeGuideHint2')}</span>
              ) : null}
              renderChip={holeTags.ready ? (it) => {
                const tag = shotTag(it.id);
                const label = shotTagLabel(tag);
                const tagged = tag != null;
                return (
                  <button
                    type="button"
                    className="rw-hole-chip"
                    data-hole-chip={tagged ? 'tagged' : 'untagged'}
                    aria-label={tag && 'hole' in tag ? `Tagged to the ${label}` : tag ? `Tagged: ${label}` : 'Tag this shot'}
                    onClick={(e) => { e.stopPropagation(); setTagShotId(it.id); }}
                  >
                    {tagged ? label : '+ Tag'}
                  </button>
                );
              } : undefined}
            />
          </section>

          <ShotTagSheet open={tagShotId != null} item={null}
            thumb={tagShot ? <ReviewMediaPreview {...tagShot} alt="" /> : undefined}
            courses={[{ id: course.id, name: course.name, country: course.country, sub_country: course.sub_country, thumbnail: course.thumbnail_image }]}
            courseIndex={0} onCourseIndex={() => {}} holes={holeTags.holes} pars={holeTags.pars}
            roundCourseId={null} roundShape={null} tag={tagShotId ? shotTag(tagShotId) : null}
            onChoose={tag => { if (tagShotId) { if (!tag) holeTags.unassign(tagShotId); else if ('hole' in tag) holeTags.assign(tagShotId, tag.hole); else holeTags.assignPlace(tagShotId, tag.place); } setTagShotId(null); }}
            onClose={() => setTagShotId(null)} />
        </>
      )}

      {/* ================= STEP 2 — THE SCORE =================
          No hero and no header bar: the named island clears the heading. */}
      {step === LAST_STEP && (
        <div className="review-score-theme" data-score-body-wrap style={{ paddingTop: islandBottom }}>
          {/* Brief 134 §3: the body starts at the measured island bottom and fills
              the screen above the measured footer; gaps grow evenly from their minimums. */}
          <div className="rw134-score-body" data-score-body style={{ minHeight: `calc(100dvh - ${islandBottom}px - ${footerH}px)` }}>
          <ReviewStepHeading step={step - 1} total={REVIEW_TOTAL_STEPS - 1} edit={isEditMode} />
          <div ref={overallCardRef} className="review-overall-card">
            <OverallScrubber value={composer.state.overall} onChange={composer.setOverall}
              caption={t('review.wizard.step3.rulerHint')} ariaLabel={t('review.wizard.step0.a11y')}
              members={headerFacts} savedRating={existing?.rating} calibration={calibrationLine} />
          </div>
          <ReviewCategoriesHeading scores={composer.state.scores} />
          <div ref={scoreRowsRef} className="rw134-contents">
            <CategoryGrid values={composer.state.scores} cats={cats} onChange={composer.setCategory} />
          </div>
          <div style={{ height: 24 }} />
          </div>
        </div>
      )}

      <div className={step === LAST_STEP ? "review-score-theme" : undefined}>
      {!withActive && <SubmitBar
        appearance={step === FIRST_STEP ? 'step1' : 'score'}
        quiet={step === LAST_STEP ? action.quiet : undefined}
        label={buttonLabel}
        enabled={!submit.submitting}
        onPress={handlePrimary}
        summary={footerSummary}
        onHeightChange={setFooterH}
        share={step === LAST_STEP ? <ShareToggle appearance="score" value={composer.state.shareToFeed} onChange={composer.setShareToFeed}
          title={t('review.wizard.step3.shareTitle')}
          sub={t(`review.wizard.step3.${scoreShareKey(media.count, hasWords)}`, { count: media.count })} /> : undefined}
      />}
      </div>

      {viewerIndex != null && createPortal(<MediaPreviewViewer items={media.items.map((item, i) => ({ id: item.id, type: item.type, previewUrl: item.previewUrl, thumbnailUrl: item.posterUrl ?? undefined, order: i,
        ...(item.type === 'video' && item.streamId && !item.previewUrl.startsWith('blob:') ? { hlsUrl: generateStreamHlsUrl(item.streamId) } : {}) }))} initialIndex={viewerIndex} onClose={() => setViewerIndex(null)} />, document.body)}

      {/* Brief 220: hidden while the Played with sheet is open. */}
      {!withActive && <KeyboardDonePill {...keyboard} />}

      {/* §1a: the one question before several paragraphs are thrown away —
          the review's own leave sheet (the shared DiscardDraftDialog is unchanged). */}
      <ReviewLeaveSheet
        open={exitGuard.confirmOpen}
        edit={isEditMode}
        facts={leaveFacts}
        onKeepEditing={exitGuard.keepEditing}
        onDiscard={exitGuard.discard}
      />

      <EditLossSheet loss={loss} onKeep={keepLoss} onConfirm={() => void confirmLoss()} />

      <RemoveReviewSheetV2
        open={removeOpen}
        course={shortName}
        hasText={(existing?.review ?? '').trim().length > 0}
        photos={existingMedia.filter(m => m.media_type !== 'video').length}
        videos={existingMedia.filter(m => m.media_type === 'video').length}
        submitting={submit.submitting}
        onCancel={() => setRemoveOpen(false)}
        onConfirm={handleRemove}
      />
    </div>
  );
}

export default function ReviewComposerV2() {
  return (
    <AccessControl requireAuth={true} noBlockingLoader={true}>
      <div className="w-full md:max-w-[440px] md:mx-auto">
        <InnerComposer />
      </div>
    </AccessControl>
  );
}

/** Brief 134 §3: the fixed back island's bottom edge, measured (never a fixed number). */
function useIslandBottom(active: boolean): number {
  const [bottom, setBottom] = useState(0);
  useLayoutEffect(() => {
    if (!active) return;
    const read = () => {
      const el = document.querySelector('[data-island-back]');
      setBottom(el ? Math.round(el.getBoundingClientRect().bottom) : 0);
    };
    read();
    const el = document.querySelector('[data-island-back]');
    const ro = typeof ResizeObserver !== 'undefined' && el ? new ResizeObserver(read) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', read);
    return () => { ro?.disconnect(); window.removeEventListener('resize', read); };
  }, [active]);
  return bottom;
}
