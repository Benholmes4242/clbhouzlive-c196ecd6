import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RailChips } from '@/components/ui/RailChips';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { TITLE } from '@/lib/tokens/type';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import {
  useBusinessReviews,
  type BusinessReview,
  type BusinessReviewFilter,
  type BusinessReviewSort,
  type BusinessReviewCourse,
} from '@/hooks/useBusinessReviews';
import { ReviewCard, collapseReviewText } from '@/components/business/reviews/ReviewCard';
import {
  ReviewsCoursesCard, ReviewsLoadingCards, ReviewsRatedCard, ReviewsSummaryCard, ReviewsWaitingCard,
} from '@/components/business/reviews/ReviewsCards';
import { DeleteReplySheet, ReplySheet } from '@/components/business/reviews/ReviewSheets';
import {
  categorySummary, countedReviews, courseColumns, shortCourse, waitingReviews,
} from '@/components/business/reviews/reviewsMath';
import { R, REVIEW_CARD } from '@/components/business/reviews/tokens';

/* NO PRIVATE PALETTE. Colours come from the shared manage vocabulary (itself
   derived from the analytical `A` ramp) and, for Brief 191's signed-off mock,
   from components/business/reviews/tokens.ts. Add a colour here and the next
   audit is blind again.

   Brief 191 — PAGE ORDER: course chips (2+ courses) → summary → what golfers
   rate you on → course against course → waiting for a reply → filter and sort
   chips → the list → the who-can-reply line. TWO READS: the list read follows
   the chips; the analysis read is always filter all / most recent at the same
   course scope and feeds every card above the list, so filtering the list can
   never change a figure. With matching arguments the two share one cache. */
import { INK, INK_45, HAIR, CARD_BG } from '@/components/manage/ui';
import { A } from '@/features/courses/components/holes/analytical/tokens';

/* Dark ink on the white Retry button. */
const ON_INK = '#0B0B0D';

/* Tests and other callers import these from the page; they live with the card. */
export { ReviewCard, collapseReviewText };

/* Brief 189 §1 — FILTER AND SORT ARE TWO CHOICES. One row, two groups with a
   hairline between them; each group always has exactly one chip selected and
   neither resets the other or the course scope. */
type FilterKey = Extract<BusinessReviewFilter, 'all' | 'unreplied'>;
type SortKey = Extract<BusinessReviewSort, 'recent' | 'lowest'>;

const FILTER_CHIPS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'unreplied', label: 'Awaiting reply' },
];
const SORT_CHIPS: Array<{ key: SortKey; label: string }> = [
  { key: 'recent', label: 'Most recent' },
  { key: 'lowest', label: 'Lowest rated' },
];

