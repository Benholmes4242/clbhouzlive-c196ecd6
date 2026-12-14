import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MentionText } from '@/components/mentions/MentionText';
import { RailChips, APPLIED_FILL } from '@/components/ui/RailChips';
import { formatHcp } from '@/lib/formatHcp';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { TITLE, FIGURE } from '@/lib/tokens/type';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Star, X, Edit3, Trash2, Sparkles } from 'lucide-react';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { toast } from '@/lib/toast';
import {
  useBusinessReviews,
  usePostReviewReply,
  useUpdateReviewReply,
  useDeleteReviewReply,
  type BusinessReview,
  type BusinessReviewFilter,
  type BusinessReviewSort,
  type BusinessReviewCourse,
} from '@/hooks/useBusinessReviews';

/* NO PRIVATE PALETTE. This page declared its own INK/HAIR/CARD_BG/GREEN/RED
   and imported nothing, which is why two import-tracing sweeps could not see
   it. Colours come from the shared manage vocabulary (itself derived from the
   analytical `A` ramp). CB90: notice figures stay neutral; rating foregrounds
   retain the shared score rule. Add a colour here and the next audit is
   blind again. */
/* GREEN is gone: its only two uses were band colours, now the canon's.
   RED stays — it is DANGER, used by the 1000-char warning and the delete/error
   blocks, a different quantity on a different scale. */
import { INK, INK_45, HAIR, CARD_BG, PAGE_BG, DANGER as RED } from '@/components/manage/ui';
import { A, courseSubScoreTone } from '@/features/courses/components/holes/analytical/tokens';
import { FIELD_PAINT_RAISED_CLASS, FIELD_PLACEHOLDER_CLASS } from '@/lib/tokens/field';

/* Dark ink on the white Retry button. */
const ON_INK = '#0B0B0D';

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

/** Brief 189 §2 — the collapsed review reads as one paragraph: every run of
 *  line breaks, with the spaces around it, becomes a single space, so the
 *  four-line clamp can never end on an empty line. */
export function collapseReviewText(text: string): string {
  return text.replace(/\s*[\r\n]\s*/g, ' ').trim();
}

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

/* Rating figures follow the canonical display tone; the wash stays structural. */
function ratingTone(rating: number): { bg: string; fg: string } {
  return { bg: A.SOFT, fg: A.INK };
}

function fmtRating(v: number | null): string {
  if (v == null || Number.isNaN(v)) return '-';
  return (Math.round(v * 10) / 10).toFixed(1);
}

/* ─────────────── Reply sheet ─────────────── */

