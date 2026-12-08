import { describe, expect, it } from 'vitest';
import { outgoingPushCopy } from '../../supabase/functions/process-push-queue/outgoingCopy';
import { PUSH_TITLE_MAX } from '../../supabase/functions/_shared/pushCopy';

const sentence = 'Notascratchgolfer liked your review.';

describe('Brief 133 outgoing push sentence deduplication', () => {
  it('reaction sends New like and the review sentence once with its full stop', () => {
    expect(outgoingPushCopy(sentence, sentence, 'reaction')).toEqual({
      title: '❤️ New like', body: sentence,
    });
  });

  it('a body starting with the long title keeps its detail without joining the title', () => {
    const body = `${sentence} Open your review to see it.`;
    expect(outgoingPushCopy(sentence, body, 'review_like')).toEqual({
      title: '❤️ New like', body,
    });
  });

  it('a short title with a different body stays untouched', () => {
    expect(outgoingPushCopy('Review liked', sentence, 'reaction')).toEqual({
      title: 'Review liked', body: sentence,
    });
  });

  it('a long comment title still joins its different body', () => {
    expect(outgoingPushCopy('Ben Holmes commented on your post', 'Take a look.', 'comment')).toEqual({
      title: '💬 New comment', body: 'Ben Holmes commented on your post. Take a look.',
    });
  });

  it('comparison trims, case-folds and removes trailing sentence punctuation without changing the sent body', () => {
    const body = '  notascratchgolfer liked your review?!  ';
    expect(outgoingPushCopy('  NOTASCRATCHGOLFER LIKED YOUR REVIEW!!!  ', body, 'reaction')).toEqual({
      title: '❤️ New like', body,
    });
  });

  it('an unknown long sentence type uses clbhouz and retains the repeated body only once', () => {
    expect(outgoingPushCopy(sentence, sentence, 'unknown')).toEqual({ title: 'clbhouz', body: sentence });
  });

  it.each([
    ['reaction', '❤️ New like'],
    ['like', '❤️ New like'],
    ['post_like', '❤️ New like'],
    ['review_like', '❤️ New like'],
    ['mention', '@ You were mentioned'],
    ['tag', '🏷️ You were tagged'],
  ])('%s uses the approved fixed title within PUSH_TITLE_MAX', (type, title) => {
    const copy = outgoingPushCopy(sentence, sentence, type);
    expect(PUSH_TITLE_MAX).toBe(28);
    expect(copy.title).toBe(title);
    expect(copy.title.length).toBeLessThanOrEqual(PUSH_TITLE_MAX);
  });
});