function ChipGroup<K extends string>({ label, kind, chips, value, onChange }: {
  label: string;
  kind: 'filter' | 'sort';
  chips: Array<{ key: K; label: string }>;
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <div role="group" aria-label={label} data-review-chips={kind} className="flex gap-2 shrink-0">
      {chips.map((c) => {
        const isActive = value === c.key;
        return (
          <button
            key={c.key}
            type="button"
            aria-pressed={isActive}
            data-review-chip={c.key}
            onClick={() => onChange(c.key)}
            className="shrink-0 px-3 py-1.5 rounded-full text-[12.5px] font-semibold active:opacity-80"
            style={{
              background: isActive ? INK : CARD_BG,
              color: isActive ? A.CANVAS : INK,
              border: `1px solid ${isActive ? INK : HAIR}`,
            }}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

/* Typed outside JSX: the preview's source tagger cannot parse JSX type arguments. */
const FilterChipGroup = ChipGroup<FilterKey>;
const SortChipGroup = ChipGroup<SortKey>;

/* ─────────────── Page ─────────────── */

export default function BusinessReviewsPage() {
  const { id: businessId } = useParams<{ id: string }>();
  const { t } = useTranslation();
  useHideBottomNav();

  const { session } = useSupabaseSession();
  const currentUserId = session?.user?.id;

  const { data: membership } = useBusinessMembership(businessId);
  const canManage = !!membership?.canManage;
  const { data: businessProfile, isLoading: profileLoading } = useBusinessProfile(businessId);
  /* Brief 191 §0.3 — the database refuses replies from an unverified business,
     so every reply action needs both. */
  const canReply = canManage && businessProfile?.is_verified === true;

  // CB68 — `?filter=unreplied` opens on the existing Awaiting reply chip.
  const [searchParams] = useSearchParams();
  // Brief 189 §1: it opens with Most recent; filter and sort never reset each other.
  const [filter, setFilter] = useState<FilterKey>(() => (searchParams.get('filter') === 'unreplied' ? 'unreplied' : 'all'));
  const [sort, setSort] = useState<SortKey>('recent');
  // Course scope is independent of both chip groups: none resets another.
  const [courseId, setCourseId] = useState<string | null>(null);

  /* Brief 191 §0.2 — the analysis read first, then the list read. */
  const analysis = useBusinessReviews(businessId, { filter: 'all', sort: 'recent', courseId, limit: 100 });
  const { data, isLoading: listLoading, isError: listError, refetch } = useBusinessReviews(businessId, {
    filter,
    sort,
    courseId,
  });
  const isLoading = analysis.isLoading;
  const isError = analysis.isError || listError;

  const summary = analysis.data?.summary ?? data?.summary;
  const reviews = data?.reviews || [];
  const counted = useMemo(() => countedReviews(analysis.data?.reviews ?? []), [analysis.data?.reviews]);
  const cats = useMemo(() => categorySummary(counted), [counted]);
  const waiting = useMemo(() => waitingReviews(counted), [counted]);
  // Hold the last course list across refetches so the row doesn't blink while
  // a newly selected course loads.
  const coursesRef = useRef<BusinessReviewCourse[]>([]);
  const liveCourses = analysis.data?.courses ?? data?.courses;
  if (liveCourses && liveCourses.length > 0) coursesRef.current = liveCourses;
  const courses = coursesRef.current;
  const selectedCourse = courseId ? courses.find((c) => c.course_id === courseId) ?? null : null;
  const reviewedElsewhere = courses.filter((c) => c.course_id !== courseId && c.count > 0);

  const [replyTarget, setReplyTarget] = useState<{ review: BusinessReview; mode: 'create' | 'edit' } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessReview | null>(null);

  // Brief 184 §3.9 — `?reply={id}` (from the business home's Reviews panel)
  // opens the reply sheet for that review once the list and the membership
  // have settled: only for a manager, only while the review is unanswered,
  // and never again after the sheet closes. Anything else ignores it.
  const replyParam = searchParams.get('reply');
  const replyConsumed = useRef(false);
  const listSettled = !listLoading && !!data;
  useEffect(() => {
    if (replyConsumed.current || !replyParam || !listSettled || membership === undefined) return;
    replyConsumed.current = true;
    if (!canManage) return;
    const target = reviews.find((r) => r.id === replyParam);
    if (target && !target.response) setReplyTarget({ review: target, mode: 'create' });
  }, [replyParam, listSettled, membership, canManage, reviews]);

  if (!businessId) return null;

  // Guard: Reviews are only available for course-linked businesses.
  // Brands / coaches / retailers without a claimed club have no course_ratings to show.
  // eslint-disable-next-line settled/no-not-loading-empty-check -- the branch requires businessProfile to be present.
  if (!profileLoading && businessProfile && !businessProfile.club_id) {
    return (
      <ManagePageShell title="Reviews">
        <main className="px-4 pt-16 pb-22 max-w-lg mx-auto text-center">
          <div
            className="mx-auto mb-4 flex items-center justify-center"
            style={{ width: 56, height: 56, borderRadius: 16, background: A.SOFT }}
          >
            <Star size={24} strokeWidth={2} style={{ color: INK }} />
          </div>
          <h2 style={{ ...TITLE, color: INK }}>
            Reviews are for golf course profiles
          </h2>
          <p className="mt-2" style={{ color: INK_45, fontSize: 14, lineHeight: 1.45 }}>
            Only businesses linked to a claimed golf course can receive and reply to reviews.
          </p>
        </main>
      </ManagePageShell>
    );
  }

  const showEmpty = !isLoading && !isError && !!summary && summary.count === 0 && (summary.team_count ?? 0) === 0;
  const showCourseEmpty = showEmpty && !!selectedCourse && reviewedElsewhere.length > 0;
  const showCards = !isLoading && !isError && !showEmpty && !!summary;
  /* §3 — All courses only, and only when 2+ courses each have a counted review. */
  const columns = courseId ? [] : courseColumns(counted, courses.map((c) => c.course_id));
  const emptyCard = { ...REVIEW_CARD, borderRadius: 16, padding: undefined } as const;

  return (
    <ManagePageShell title="Reviews">
      <main className="pb-22 max-w-lg mx-auto">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {/* COURSE SCOPE — above the summary because it changes the summary.
              Hidden entirely for single-course clubs. */}
          {courses.length > 1 && !isError && !(showEmpty && !showCourseEmpty) && (
            <div style={{ padding: '12px 16px 0' }}>
              <RailChips
                ariaLabel="Course"
                value={courseId ?? 'all'}
                onChange={(id) => setCourseId(id === 'all' ? null : id)}
                options={[
                  { id: 'all', label: 'All courses', value: courses.reduce((n, c) => n + c.count, 0) },
                  ...courses.map((c) => ({ id: c.course_id, label: courseNameWithinClub(c.course_name), value: c.count })),
                ]}
              />
            </div>
          )}

          {isError ? (
            <div className="text-center py-10 px-6" style={emptyCard} data-reviews-error="">
              <div className="text-[15px] font-bold" style={{ color: INK }}>
                Couldn't load your reviews
              </div>
              <p className="text-[13px] leading-relaxed mt-1.5" style={{ color: INK_45 }}>
                Check your connection and try again.
              </p>
              <button
                type="button"
                /* One refetch when the two reads share a cache; both when the chips have moved the list. */
                onClick={() => { void analysis.refetch(); if (filter !== 'all' || sort !== 'recent') void refetch(); }}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold active:opacity-90"
                style={{ background: INK, color: ON_INK, border: 'none' }}
              >
                Retry
              </button>
            </div>
          ) : isLoading ? (
            <ReviewsLoadingCards />
          ) : showCourseEmpty && selectedCourse ? (
            <div className="text-center py-10 px-6" style={emptyCard} data-reviews-empty="course">
              <div
                className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-3"
                style={{ background: A.SOFT }}
              >
                <Sparkles size={22} style={{ color: INK }} />
              </div>
              <div className="text-[16px] font-bold" style={{ color: INK }}>
                No reviews for the {courseNameWithinClub(selectedCourse.course_name)} yet
              </div>
              <p className="text-[13px] leading-relaxed mt-1.5" style={{ color: INK_45 }}>
                {reviewedElsewhere.length === 1
                  ? `Every review your club has received is on the ${courseNameWithinClub(reviewedElsewhere[0].course_name)}.`
                  : 'Your reviews are on your other courses.'}
              </p>
            </div>
          ) : showEmpty ? (
            <div className="text-center py-10 px-6" style={emptyCard} data-reviews-empty="all">
              <div
                className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-3"
                style={{ background: A.SOFT }}
              >
                <Sparkles size={22} style={{ color: INK }} />
              </div>
              <div className="text-[16px] font-bold" style={{ color: INK }}>
                No reviews yet
              </div>
              <p className="text-[13px] leading-relaxed mt-1.5" style={{ color: INK_45 }}>
                Once golfers rate your courses on clbhouz, their reviews will land here. Reply publicly to build trust and win return visits.
              </p>
            </div>
          ) : showCards && summary ? (
            <>
              <ReviewsSummaryCard
                summary={summary}
                counted={counted}
                scopeName={selectedCourse ? courseNameWithinClub(selectedCourse.course_name) : businessProfile?.name}
              />
              <ReviewsRatedCard counted={counted} courseShort={selectedCourse ? shortCourse(selectedCourse.course_name) : null} />
              {columns.length >= 2 && <ReviewsCoursesCard columns={[columns[0], columns[1]]} />}
              {canManage && businessProfile && (
                <ReviewsWaitingCard
                  waiting={waiting}
                  canReply={canReply}
                  businessId={businessId}
                  businessName={businessProfile.name}
                  multiCourse={courses.length > 1}
                  onReply={(rv) => setReplyTarget({ review: rv, mode: 'create' })}
                />
              )}

              {/* CHIPS — filter group, hairline, sort group (Brief 189 §1) */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" style={{ WebkitOverflowScrolling: 'touch', padding: '16px 16px 0' }}>
                <FilterChipGroup label="Filter" kind="filter" chips={FILTER_CHIPS} value={filter} onChange={setFilter} />
                <span
                  aria-hidden="true"
                  data-review-chip-divider=""
                  className="shrink-0"
                  style={{ width: 1, height: 18, background: HAIR, margin: '0 4px' }}
                />
                <SortChipGroup label="Sort" kind="sort" chips={SORT_CHIPS} value={sort} onChange={setSort} />
              </div>

              {/* LIST */}
              {listLoading ? (
                [0, 1, 2].map((i) => (
                  <div key={i} style={REVIEW_CARD}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-3 w-1/3" />
                      </div>
                    </div>
                    <Skeleton className="h-12 w-full mt-3" />
                  </div>
                ))
              ) : reviews.length === 0 ? (
                <div className="text-center py-8 px-6 text-[13px]" style={{ ...emptyCard, color: INK_45 }}>
                  No reviews match this filter.
                </div>
              ) : (
                reviews.map((r) => (
                  <ReviewCard
                    key={r.id}
                    r={r}
                    currentUserId={currentUserId}
                    canReply={canReply}
                    businessName={businessProfile?.name}
                    filter={filter}
                    averages={cats.byKey}
                    onReply={(rv) => setReplyTarget({ review: rv, mode: 'create' })}
                    onEdit={(rv) => setReplyTarget({ review: rv, mode: 'edit' })}
                    onDelete={(rv) => setDeleteTarget(rv)}
                  />
                ))
              )}
            </>
          ) : null}

          {/* eslint-disable-next-line settled/no-not-loading-empty-check -- canManage is a permission boolean, not query data. */}
          {!canManage && !isLoading && (
            <p className="text-[11.5px] text-center" style={{ color: R.half, margin: '14px 16px 0' }} data-reviews-who="">
              {membership ? t('business.reviews.replyOwnersAdminsOnly') : t('business.reviews.replyTeamMembersOnly')}
            </p>
          )}
        </motion.div>
      </main>

      {replyTarget && canReply && (
        <ReplySheet
          open={!!replyTarget}
          onClose={() => setReplyTarget(null)}
          review={replyTarget.review}
          businessId={businessId}
          businessName={businessProfile?.name}
          mode={replyTarget.mode}
          existingId={replyTarget.mode === 'edit' ? replyTarget.review.response?.id : undefined}
          existingText={replyTarget.mode === 'edit' ? replyTarget.review.response?.response_text : undefined}
        />
      )}

      <DeleteReplySheet target={canReply ? deleteTarget : null} onClose={() => setDeleteTarget(null)} businessId={businessId} />
    </ManagePageShell>
  );
}
