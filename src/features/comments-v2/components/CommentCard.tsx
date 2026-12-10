/**
 * CommentCard - one top-level comment rendered as a ROW (no card, no shadow,
 * no radius). Rows are separated by a hairline; the first row has no top
 * border. Replies stay threaded in-row via ReplyRow.
 */
import { useState } from 'react';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { navigateOverViewer } from '@/lib/fullscreen/navigateOverViewer';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ThumbsUp, MoreHorizontal } from 'lucide-react';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { MentionText } from '@/components/mentions/MentionText';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { getActorRouteByType } from '@/types/actor';
import { CommentImageV2 } from './CommentImageV2';
import { ReplyRow } from './ReplyRow';
import { FIGS, A } from '@/features/courses/components/holes/analytical/tokens';
import { isEmojiOnly } from '../lib/emojiOnly';
import type { CommentV2 } from '../hooks/useCommentsV2';
import type { CommentIdentity } from '../lib/standing';
import { CommentPersonLine, COMMENT_HIGHLIGHT } from './CommentPersonLine';
export { COMMENT_HIGHLIGHT };

/* Dark baseline (MICRO_BRIEF_COMMENTS_DARK §2). Row separation is hairline
   only, so the border sits one step stronger than its light counterpart. */
const INK = A.INK;
/** Comment body: the words are the content, the name is the label. */
const BODY_INK = 'rgba(248,250,252,0.88)';
const MUTE = A.MUTE;
const DIM = 'rgba(248,250,252,0.42)';
const CONNECTOR = 'rgba(255,255,255,0.14)';

const INITIAL_REPLIES = 3;

/** Row metrics shared with CommentsSheetV2's SkeletonRows — one copy, so the
 *  placeholder can't drift from the row it stands in for. */
export const COMMENT_AVATAR_SIZE = 38;
/** Inter-row rule inset: starts past the avatar column so faces run unbroken. */
export const COMMENT_RULE_INSET = 49;

interface Props {
  comment: CommentV2;
  currentUserId: string | null;
  isFirst?: boolean;
  registerRef?: (id: string) => (el: HTMLDivElement | null) => void;
  highlightedId?: string | null;
  onReply: (c: CommentV2) => void;
  /** Brief 127: Reply on a reply (posts under this comment). */
  onReplyToReply?: (r: CommentV2) => void;
  onLike: (id: string) => void;
  onMore: (c: CommentV2) => void;
  onClose?: () => void;
  /** Brief 150 — identity line data keyed by comment id; only a commenter's
   *  first appearance is present (firstAppearanceIdentities). */
  identities?: Map<string, CommentIdentity>;
  /** Brief 150 §5 — the comment being edited in the composer. */
  editingId?: string | null;
}

