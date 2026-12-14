/**
 * Brief 191 §5 — one review on the business Reviews page. The header, the
 * collapsed-text rule (Brief 189) and the reply header (Briefs 189/190) are as
 * they were; this brief adds the Team badge and line, the photo count, the
 * two-column scores with their difference from the scope's average, and the
 * rule that only a verified business's owners and admins see Write a reply.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Edit3, Image as ImageIcon, MessageSquare, Trash2 } from 'lucide-react';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { MentionText } from '@/components/mentions/MentionText';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { formatHcp } from '@/lib/formatHcp';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { A, courseSubScoreTone } from '@/features/courses/components/holes/analytical/tokens';
import type { BusinessReview } from '@/hooks/useBusinessReviews';
import { CAT_ORDER, catScore, one, scoreDiff, type CatKey } from './reviewsMath';
import { NUM, R, REVIEW_CARD } from './tokens';

const P = 'business.reviews';

/** Brief 189 §2 — the collapsed review reads as one paragraph: every run of
 *  line breaks, with the spaces around it, becomes a single space, so the
 *  clamp can never end on an empty line. */
export function collapseReviewText(text: string): string {
  return text.replace(/\s*[\r\n]\s*/g, ' ').trim();
}

export function fmtRating(v: number | null): string {
  if (v == null || Number.isNaN(v)) return '-';
  return one(v);
}

/* Category labels as today (plain English, canonical order). */
const CAT_LABEL: Record<CatKey, string> = { design: 'Design', condition: 'Condition', clubhouse: 'Clubhouse', facilities: 'Facilities' };

