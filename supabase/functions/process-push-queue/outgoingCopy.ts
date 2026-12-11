/** Final outgoing-only guard: queue/Activity titles remain untouched. All sends
 * pass through this pure helper; provider copy never writes back into the row.
 * Overflow deduplication compares normalised sentences but sends the original
 * body unchanged, preserving punctuation and detail without repeating the title. */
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
  reaction: '❤️ New like',
  like: '❤️ New like',
  post_like: '❤️ New like',
  review_like: '❤️ New like',
  mention: '@ You were mentioned',
  tag: '🏷️ You were tagged',
  /* Brief 141 ruling: coach types use the titles stored on their rows. */
  coach_request: 'Coach request',
  coach_invite: 'Coach request',
  coach_declined: 'Coach request',
  coach_confirmed: 'Coach confirmed',
  coach_dates: 'Coaching dates',
};

const normaliseSentence = (text: string): string => text.trim().toLowerCase().replace(/[.!?]+$/, '').trimEnd();

export function outgoingPushCopy(title: string, body: string, type: string | null, data: { parent_comment_id?: unknown } = {}): PushCopy {
  if (title.length <= PUSH_TITLE_MAX) return { title, body };
  // Brief 159 §6c — a message keeps the sender or group name, cut to fit.
  if (type === 'message') return { title: `${title.slice(0, PUSH_TITLE_MAX - 1)}…`, body };
  const normalisedTitle = normaliseSentence(title);
  const bodyRepeatsTitle = normalisedTitle.length > 0 && normaliseSentence(body).startsWith(normalisedTitle);
  const opening = /[.!?]$/.test(title) ? title : `${title}.`;
  // comments_v2_notify encodes ordinary replies as comment + parent_comment_id.
  const outgoingType = type === 'comment' && data.parent_comment_id ? 'comment_reply' : type;
  return {
    title: (outgoingType && TITLES[outgoingType]) || 'clbhouz',
    body: bodyRepeatsTitle ? body : body ? `${opening} ${body}` : opening,
  };
}