function ReplySheet({
  open,
  onClose,
  review,
  businessId,
  mode,
  existingId,
  existingText,
}: {
  open: boolean;
  onClose: () => void;
  review: BusinessReview | null;
  businessId: string;
  mode: 'create' | 'edit';
  existingId?: string;
  existingText?: string;
}) {
  const [text, setText] = useState(existingText || '');
  const post = usePostReviewReply(businessId);
  const update = useUpdateReviewReply(businessId);

  // Reset when review changes
  useMemo(() => {
    setText(mode === 'edit' ? (existingText || '') : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [review?.id, mode, existingText]);

  if (!review) return null;
  const busy = post.isPending || update.isPending;
  const count = text.length;
  const disabled = busy || count === 0 || count > 1000;

  const handleSubmit = async () => {
    try {
      if (mode === 'edit' && existingId) {
        await update.mutateAsync({ responseId: existingId, responseText: text });
        toast.success('Reply updated');
      } else {
        await post.mutateAsync({ reviewId: review.id, responseText: text });
        toast.success('Reply posted');
      }
      onClose();
    } catch {
      /* handled in hook */
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent
        side="bottom"
        hideCloseButton
        className="p-0 border-0 rounded-t-2xl max-h-[85dvh] overflow-hidden"
        style={{ background: PAGE_BG }}
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${HAIR}` }}>
          <div>
            <div className="text-[16px] font-semibold" style={{ color: INK }}>
              {mode === 'edit' ? 'Edit reply' : 'Reply to review'}
            </div>
            <div className="text-[12px]" style={{ color: INK_45 }}>
              Posted publicly as the business
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: CARD_BG, border: `1px solid ${HAIR}` }}
            aria-label="Close"
          >
            <X size={16} style={{ color: INK }} />
          </button>
        </div>

        <div className="px-4 py-4 space-y-4 overflow-y-auto" style={{ maxHeight: '65vh' }}>
          {/* Original review preview */}
          <div style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 12, padding: 12 }}>
            <div className="flex items-center gap-2 mb-1.5">
              <SquircleAvatar
                src={review.reviewer.profile_photo_url || undefined}
                alt={review.reviewer.display_name || 'Reviewer'}
                userId={review.reviewer.id}
                size={28}
                hairlineRing
                ringColor={DARK_HAIRLINE}
              />
              <div className="text-[13px] font-semibold" style={{ color: INK }}>
                <InlineProMemberName userId={review.reviewer.id}>{review.reviewer.display_name || review.reviewer.username || 'Golfer'}</InlineProMemberName>
              </div>
              <RatingChip rating={review.rating} />
            </div>
            {review.review && (
              <p className="text-[13px] leading-relaxed" style={{ color: A.BODY }}>
                <MentionText text={review.review} />
              </p>
            )}
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 1000))}
            placeholder="Thank the golfer, address specifics, invite them back..."
            rows={6}
            /* FIELD CANON, RAISED set — the ground here is the reply CARD_BG
               card, lighter than the canvas. */
            className={`w-full resize-none outline-none ${FIELD_PAINT_RAISED_CLASS} ${FIELD_PLACEHOLDER_CLASS}`}
            style={{ padding: '12px 14px', fontSize: 15, color: INK, fontFamily: 'inherit' }}
          />
          <div className="flex items-center justify-end">
            <span className="text-[12px] tabular-nums" style={{ color: count > 900 ? RED : INK_45 }}>
              {count}/1000
            </span>
          </div>

        </div>

        <div className="px-4 pt-3 pb-0" style={{ borderTop: `1px solid ${HAIR}`, paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)' }}>
          <button
            onClick={handleSubmit}
            disabled={disabled}
            className="w-full flex items-center justify-center gap-2 active:opacity-90"
            style={{
              minHeight: 50,
              borderRadius: 14,
              background: disabled ? 'rgba(255,255,255,0.08)' : INK,
              color: disabled ? 'rgba(248,250,252,0.38)' : A.CANVAS,
              fontSize: 15,
              fontWeight: 700,
              border: 'none',
            }}
          >
            {busy ? 'Posting...' : mode === 'edit' ? 'Save changes' : 'Post reply'}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/* ─────────────── Small parts ─────────────── */

function RatingChip({ rating }: { rating: number }) {
  const t = ratingTone(rating);
  return (
    <span
      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11.5px] font-bold tabular-nums"
      style={{ background: t.bg, color: t.fg }}
    >
      <Star size={10} strokeWidth={2.5} style={{ fill: t.fg, color: t.fg }} />
      {fmtRating(rating)}
    </span>
  );
}

function Distribution({ dist }: { dist: Array<{ bucket: number; count: number }> }) {
  const max = Math.max(...dist.map((d) => d.count), 1);
  const labels: Record<number, string> = { 5: '9–10', 4: '7–8.9', 3: '5–6.9', 2: '3–4.9', 1: '0–2.9' };
  /* Rating bucket fills share white ink; bucket boundaries stay unchanged. */
  const BUCKET_REP_SCORE: Record<number, number> = {
    5: 9.5,   // 9-10
    4: 7.5,   // 7-8
    3: 5.5,   // 5-6
    2: 3.5,   // 3-4
    1: 1,     // 0-2
  };
  return (
    <div className="space-y-1.5">
      {[5, 4, 3, 2, 1].map((b) => {
        const item = dist.find((d) => d.bucket === b) || { bucket: b, count: 0 };
        const pct = (item.count / max) * 100;
        return (
          <div key={b} className="flex items-center gap-2">
            <div className="w-10 shrink-0 whitespace-nowrap text-[11px] tabular-nums font-semibold" style={{ color: INK_45 }}>
              {labels[b]}
            </div>
            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  background: courseSubScoreTone(BUCKET_REP_SCORE[b]),
                  transition: 'width 300ms ease',
                }}
              />
            </div>
            <div className="w-8 text-right text-[11px] tabular-nums" style={{ color: INK_45 }}>
              {item.count}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex-1 text-center py-2">
      <div
        className="tabular-nums"
        style={{
          color: INK,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: '-0.01em',
        }}
      >
        {value}
      </div>
      <div className="text-[11px] font-semibold" style={{ color: INK_45 }}>
        {label}
      </div>
    </div>
  );
}

/* ─────────────── Review card ─────────────── */

export function ReviewCard({
  r,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
  canReply,
  businessName,
}: {
  r: BusinessReview;
  currentUserId: string | undefined;
  /** Brief 189 §4: names a teammate's reply. Absent, the header reads "Replied". */
  businessName?: string | null;
  /** CB78 Part C: owners/admins only, matching review_responses INSERT. */
  canReply: boolean;
  onReply: (r: BusinessReview) => void;
  onEdit: (r: BusinessReview) => void;
  onDelete: (r: BusinessReview) => void;
}) {
  const name = r.reviewer.display_name || r.reviewer.username || 'Golfer';
  const hasReply = !!r.response;
  /* Brief 189 §4 — "You" only for the viewer's own reply; a teammate's reply
     is the business's. Edit/Delete keep their own (unchanged) rule. */
  const repliedByViewer = hasReply && !!currentUserId && r.response?.responded_by === currentUserId;
  const isOwnReply = canReply && repliedByViewer;
  const replier = repliedByViewer ? 'You replied' : businessName ? `${businessName} replied` : 'Replied';

  const bodyRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (el && !expanded) setClamped(el.scrollHeight > el.clientHeight + 1);
  }, [r.review, expanded]);

  const meta = [
    r.reviewer.handicap != null ? `HCP ${formatHcp(r.reviewer.handicap)}` : null,
    courseNameWithinClub(r.course_name),
    relativeTime(r.review_date),
  ].filter(Boolean).join(' · ');

  /* Canonical category order — ReviewReceipt CAT_ORDER. Absent is absent. */
  const subs: Array<[string, number | null]> = [
    ['Design', r.design_score],
    ['Condition', r.condition_score],
    ['Clubhouse', r.clubhouse_score],
    ['Facilities', r.facilities_score],
  ];
  const presentSubs = subs.filter(([, v]) => v != null) as Array<[string, number]>;

  return (
    <div style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 14, padding: 14 }}>
      {!hasReply && (
        <div
          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em]"
          style={{ color: A.MUTE, marginBottom: 9 }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 3, background: INK }} />
          Awaiting reply
        </div>
      )}
      <div className="flex items-center gap-3">
        <SquircleAvatar
          src={r.reviewer.profile_photo_url || undefined}
          alt={name}
          userId={r.reviewer.id}
          size={34}
          hairlineRing
          ringColor={DARK_HAIRLINE}
        />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[14.5px] truncate" style={{ color: INK }}><InlineProMemberName userId={r.reviewer.id}>{name}</InlineProMemberName></div>
          <div className="mt-0.5 text-[11.5px] truncate tabular-nums" style={{ color: A.DIM }}>{meta}</div>
        </div>
        <div
          className="text-[26px] font-bold tabular-nums leading-none"
          style={{ color: INK, letterSpacing: '-0.025em' }}
        >
          {fmtRating(r.rating)}
        </div>
      </div>

      {r.title && (
        <div className="mt-3 text-[14px] font-semibold" style={{ color: INK }}>
          {r.title}
        </div>
      )}
      {r.review && (
        <>
          <p
            ref={bodyRef}
            className={`mt-2 text-[13.5px] leading-relaxed ${expanded ? '' : 'line-clamp-4'}`}
            style={{ color: A.BODY }}
          >
            {/* Brief 189 §2: collapsed is one paragraph; expanded is as written. */}
            <MentionText text={expanded ? r.review : collapseReviewText(r.review)} />
          </p>
          {(clamped || expanded) && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 text-[12.5px] font-bold active:opacity-70"
              style={{ color: INK_45 }}
            >
              {expanded ? 'Less' : 'More'}
            </button>
          )}
        </>
      )}

      {presentSubs.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px]" style={{ color: INK_45 }}>
          {presentSubs.map(([label, v]) => (
            <span key={label} className="whitespace-nowrap">
              {label} <b className="tabular-nums" style={{ color: INK }}>{fmtRating(v)}</b>
            </span>
          ))}
        </div>
      )}

      {hasReply ? (
        <div className="mt-3" style={{ paddingLeft: 11, borderLeft: `2px solid ${A.BORDER}` }}>
          <div data-reply-header="" className="text-[10px] font-bold uppercase tracking-[0.14em] truncate" style={{ color: A.DIM }}>
            {/* Brief 190: written time always stays; only the server edit stamp adds edited time. */}
            {replier} · {relativeTime(r.response!.created_at)}{r.response!.edited_at ? ` · edited ${relativeTime(r.response!.edited_at)}` : ''}
          </div>
          <p className="mt-1 text-[13px]" style={{ color: A.BODY, lineHeight: 1.55 }}>
            {r.response!.response_text}
          </p>
          {isOwnReply && (
            <div className="mt-2 flex gap-4 text-[11.5px] font-bold">
              <button onClick={() => onEdit(r)} className="inline-flex items-center gap-1 active:opacity-70" style={{ color: INK_45 }}>
                <Edit3 size={11} strokeWidth={2.5} /> Edit
              </button>
              <button onClick={() => onDelete(r)} className="inline-flex items-center gap-1 active:opacity-70" style={{ color: RED }}>
                <Trash2 size={11} strokeWidth={2.5} /> Delete
              </button>
            </div>
          )}
        </div>
      ) : canReply ? (
        <>
          <div style={{ height: 1, background: HAIR, margin: '11px -14px' }} />
          <button
            data-write-reply=""
            onClick={() => onReply(r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-bold active:opacity-80"
            style={{ background: APPLIED_FILL, color: INK, border: 'none', borderRadius: 11 }}
          >
            <MessageSquare size={12} strokeWidth={2.5} /> Write a reply
          </button>
        </>
      ) : null}
    </div>
  );
}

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

  // CB68 — `?filter=unreplied` opens on the existing Awaiting reply chip.
  const [searchParams] = useSearchParams();
  // Brief 189 §1: it opens with Most recent; filter and sort never reset each other.
  const [filter, setFilter] = useState<FilterKey>(() => (searchParams.get('filter') === 'unreplied' ? 'unreplied' : 'all'));
  const [sort, setSort] = useState<SortKey>('recent');
  // Course scope is independent of both chip groups: none resets another.
  const [courseId, setCourseId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useBusinessReviews(businessId, {
    filter,
    sort,
    courseId,
  });

  const summary = data?.summary;
  const reviews = data?.reviews || [];
  // Hold the last course list across refetches so the row doesn't blink while
  // a newly selected course loads.
  const coursesRef = useRef<BusinessReviewCourse[]>([]);
  if (data?.courses && data.courses.length > 0) coursesRef.current = data.courses;
  const courses = coursesRef.current;
  const selectedCourse = courseId ? courses.find((c) => c.course_id === courseId) ?? null : null;
  const reviewedElsewhere = courses.filter((c) => c.course_id !== courseId && c.count > 0);

  const [replyTarget, setReplyTarget] = useState<{ review: BusinessReview; mode: 'create' | 'edit' } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessReview | null>(null);
  const del = useDeleteReviewReply(businessId);

  // Brief 184 §3.9 — `?reply={id}` (from the business home's Reviews panel)
  // opens the reply sheet for that review once the list and the membership
  // have settled: only for a manager, only while the review is unanswered,
  // and never again after the sheet closes. Anything else ignores it.
  const replyParam = searchParams.get('reply');
  const replyConsumed = useRef(false);
  const listSettled = !isLoading && !!data;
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

  const showEmpty = !isLoading && !isError && (summary?.count ?? 0) === 0;
  const showCourseEmpty = showEmpty && !!selectedCourse && reviewedElsewhere.length > 0;

  return (
    <ManagePageShell title="Reviews">
      <main className="px-4 pt-4 pb-22 max-w-lg mx-auto">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {/* COURSE SCOPE — above the summary because it changes the summary.
              Hidden entirely for single-course clubs. */}
          {courses.length > 1 && (
            <RailChips
              className="mb-3"
              ariaLabel="Course"
              value={courseId ?? 'all'}
              onChange={(id) => setCourseId(id === 'all' ? null : id)}
              options={[
                { id: 'all', label: 'All courses', value: courses.reduce((n, c) => n + c.count, 0) },
                ...courses.map((c) => ({ id: c.course_id, label: courseNameWithinClub(c.course_name), value: c.count })),
              ]}
            />
          )}
          {/* SUMMARY */}
          <section
            className="mb-4 p-4"
            style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 16 }}
          >
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-start gap-4">
                  <div>
                    <div
                      style={{ ...FIGURE, color: INK, fontSize: 40, letterSpacing: '-0.02em', lineHeight: 1 }}
                    >
                      {fmtRating(summary?.avg ?? null)}
                    </div>
                    <div className="mt-1 text-[11px]" style={{ color: INK_45 }}>
                      out of 10 · {summary?.count ?? 0} review{(summary?.count ?? 0) === 1 ? '' : 's'}
                    </div>
                  </div>
                  <div className="flex-1">
                    <Distribution dist={summary?.distribution || []} />
                  </div>
                </div>

                {/* stat strip */}
                <div
                  className="mt-4 flex items-center"
                  style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12 }}
                >
                  <StatCell
                    label="Awaiting"
                    value={String(summary?.awaiting_reply ?? 0)}
                  />
                  <div style={{ width: 1, height: 24, background: HAIR }} />
                  <StatCell label="Reply rate" value={`${Math.round(summary?.reply_rate ?? 0)}%`} />
                  <div style={{ width: 1, height: 24, background: HAIR }} />
                  <StatCell label="Last 30 days" value={String(summary?.this_period ?? 0)} />
                </div>
              </>
            )}
          </section>

          {/* CHIPS — filter group, hairline, sort group (Brief 189 §1) */}
          <div className="mb-3 flex items-center gap-2 overflow-x-auto no-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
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
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 14, padding: 14 }}>
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-12 w-full mt-3" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div
              className="text-center py-10 px-6"
              style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 16 }}
            >
              <div className="text-[15px] font-bold" style={{ color: INK }}>
                Couldn't load your reviews
              </div>
              <p className="text-[13px] leading-relaxed mt-1.5" style={{ color: INK_45 }}>
                Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold active:opacity-90"
                style={{ background: INK, color: ON_INK, border: 'none' }}
              >
                Retry
              </button>
            </div>
          ) : showCourseEmpty && selectedCourse ? (
            <div
              className="text-center py-10 px-6"
              style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 16 }}
            >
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
            <div
              className="text-center py-10 px-6"
              style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 16 }}
            >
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
          ) : reviews.length === 0 ? (
            <div
              className="text-center py-8 px-6 text-[13px]"
              style={{ background: CARD_BG, border: `1px solid ${HAIR}`, borderRadius: 14, color: INK_45 }}
            >
              No reviews match this filter.
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <ReviewCard
                  key={r.id}
                  r={r}
                  currentUserId={currentUserId}
                  canReply={canManage}
                  businessName={businessProfile?.name}
                  onReply={(rv) => setReplyTarget({ review: rv, mode: 'create' })}
                  onEdit={(rv) => setReplyTarget({ review: rv, mode: 'edit' })}
                  onDelete={(rv) => setDeleteTarget(rv)}
                />
              ))}
            </div>
          )}

          {/* eslint-disable-next-line settled/no-not-loading-empty-check -- canManage is a permission boolean, not query data. */}
          {!canManage && !isLoading && (
            <p className="mt-4 text-[11.5px] text-center" style={{ color: INK_45 }}>
              {membership ? t('business.reviews.replyOwnersAdminsOnly') : t('business.reviews.replyTeamMembersOnly')}
            </p>
          )}
        </motion.div>
      </main>

      {replyTarget && canManage && (
        <ReplySheet
          open={!!replyTarget}
          onClose={() => setReplyTarget(null)}
          review={replyTarget.review}
          businessId={businessId}
          mode={replyTarget.mode}
          existingId={replyTarget.mode === 'edit' ? replyTarget.review.response?.id : undefined}
          existingText={replyTarget.mode === 'edit' ? replyTarget.review.response?.response_text : undefined}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget?.response) return;
          try {
            await del.mutateAsync({ responseId: deleteTarget.response.id });
            toast.success('Reply deleted');
          } catch { /* toast fired inside mutation */ }
          setDeleteTarget(null);
        }}
        title="Delete reply"
        message="Delete this reply? Golfers will no longer see it."
        confirmText="Delete"
        confirmVariant="destructive"
      />
    </ManagePageShell>
  );
}