export function ReviewCard({
  r,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
  canReply,
  businessName,
  filter = 'all',
  averages,
}: {
  r: BusinessReview;
  currentUserId: string | undefined;
  /** Brief 189 §4: names a teammate's reply. Absent, the header reads "Replied". */
  businessName?: string | null;
  /** Brief 191 §0.3: owners/admins of a verified business only. */
  canReply: boolean;
  /** Brief 191 §5.1: the Awaiting reply label shows only under All. */
  filter?: 'all' | 'unreplied';
  /** Brief 191 §5.5: the scope's category averages (§2). Absent, no differences. */
  averages?: Partial<Record<CatKey, number>>;
  onReply: (r: BusinessReview) => void;
  onEdit: (r: BusinessReview) => void;
  onDelete: (r: BusinessReview) => void;
}) {
  const { t } = useTranslation();
  const name = r.reviewer.display_name || r.reviewer.username || 'Golfer';
  const hasReply = !!r.response;
  const isTeam = r.is_team === true;
  const photos = Number(r.photo_count) || 0;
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
  const presentSubs = CAT_ORDER.map((k) => [k, catScore(r, k)] as const).filter(([, v]) => v != null) as Array<[CatKey, number]>;
  const showMore = !!r.review && (clamped || expanded);

  return (
    <div data-review-card={r.id} data-review-team={isTeam ? '' : undefined} style={REVIEW_CARD}>
      {!hasReply && !isTeam && filter === 'all' && (
        <div
          data-review-awaiting=""
          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em]"
          style={{ color: A.MUTE, marginBottom: 9 }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 3, background: R.ink }} />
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
          <div className="flex items-center min-w-0" style={{ gap: 7 }}>
            <div className="font-semibold text-[14.5px] truncate min-w-0" style={{ color: R.ink }}><InlineProMemberName userId={r.reviewer.id}>{name}</InlineProMemberName></div>
            {isTeam && (
              <span
                data-review-team-badge=""
                className="shrink-0"
                style={{ fontSize: 10.5, fontWeight: 700, padding: '1px 6px', borderRadius: 6, border: `1px solid ${R.badge}`, color: R.mute, letterSpacing: 0 }}
              >
                {t(`${P}.card.team`)}
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[11.5px] truncate tabular-nums" style={{ color: A.DIM }}>{meta}</div>
        </div>
        <div
          className="text-[26px] font-bold tabular-nums leading-none"
          /* Rating figures follow the canonical display tone. */
          style={{ color: courseSubScoreTone(r.rating), letterSpacing: '-0.025em' }}
        >
          {fmtRating(r.rating)}
        </div>
      </div>

      {r.title && (
        <div className="mt-3 text-[14px] font-semibold" style={{ color: R.ink }}>
          {r.title}
        </div>
      )}
      {r.review && (
        <p
          ref={bodyRef}
          className={`mt-2 text-[13.5px] leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}
          style={{ color: A.BODY }}
        >
          {/* Brief 189 §2: collapsed is one paragraph; expanded is as written. */}
          <MentionText text={expanded ? r.review : collapseReviewText(r.review)} />
        </p>
      )}
      {(showMore || photos > 0) && (
        <div className="mt-1 flex items-center">
          {showMore && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="text-[12.5px] font-bold active:opacity-70"
              style={{ color: A.MUTE }}
            >
              {expanded ? 'Less' : 'More'}
            </button>
          )}
          {photos > 0 && (
            <span
              data-review-photos=""
              className="inline-flex items-center"
              style={{ gap: 5, marginLeft: showMore ? 10 : 0, fontSize: 11.5, fontWeight: 600, color: R.mute, ...NUM }}
            >
              <ImageIcon size={12} strokeWidth={2.2} aria-hidden />
              <span>{t(`${P}.card.photos`, { count: photos })}</span>
            </span>
          )}
        </div>
      )}

      {presentSubs.length > 0 && (
        <div
          data-review-subs=""
          style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '6px 14px', marginTop: 12, paddingTop: 10, borderTop: `1px solid ${R.hair}` }}
        >
          {presentSubs.map(([k, v]) => {
            const avg = averages?.[k];
            const diff = avg == null ? null : scoreDiff(v, avg);
            return (
              <div key={k} data-review-sub={k} style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontSize: 12, color: R.half }}>
                <span style={{ flex: 1 }}>{CAT_LABEL[k]}</span>
                <b style={{ color: courseSubScoreTone(v), fontWeight: 700, ...NUM }}>{fmtRating(v)}</b>
                {diff && (
                  <em
                    data-review-diff={diff.tone}
                    style={{ fontStyle: 'normal', fontSize: 11, fontWeight: 700, width: 30, textAlign: 'right', color: diff.tone === 'up' ? R.up : R.dim, ...NUM }}
                  >
                    {diff.text}
                  </em>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isTeam && (
        <p data-review-team-line="" style={{ margin: '10px 0 0', fontSize: 12, color: R.dim }}>{t(`${P}.card.teamLine`)}</p>
      )}

      {hasReply ? (
        <div className="mt-3" style={{ paddingLeft: 11, borderLeft: `2px solid ${R.axis}` }}>
          <div data-reply-header="" className="text-[10px] font-bold uppercase tracking-[0.14em] truncate" style={{ color: A.DIM }}>
            {/* Brief 190: written time always stays; only the server edit stamp adds edited time. */}
            {replier} · {relativeTime(r.response!.created_at)}{r.response!.edited_at ? ` · edited ${relativeTime(r.response!.edited_at)}` : ''}
          </div>
          <p className="mt-1 text-[13px]" style={{ color: A.BODY, lineHeight: 1.55 }}>
            {r.response!.response_text}
          </p>
          {isOwnReply && (
            <div className="mt-2 flex gap-4 text-[11.5px] font-bold">
              <button onClick={() => onEdit(r)} className="inline-flex items-center gap-1 active:opacity-70" style={{ color: A.MUTE }}>
                <Edit3 size={11} strokeWidth={2.5} /> Edit
              </button>
              <button data-reply-delete="" onClick={() => onDelete(r)} className="inline-flex items-center gap-1 active:opacity-70" style={{ color: R.danger }}>
                <Trash2 size={11} strokeWidth={2.5} /> Delete
              </button>
            </div>
          )}
        </div>
      ) : canReply && !isTeam ? (
        <>
          <div style={{ height: 1, background: R.edge, margin: '12px -14px' }} />
          <button
            data-write-reply=""
            onClick={() => onReply(r)}
            className="inline-flex items-center active:opacity-80"
            style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 11, border: 'none', background: R.fill, color: R.ink, fontSize: 12, fontWeight: 700 }}
          >
            <MessageSquare size={13} strokeWidth={2.3} /> Write a reply
          </button>
        </>
      ) : null}
    </div>
  );
}
