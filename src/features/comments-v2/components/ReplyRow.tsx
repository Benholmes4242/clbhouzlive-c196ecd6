/**
 * ReplyRow - in-thread reply row. Same row treatment as CommentCard:
 * no background, no radius, no shadow; hairline separated, indented.
 */
import { navigateOverViewer } from '@/lib/fullscreen/navigateOverViewer';
import { useNavigate } from 'react-router-dom';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { useTranslation } from 'react-i18next';
import { ThumbsUp, MoreHorizontal } from 'lucide-react';
import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { MentionText } from '@/components/mentions/MentionText';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { getActorRouteByType } from '@/types/actor';
import { CommentImageV2 } from './CommentImageV2';
import { FIGS, A } from '@/features/courses/components/holes/analytical/tokens';
import { isEmojiOnly } from '../lib/emojiOnly';
import type { CommentV2 } from '../hooks/useCommentsV2';
import type { CommentIdentity } from '../lib/standing';
import { CommentPersonLine, COMMENT_HIGHLIGHT } from './CommentPersonLine';

/* Dark baseline (MICRO_BRIEF_COMMENTS_DARK §2). */
const INK = A.INK;
/** Comment body: the words are the content, the name is the label. */
const BODY_INK = 'rgba(248,250,252,0.88)';
const MUTE = A.MUTE;
const DIM = 'rgba(248,250,252,0.42)';

interface Props {
  comment: CommentV2;
  currentUserId: string | null;
  registerRef?: (id: string) => (el: HTMLDivElement | null) => void;
  highlighted?: boolean;
  onLike: (id: string) => void;
  onMore: (c: CommentV2) => void;
  /** Brief 127: Reply on a reply; absent on deleted replies. */
  onReply?: (c: CommentV2) => void;
  onClose?: () => void;
  identity?: CommentIdentity;
  /** Brief 150 §5 — this reply is being edited in the composer. */
  editing?: boolean;
}

export function ReplyRow({ comment, currentUserId, registerRef, highlighted, onLike, onReply, onMore, onClose, identity, editing }: Props) {
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  /* Amber = the viewer, and nothing else on this surface. */
  const isViewer = !!currentUserId && comment.user_id === currentUserId;
  const deleted = !comment.user_id || comment.display_name === 'Deleted user';
  const big = isEmojiOnly(comment.content);

  return (
    <div
      ref={registerRef?.(comment.id)}
      className="flex"
      data-comment-editing={editing ? 'true' : undefined}
      style={{ gap: 11, alignItems: 'flex-start', position: 'relative' }}
    >
      {/* Full-bleed highlight, no amber (Brief 150 §3). */}
      <span aria-hidden data-comment-highlight={highlighted ? 'true' : undefined} style={{ position: 'absolute', top: -7, bottom: -7, left: -53, right: -16, background: highlighted ? COMMENT_HIGHLIGHT : 'transparent', transition: 'background-color 300ms', pointerEvents: 'none' }} />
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
        style={{ cursor: deleted ? 'default' : 'pointer', alignSelf: 'flex-start', display: 'block', lineHeight: 0, position: 'relative' }}
      >
        <SquircleAvatar
          size={30}
          src={comment.avatar_url}
          alt={comment.display_name}
          userId={comment.actor_id ?? comment.user_id}
          hairlineRing ringColor={DARK_HAIRLINE}
        />
      </button>

      <div className="flex-1 min-w-0" style={{ position: 'relative' }}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <ProMemberName businessId={!deleted && comment.actor_type === 'business' ? comment.actor_id : null} userId={deleted || comment.actor_type === 'business' ? null : comment.actor_id ?? comment.user_id}><span className="truncate" style={{ fontSize: 14, fontWeight: 600, color: isViewer ? A.AMBER : INK, letterSpacing: '-0.01em' }}>
            {comment.display_name}
            {isViewer ? ' · You' : null}
          </span></ProMemberName>
          <span style={{ ...FIGS, fontSize: 12, color: DIM, fontVariantNumeric: 'tabular-nums' }}>
            {relativeTime(comment.created_at)}
          </span>
          {comment.is_edited && <span style={{ ...FIGS, fontSize: 12, color: DIM, fontVariantNumeric: 'tabular-nums' }}>{'\u00B7'} {t('comments.edited')}</span>}
        </div>
        <CommentPersonLine identity={identity} />

        {comment.content && (
          <MentionText
            as="div"
            text={comment.content}
            className="whitespace-pre-wrap"
            style={big
              ? { marginTop: 6, fontSize: 30, lineHeight: 1.15, color: INK }
              : { marginTop: 6, fontSize: 14.5, lineHeight: 1.45, color: BODY_INK }}
            onMentionTap={(m) => {
              onClose?.();
              navigateOverViewer(navigate, m.entityType === 'business' ? `/business/${m.entityId}` : `/profile/${m.entityId}`);
            }}
          />
        )}

        {comment.media_url && comment.media_type === 'image' && (
          <CommentImageV2 mediaUrl={comment.media_url} height={110} />
        )}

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
              }}
            />
            {comment.likes_count > 0 && (
              <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 600, color: comment.has_liked ? '#FFFFFF' : MUTE }}>
                {comment.likes_count}
              </span>
            )}
          </button>
          {!deleted && onReply ? (
            <button
              type="button"
              data-reply-row-reply=""
              onClick={() => onReply(comment)}
              className="bg-transparent border-0 p-0 cursor-pointer"
              style={{ ...FIGS, fontSize: 13, fontWeight: 600, color: MUTE }}
            >
              {t('comments.reply')}
            </button>
          ) : null}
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
  );
}

export default ReplyRow;
