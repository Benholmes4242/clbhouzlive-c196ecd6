/**
 * Brief 191 §6 — the write, edit and delete sheets. All three sit on the canon
 * BottomSheet surface and never paint it; raised tiles take SHEET_CARD. The
 * write, edit and delete calls are the page's existing ones, unchanged.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Star, X } from 'lucide-react';
import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { MentionText } from '@/components/mentions/MentionText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { SHEET_CARD, SHEET_CARD_EDGE } from '@/lib/tokens/surfaces';
import { FIELD_PLACEHOLDER_CLASS } from '@/lib/tokens/field';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { toast } from '@/lib/toast';
import {
  usePostReviewReply, useUpdateReviewReply, useDeleteReviewReply, type BusinessReview,
} from '@/hooks/useBusinessReviews';
import { fmtRating } from './ReviewCard';
import { firstName } from './reviewsMath';
import { R } from './tokens';

const P = 'business.reviews';

function RatingChip({ rating }: { rating: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11.5px] font-bold tabular-nums"
      style={{ background: A.SOFT, color: A.INK }}
    >
      <Star size={10} strokeWidth={2.5} style={{ fill: A.INK, color: A.INK }} />
      {fmtRating(rating)}
    </span>
  );
}

export function ReplySheet({ open, onClose, review, businessId, businessName, mode, existingId, existingText }: {
  open: boolean;
  onClose: () => void;
  review: BusinessReview | null;
  businessId: string;
  businessName: string | null | undefined;
  mode: 'create' | 'edit';
  existingId?: string;
  existingText?: string;
}) {
  const { t } = useTranslation();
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
    <BottomSheet open={open} onClose={onClose} ariaLabelledBy="review-reply-sheet-title" scrollBody>
      <div data-review-reply-sheet={mode} style={{ padding: '4px 16px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '0 4px 14px', borderBottom: `1px solid ${R.edge}` }}>
          <div style={{ minWidth: 0 }}>
            <h3 id="review-reply-sheet-title" style={{ margin: 0, fontSize: 20, fontWeight: 700, color: R.ink }}>
              {mode === 'edit' ? t(`${P}.sheet.editTitle`) : 'Reply to review'}
            </h3>
            <p data-review-posted-as="" style={{ margin: '3px 0 0', fontSize: 13, color: R.mute }}>
              {t(`${P}.sheet.postedAs`, { business: businessName ?? '' })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 flex items-center justify-center active:opacity-70"
            style={{ width: 40, height: 40, borderRadius: '50%', border: `1px solid ${R.axis}`, background: 'none', color: R.ink }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Original review, quoted */}
        <div data-review-quote="" style={{ marginTop: 14, padding: 12, borderRadius: 16, background: SHEET_CARD, border: `1px solid ${SHEET_CARD_EDGE}` }}>
          <div className="flex items-center gap-2">
            <SquircleAvatar
              src={review.reviewer.profile_photo_url || undefined}
              alt={review.reviewer.display_name || 'Reviewer'}
              userId={review.reviewer.id}
              size={28}
              hairlineRing
              ringColor={DARK_HAIRLINE}
            />
            <div style={{ fontSize: 14, fontWeight: 700, color: R.ink }}>
              <InlineProMemberName userId={review.reviewer.id}>{review.reviewer.display_name || review.reviewer.username || 'Golfer'}</InlineProMemberName>
            </div>
            <RatingChip rating={review.rating} />
          </div>
          {review.review && (
            <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.5, color: R.text }}>
              <MentionText text={review.review} />
            </p>
          )}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 1000))}
          placeholder="Thank the golfer, address specifics, invite them back..."
          className={`review-reply-field w-full resize-none outline-none ${FIELD_PLACEHOLDER_CLASS}`}
          style={{
            display: 'block', marginTop: 12, minHeight: 110, padding: '12px 14px', borderRadius: 16, background: SHEET_CARD,
            fontSize: 14.5, lineHeight: 1.5, color: R.ink, fontFamily: 'inherit',
          }}
        />
        <div style={{ marginTop: 8, textAlign: 'right' }}>
          <span className="tabular-nums" style={{ fontSize: 12, color: count > 900 ? R.danger : R.dim }}>{count}/1000</span>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={disabled}
          className="active:opacity-90"
          style={{
            marginTop: 14, width: '100%', height: 52, borderRadius: 16, border: 'none', fontSize: 15, fontWeight: 700,
            background: disabled ? 'rgba(255,255,255,0.08)' : R.ink,
            color: disabled ? 'rgba(248,250,252,0.38)' : R.onInk,
          }}
        >
          {busy ? 'Posting...' : mode === 'edit' ? 'Save changes' : 'Post reply'}
        </button>
      </div>
    </BottomSheet>
  );
}

export function DeleteReplySheet({ target, onClose, businessId }: {
  target: BusinessReview | null;
  onClose: () => void;
  businessId: string;
}) {
  const { t } = useTranslation();
  const del = useDeleteReviewReply(businessId);
  const first = firstName(target?.reviewer.display_name);
  const confirm = async () => {
    if (!target?.response) return;
    try {
      await del.mutateAsync({ responseId: target.response.id });
      toast.success('Reply deleted');
    } catch { /* toast fired inside mutation */ }
    onClose();
  };
  return (
    <BottomSheet open={!!target} onClose={onClose} ariaLabelledBy="review-delete-sheet-title">
      <div data-review-delete-sheet="" style={{ padding: '4px 16px 14px' }}>
        <h3 id="review-delete-sheet-title" style={{ margin: 0, padding: '0 4px', fontSize: 22, fontWeight: 700, color: R.ink }}>
          {t(`${P}.sheet.deleteTitle`)}
        </h3>
        <p data-review-delete-line="" style={{ margin: '6px 0 0', padding: '0 4px', fontSize: 13, lineHeight: 1.45, color: R.mute }}>
          {first ? t(`${P}.sheet.deleteLine`, { first }) : t(`${P}.sheet.deleteLineNoName`)}
        </p>
        <div style={{ marginTop: 10 }}>
          <button
            type="button"
            data-review-delete-confirm=""
            onClick={confirm}
            disabled={del.isPending}
            className="active:opacity-90"
            style={{ marginTop: 14, width: '100%', height: 52, borderRadius: 16, border: 'none', background: R.danger, color: R.onInk, fontSize: 15, fontWeight: 700 }}
          >
            {t(`${P}.sheet.deleteConfirm`)}
          </button>
          <button
            type="button"
            data-review-delete-cancel=""
            onClick={onClose}
            className="active:opacity-70"
            style={{ width: '100%', height: 46, marginTop: 8, border: 'none', background: 'none', fontSize: 14.5, fontWeight: 700, color: R.mute }}
          >
            {t(`${P}.sheet.cancel`)}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
