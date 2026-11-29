/** Final outgoing-only guard: queue/Activity titles remain untouched. All sends
 * pass through this pure helper; provider copy never writes back into the row. */
import { PUSH_TITLE_MAX, type PushCopy } from '../_shared/pushCopy.ts';

const TITLES: Record<string, string> = {
  comment: '💬 New comment',
  comment_post: '💬 New comment',
  comment_reply: '💬 New reply',
  top_ten_comment: '💬 New comment',
  top_ten_reply: '💬 New reply',
  review_response: '💬 Response to your review',
  review_response_posted: '💬 Response to your review',
  business_member_added: 'Added to a business team',
  business_team_added: 'Added to a business team',
};

export function outgoingPushCopy(title: string, body: string, type: string | null, data: { parent_comment_id?: unknown } = {}): PushCopy {
  if (title.length <= PUSH_TITLE_MAX) return { title, body };
  const opening = /[.!?]$/.test(title) ? title : `${title}.`;
  // comments_v2_notify encodes ordinary replies as comment + parent_comment_id.
  const outgoingType = type === 'comment' && data.parent_comment_id ? 'comment_reply' : type;
  return {
    title: (outgoingType && TITLES[outgoingType]) || 'clbhouz',
    body: body ? `${opening} ${body}` : opening,
  };
}