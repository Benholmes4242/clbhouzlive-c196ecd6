import { describe, expect, it } from 'vitest';
import { outgoingPushCopy } from '../../supabase/functions/process-push-queue/outgoingCopy';
import { PUSH_TITLE_MAX } from '../../supabase/functions/_shared/pushCopy';

describe('Brief 58 outgoing-only push title guard', () => {
  it('a 33-character comment title opens the body without modifying the queue row', () => {
    const row = { title: 'Ben Holmes commented on your post', body: 'Take a look.', data: { type: 'comment' } };
    expect(row.title.length).toBe(33);
    expect(outgoingPushCopy(row.title, row.body, row.data.type)).toEqual({
      title: '💬 New comment', body: 'Ben Holmes commented on your post. Take a look.',
    });
    expect(row.title).toBe('Ben Holmes commented on your post');
    expect(row.body).toBe('Take a look.');
  });
  it('a title at the 28-character limit and its body pass through untouched', () => {
    const title = 'A'.repeat(28);
    expect(outgoingPushCopy(title, 'Existing body.', 'comment')).toEqual({ title, body: 'Existing body.' });
  });
  it.each([
    ['comment_reply', '💬 New reply'],
    ['review_response_posted', '💬 Response to your review'],
    ['review_response', '💬 Response to your review'],
    ['business_team_added', 'Added to a business team'],
    ['business_member_added', 'Added to a business team'],
    ['top_ten_comment', '💬 New comment'],
    ['top_ten_reply', '💬 New reply'],
    ['unknown', 'clbhouz'],
    [null, 'clbhouz'],
  ])('long title for %s has the fixed outgoing title', (type, title) => {
    const original = 'Alexander Montgomery-Smithson sent an update';
    const copy = outgoingPushCopy(original, 'Existing body.', type);
    expect(copy.title).toBe(title);
    expect(copy.title.length).toBeLessThanOrEqual(PUSH_TITLE_MAX);
    expect(copy.body).toBe(`${original}. Existing body.`);
  });
  it('an already punctuated title opens the body without doubled punctuation', () => {
    expect(outgoingPushCopy('Ben Holmes commented on your post.', '', 'comment').body)
      .toBe('Ben Holmes commented on your post.');
  });
  it('a legacy comment carrying a parent comment id is sent as a reply', () => {
    expect(outgoingPushCopy('Alexander Montgomery-Smithson replied to your comment', 'Reply text.', 'comment', { parent_comment_id: 'parent' })).toEqual({
      title: '💬 New reply', body: 'Alexander Montgomery-Smithson replied to your comment. Reply text.',
    });
  });
});