export function CommentCard({
  comment,
  currentUserId,
  isFirst,
  registerRef,
  highlightedId,
  onReply,
  onReplyToReply,
  onLike,
  onMore,
  onClose,
  identities,
  editingId,
}: Props) {
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const [expanded, setExpanded] = useState(false);

  /* Amber = the viewer, and nothing else on this surface. */
  const isViewer = !!currentUserId && comment.user_id === currentUserId;
  const deleted = !comment.user_id || comment.display_name === 'Deleted user';
  const replies = comment.replies;
  const showAll = expanded || replies.length <= INITIAL_REPLIES;
  const visibleReplies = showAll ? replies : replies.slice(replies.length - INITIAL_REPLIES);
  const hiddenCount = replies.length - visibleReplies.length;
  const big = isEmojiOnly(comment.content);
  const lit = highlightedId === comment.id || editingId === comment.id;

  return (
    <div
      ref={registerRef?.(comment.id)}
      data-comment-editing={editingId === comment.id ? 'true' : undefined}
      style={{
        padding: isFirst ? '12px 0 16px' : '16px 0',
        position: 'relative',
      }}
    >
      {/* Full-bleed highlight: 16px beyond the text column both sides. */}
      <span aria-hidden data-comment-highlight={lit ? 'true' : undefined} style={{ position: 'absolute', top: 0, bottom: 0, left: -16, right: -16, background: lit ? COMMENT_HIGHLIGHT : 'transparent', transition: 'background-color 300ms', pointerEvents: 'none' }} />
      {/* Inset rule from 49px (avatar column unbroken), A.SOFT; none above the first row. */}
      {!isFirst && (
        <span aria-hidden data-comment-rule="true" style={{ position: 'absolute', top: 0, left: COMMENT_RULE_INSET, right: 0, height: 1, background: A.SOFT }} />
      )}
      {/* Parent row */}
      <div className="flex" style={{ gap: 11, alignItems: 'flex-start', position: 'relative' }}>
        <button
          data-comment-avatar="true"
          type="button"
          disabled={deleted}
          onClick={() => {
            if (deleted) return;
            onClose?.();
            navigateOverViewer(navigate, getActorRouteByType(comment.actor_type, comment.actor_id, comment.slug));
          }}
          className="shrink-0 bg-transparent border-0 p-0"
          style={{ cursor: deleted ? 'default' : 'pointer', alignSelf: 'flex-start', display: 'block', lineHeight: 0 }}
        >
          <SquircleAvatar
            size={COMMENT_AVATAR_SIZE}
            src={comment.avatar_url}
            alt={comment.display_name}
            userId={comment.actor_id ?? comment.user_id}
            hairlineRing ringColor={DARK_HAIRLINE}
          />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <ProMemberName businessId={!deleted && comment.actor_type === 'business' ? comment.actor_id : null} userId={deleted || comment.actor_type === 'business' ? null : comment.actor_id ?? comment.user_id}><span className="truncate" style={{ fontSize: 15, fontWeight: 600, color: isViewer ? A.AMBER : INK, letterSpacing: '-0.01em' }}>
              {comment.display_name}
              {isViewer ? ' · You' : null}
            </span></ProMemberName>
            <span style={{ ...FIGS, fontSize: 12, color: DIM, fontVariantNumeric: 'tabular-nums' }}>
              {relativeTime(comment.created_at)}
            </span>
            {comment.is_edited && <span style={{ ...FIGS, fontSize: 12, color: DIM, fontVariantNumeric: 'tabular-nums' }}>{'\u00B7'} {t('comments.edited')}</span>}
          </div>
          <CommentPersonLine identity={identities?.get(comment.id)} />

          {comment.content && (
            <MentionText
              as="div"
              text={comment.content}
              className="whitespace-pre-wrap"
              style={big
                ? { marginTop: 6, fontSize: 32, lineHeight: 1.15, color: INK }
                : { marginTop: 6, fontSize: 15, lineHeight: 1.45, color: BODY_INK }}
              onMentionTap={(m) => {
                onClose?.();
                navigateOverViewer(navigate, m.entityType === 'business' ? `/business/${m.entityId}` : `/profile/${m.entityId}`);
              }}
            />
          )}

          {comment.media_url && comment.media_type === 'image' && (
            <CommentImageV2 mediaUrl={comment.media_url} />
          )}

          {/* Action bar */}
          <div className="flex items-center" style={{ gap: 18, marginTop: 9 }}>
            <button
              type="button"
              onClick={() => onLike(comment.id)}
              className="flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer"
              aria-label={comment.has_liked ? t('comments.unlike') : t('comments.like')}
            >
              <ThumbsUp
                size={15}
                strokeWidth={2}
                style={{
                  fill: comment.has_liked ? '#FFFFFF' : 'none',
                  color: comment.has_liked ? '#FFFFFF' : MUTE,
                  transition: 'color 150ms, fill 150ms',
                }}
              />
              {comment.likes_count > 0 && (
                <span style={{ ...FIGS, fontSize: 13, fontWeight: 600, color: comment.has_liked ? '#FFFFFF' : MUTE }}>
                  {comment.likes_count}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onReply(comment)}
              className="bg-transparent border-0 p-0 cursor-pointer"
              style={{ ...FIGS, fontSize: 13, fontWeight: 600, color: MUTE }}
            >
              {t('comments.reply')}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onMore(comment)}
          className="shrink-0 self-start bg-transparent border-0 p-1 cursor-pointer"
          aria-label={t('comments.more')}
          style={{ color: DIM }}
        >
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Replies */}
      {replies.length > 0 && (
        <div style={{ position: 'relative', marginLeft: 17, paddingLeft: 20, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 14, borderLeft: `1px solid ${CONNECTOR}` }}>
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="bg-transparent border-0 p-0 cursor-pointer"
              style={{ ...FIGS, fontSize: 13, fontWeight: 600, color: MUTE, alignSelf: 'flex-start' }}
            >
              {t('comments.viewMoreReplies', { count: hiddenCount })}
            </button>
          )}
          {visibleReplies.map((r) => (
            <ReplyRow
              key={r.id}
              comment={r}
              currentUserId={currentUserId}
              registerRef={registerRef}
              highlighted={highlightedId === r.id || editingId === r.id}
              editing={editingId === r.id}
              onLike={onLike}
              onReply={onReplyToReply}
              onMore={onMore}
              onClose={onClose}
              identity={identities?.get(r.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CommentCard;
