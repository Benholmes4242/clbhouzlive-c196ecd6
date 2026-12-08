import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

function mention(data: Record<string, unknown>): ActivityFeedRowV2 {
  return {
    notif_id: 'mention-129', notif_type: 'mention', created_at: '2026-12-08T12:00:00Z',
    is_read: false, message: null, title: null, entity_type: 'comment', entity_id: null,
    data: { source_type: 'comment', ...data }, actor_user_id: 'actor',
    actor_username: null, actor_display_name: null, actor_avatar_url: null,
    actor_kind: 'personal', actor_route_id: null, liker_avatar_urls: null,
    target_course_name: null, target_course_image: null, target_poster_url: null,
    target_review_rating: null,
  };
}

describe('Brief 129 comment mention destinations', () => {
  it('opens a post at its comment', () => {
    expect(getActivityLink(mention({ target_type: 'post', post_id: 'post', comment_id: 'comment' })))
      .toBe('/post/post/comment/comment');
  });
  it('opens a round through the existing earlier round branch', () => {
    expect(getActivityLink(mention({ target_type: 'round', whs_score_id: 'score', score_id: 'score', is_round: true, post_type: 'round', post_id: 'post', comment_id: 'comment' })))
      .toBe('/round/score');
  });
  it('opens the review before a carried post id', () => {
    expect(getActivityLink(mention({ target_type: 'review', course_id: 'course', review_id: 'review', target_id: 'other', post_id: 'post', comment_id: 'comment' })))
      .toBe('/courses/course?tab=reviews&review=review');
  });
  it('uses target_id when review_id is absent', () => {
    expect(getActivityLink(mention({ target_type: 'review', course_id: 'course', target_id: 'review' })))
      .toBe('/courses/course?tab=reviews&review=review');
  });
  it('opens the Reviews tab without a review id', () => {
    expect(getActivityLink(mention({ target_type: 'review', course_id: 'course' })))
      .toBe('/courses/course?tab=reviews');
  });
  it('is inert for a review without a course, even with a post id', () => {
    expect(getActivityLink(mention({ target_type: 'review', review_id: 'review', post_id: 'post' }))).toBe('');
  });
  it('opens the Top 10 owner and course at the comment', () => {
    expect(getActivityLink(mention({ target_type: 'top_ten', target_user_id: 'owner', course_id: 'course', comment_id: 'comment', post_id: 'post' })))
      .toBe('/profile/owner?tab=courses&course=course&top_ten_comment=comment');
  });
  it('retains the Top 10 parent for a reply', () => {
    expect(getActivityLink(mention({ target_type: 'top_ten', target_user_id: 'owner', course_id: 'course', comment_id: 'comment', parent_comment_id: 'parent' })))
      .toBe('/profile/owner?tab=courses&course=course&top_ten_comment=comment&top_ten_parent=parent');
  });
  it('keeps old post-only rows opening comments', () => {
    expect(getActivityLink(mention({ post_id: 'post' }))).toBe('/post/post?openComments=1');
  });
  it('keeps old post rows targeting their comment', () => {
    expect(getActivityLink(mention({ post_id: 'post', comment_id: 'comment' }))).toBe('/post/post/comment/comment');
  });
  it('leaves comments-v2 mention synchronization solely on the server', () => {
    const sources = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? sources(path) : /\.[cm]?[jt]sx?$/.test(entry.name) ? [path] : [];
    });
    const files = sources('src/features/comments-v2');
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) expect(readFileSync(file, 'utf8'), file).not.toMatch(/\bsyncMentionsForContent\b/);
  });
});