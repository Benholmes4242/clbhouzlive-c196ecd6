/** Brief 115 — shared business section head/card with club-owned review reads.
 * Ratings remain white. The existing stats/latest-review hooks, course picker
 * and /courses/:id/rate route are unchanged; member identity opens its profile.
 * The sibling review button owns chip/text/meta navigation, never member taps.
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBusinessReviewStats, type BusinessReviewStats } from '@/hooks/useBusinessReviewStats';
import { useClubLatestReview, type ClubLatestReview } from '@/hooks/useClubLatestReview';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { courseActivityClubName, courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { formatNumber } from '@/i18n/format';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { sayLead } from '@/lib/business/clubFormat';
import type { BusinessClubCourse } from './ClubHowItPlays';

const INK = '#F8FAFC';
const TAB = { fontVariantNumeric: 'tabular-nums' } as const;

/** "{d MMM}", with the year added when it is not the current year. */
export function reviewMetaDate(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  if (d.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
  return d.toLocaleDateString('en-GB', opts);
}

const SUB_ORDER = [
  ['design', 'Design'],
  ['condition', 'Condition'],
  ['clubhouse', 'Clubhouse'],
  ['facilities', 'Facilities'],
] as const;

function LatestReview({ review, courses, onOpen }: {
  review: ClubLatestReview;
  courses: BusinessClubCourse[];
  onOpen: (courseId: string) => void;
}) {
  const navigate = useNavigate();
  const course = courses.find(c => c.id === review.course_id);
  const courseName = courses.length > 1 && course ? courseNameWithinClub(course.name) : null;
  const date = review.review_date ? reviewMetaDate(review.review_date) : null;
  const meta = [courseName, date].filter(Boolean).join(' · ');
  const profile = review.user_profiles?.username || review.user_id;
  return <div className="club115-review" data-club-say-review>
    <div className="club115-review-who">
      <button type="button" data-club-say-profile onClick={() => navigate(`/profile/${profile}`)}>
        <SquircleAvatar size={28} src={review.user_profiles?.profile_photo_url ?? null} alt={review.user_profiles?.display_name ?? ''} userId={review.user_id} hairlineRing />
        <b><InlineProMemberName userId={review.user_id}>{review.user_profiles?.display_name ?? ''}</InlineProMemberName></b>
      </button>
    </div>
    <button type="button" className="club115-review-open" data-club-say-review-open onClick={() => onOpen(review.course_id)}>
      {review.rating != null && <span className="club115-rating-chip" data-club-say-chip>{review.rating.toFixed(1)}</span>}
      <p data-club-say-text className="club-say-clamp">{review.review}</p>
      {meta && <small>{meta}</small>}
    </button>
  </div>;
}

export function ClubWhatGolfersSay({ isClub, businessId, businessName, courses, viewerId, isTeamMember }: {
  isClub: boolean;
  businessId: string;
  businessName: string;
  courses: BusinessClubCourse[];
  viewerId?: string;
  isTeamMember?: boolean;
}) {
  const navigate = useNavigate();
  const statsQuery = useBusinessReviewStats(businessId);
  const courseIds = useMemo(() => courses.map(c => c.id), [courses]);
  const latestQuery = useClubLatestReview(courseIds);
  const [pickerOpen, setPickerOpen] = useState(false);
  if (!isClub || courses.length === 0 || statsQuery.isLoading) return null;
  const stats = statsQuery.data;
  const total = stats?.totalReviews ?? 0;
  const canRate = !!viewerId && !isTeamMember;
  const openRate = (courseId: string) => { setPickerOpen(false); navigate(`/courses/${courseId}/rate`); };
  const onRate = () => { if (courses.length === 1) openRate(courses[0].id); else setPickerOpen(true); };
  const picker = <BottomSheet open={pickerOpen} onClose={() => setPickerOpen(false)} ariaLabelledBy="club-say-picker-title">
    <div style={{ padding: '0 16px 26px' }}>
      <div id="club-say-picker-title" style={{ marginBottom: 12, color: INK, fontSize: 21, fontWeight: 700 }}>Which course did you play?</div>
      {courses.map(course => <button key={course.id} type="button" className="club115-picker-row" data-club-say-pick={course.id} onClick={() => openRate(course.id)}>
        {courseNameWithinClub(course.name)}<span>›</span>
      </button>)}
    </div>
  </BottomSheet>;

  if (total === 0) return <section className="biz110-section club115-say" data-club-what-say>
    <Head86 kicker="What golfers say" title={`No one has reviewed ${courseActivityClubName(businessName)} yet`} />
    <p className="biz110-lead">Played it? Be the first.</p>
    {canRate && <button type="button" className="biz110-post" data-club-say-rate onClick={onRate}>Rate it</button>}
    {picker}
  </section>;

  const lead = sayLead(stats);
  const subRows = SUB_ORDER.flatMap(([key, label]) => {
    const value = stats?.subRatings?.[key];
    return value == null ? [] : [{ key, label, value }];
  });
  const reviewedCourses = (stats?.courses ?? []).filter(course => course.reviewCount > 0);
  const latest = latestQuery.data ?? null;
  const average = (stats?.avgRating ?? 0).toFixed(1);
  return <section className="biz110-section club115-say" data-club-what-say>
    <div data-club-say-rating={average}><Head86 kicker="What golfers say" meta={<span data-club-say-count>{total === 1 ? '1 review' : `${formatNumber(total)} reviews`}</span>} title={`Rated ${average} out of 10`} /></div>
    <p className="biz110-lead">{lead.map((part, index) => part.bold ? <b key={index}>{part.text}</b> : part.text)}</p>
    <div className="biz110-card club115-say-card">
      {subRows.length > 0 && <div className="club115-subratings">{subRows.map(row => <div key={row.key} data-category-bar={row.key}>
        <p><span>{row.label}</span><b>{row.value.toFixed(1)}</b></p>
        <i><u data-category-fill style={{ width: `${row.value * 10}%` }} /></i>
      </div>)}</div>}
      {latest && <LatestReview review={latest} courses={courses} onOpen={id => navigate(`/courses/${id}?tab=reviews&highlight=${encodeURIComponent(latest.id)}`)} />}
      {courses.length === 1 ? <button type="button" className="club115-course-reviews" data-club-say-course={courses[0].id} data-club-say-read-all onClick={() => navigate(`/courses/${courses[0].id}?tab=reviews&at=reviews`)}>
        <b>All {formatNumber(total)} reviews</b><span>›</span>
      </button> : reviewedCourses.map(course => <button key={course.id} type="button" className="club115-course-reviews" data-club-say-course={course.id} onClick={() => navigate(`/courses/${course.id}?tab=reviews&at=reviews`)}>
        <b>{courseNameWithinClub(course.name)} reviews</b><span>{formatNumber(course.reviewCount)} ›</span>
      </button>)}
      {canRate && <div className="club115-rate-row" data-club-say-rate><span>Played it? Add your rating.</span><button type="button" data-club-say-rate-button onClick={onRate}>Rate it</button></div>}
    </div>
    {picker}
  </section>;
}
