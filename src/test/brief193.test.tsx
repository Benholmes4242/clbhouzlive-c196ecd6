/** Brief 193: real tracker plus isolated execution of the page's visit effect and author callbacks.
 * Source harnesses keep these tests off the full media/profile dependency graph without replacing rules. */
import React, { useEffect, useRef } from 'react';
import { readFileSync } from 'node:fs';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '@/locales/en/common.json';
const h = vi.hoisted(() => ({ insert: vi.fn(), session: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession: h.session }, from: () => ({ insert: h.insert }) } }));
vi.mock('@/lib/logger', () => ({ AppLog: { error: vi.fn() } }));
import { trackBusinessAnalyticsEvent } from '@/lib/businessAnalyticsTracking';
const source = (path: string) => readFileSync(`src/${path}`, 'utf8');
beforeEach(() => { vi.clearAllMocks(); h.insert.mockResolvedValue({ error: null }); h.session.mockResolvedValue({ data: { session: { user: { id: 'golfer' } } }, error: null }); });
afterEach(cleanup);
describe('Brief 193 identity', () => {
  it('omitted userId inserts the current session golfer', async () => {
    await trackBusinessAnalyticsEvent({ businessId: 'b', eventType: 'content_impression' });
    expect(h.session).toHaveBeenCalledTimes(1); expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: 'golfer' }));
  });
  it('no session still inserts null', async () => {
    h.session.mockResolvedValue({ data: { session: null }, error: null });
    await trackBusinessAnalyticsEvent({ businessId: 'b', eventType: 'content_impression' });
    expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: null }));
  });
  it('explicit null never reads the session', async () => {
    await trackBusinessAnalyticsEvent({ businessId: 'b', eventType: 'content_impression', userId: null });
    expect(h.session).not.toHaveBeenCalled(); expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: null }));
  });
  it('explicit identity never reads the session', async () => {
    await trackBusinessAnalyticsEvent({ businessId: 'b', eventType: 'content_impression', userId: 'given' });
    expect(h.session).not.toHaveBeenCalled(); expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: 'given' }));
  });
  it('thrown session read does not stop the insert', async () => {
    h.session.mockRejectedValue(new Error('session unavailable'));
    await trackBusinessAnalyticsEvent({ businessId: 'b', eventType: 'content_impression' });
    expect(h.insert).toHaveBeenCalledTimes(1); expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: null }));
  });
  it('returned session error inserts null even if stale user data exists', async () => {
    h.session.mockResolvedValue({ data: { session: { user: { id: 'stale' } } }, error: new Error('failed') });
    await trackBusinessAnalyticsEvent({ businessId: 'b', eventType: 'content_impression' });
    expect(h.insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: null }));
  });
});
const page = source('pages/BusinessProfilePage.tsx');
const visitEffect = page.slice(page.indexOf('  useEffect(() => {', page.indexOf('const recordedVisitRef')), page.indexOf('\n\n  // business_profile_viewed'));
const applyVisitEffect = new Function('useEffect', 'business', 'authLoading', 'user', 'visitSource', 'recordedVisitRef', 'trackBusinessProfileVisit', visitEffect);
const visits = vi.fn();
function Visit({ id, loading = false, userId = 'golfer', from = 'content' }: { id?: string; loading?: boolean; userId?: string | null; from?: string }) {
  const recordedVisitRef = useRef<string | null>(null);
  applyVisitEffect(useEffect, id ? { id } : null, loading, userId ? { id: userId } : null, from, recordedVisitRef, visits);
  return null;
}
describe('Brief 193 session-settled visit', () => {
  beforeEach(() => visits.mockClear());
  it('loading records nothing; settling records exactly one identified visit', () => {
    const v = render(<Visit id="b" loading />); expect(visits).not.toHaveBeenCalled();
    v.rerender(<Visit id="b" />); expect(visits.mock.calls).toEqual([['b', 'golfer', 'content']]);
  });
  it('same business rerenders including user/source changes do not duplicate', () => {
    const v = render(<Visit id="b" />); v.rerender(<Visit id="b" userId="other" from="directory" />);
    expect(visits).toHaveBeenCalledTimes(1);
  });
  it('another business records one more visit', () => {
    const v = render(<Visit id="b" />); v.rerender(<Visit id="c" />);
    expect(visits.mock.calls).toEqual([['b', 'golfer', 'content'], ['c', 'golfer', 'content']]);
  });
  it('missing business waits and settled signed-out visit passes explicit null', () => {
    const v = render(<Visit userId={null} />); expect(visits).not.toHaveBeenCalled();
    v.rerender(<Visit id="b" userId={null} />); expect(visits.mock.calls).toEqual([['b', null, 'content']]);
  });
  it('StrictMode replay does not duplicate the mounted visit', () => {
    render(<React.StrictMode><Visit id="b" /></React.StrictMode>); expect(visits).toHaveBeenCalledTimes(1);
  });
});
// Execute the exact callback bodies from their owners, not a rewritten navigation rule.
function callback(file: string, name: string) {
  const s = source(file), start = s.indexOf(`  const ${name} = () => `), end = s.indexOf('\n  };', start);
  if (start < 0 || end < 0) throw new Error(`Missing ${name} in ${file}`);
  return s.slice(start, end + 5) + `\nreturn ${name};`;
}
describe('Brief 193 source-tagged author navigation', () => {
  const loop = [...source('components/loop-tab/LoopCard.tsx').matchAll(/onClick=\{\(\) => \{\n\s+const author = postAuthor\(post\);([\s\S]*?)\n\s+\}\}/g)].map(m => `const author = postAuthor(post);${m[1]}`);
  for (const index of [0, 1]) {
    it.each(['business', 'personal'])('Loop author button '+index+' preserves %s target', kind => {
      expect(loop).toHaveLength(2); const navigate = vi.fn();
      new Function('navigate', 'post', 'postAuthor', 'postAuthorRoute', loop[index])(navigate, {}, () => ({ kind }), () => '/author');
      expect(navigate.mock.calls).toEqual(kind === 'business' ? [['/author', { state: { source: 'content' } }]] : [['/author']]);
    });
  }
  it.each(['business', 'personal'])('Watch lead preserves %s target', kind => {
    const navigate = vi.fn();
    const open = new Function('navigate', 'row', 'getProfilePathById', callback('features/explore-magazine/watch/WatchLead.tsx', 'openCreator'))(navigate, { actor_type: kind, actor_id: 'id', handle: 'handle' }, () => '/personal');
    open(); expect(navigate.mock.calls).toEqual(kind === 'business' ? [['/business/handle', { state: { source: 'content' } }]] : [['/personal']]);
  });
  it.each(['business', 'personal'])('Creator spotlight preserves %s target', kind => {
    const navigate = vi.fn();
    const open = new Function('navigate', 'row', 'spotlightPath', 'getProfilePathById', callback('features/explore-magazine/watch/CreatorSpotlight.tsx', 'openProfile'))(navigate, { actor_type: kind }, () => '/creator', () => '/personal');
    open(); expect(navigate.mock.calls).toEqual(kind === 'business' ? [['/creator', { state: { source: 'content' } }]] : [['/creator']]);
  });
  it('For you business card carries its own-content source', () => {
    const s = source('features/explore-magazine/watch/forYouBusiness.tsx');
    const line = s.split('\n').find(l => l.includes('const openProfile ='))!;
    const navigate = vi.fn(); new Function('navigate', 'business', `${line}\nopenProfile();`)(navigate, { business_id: 'b' });
    expect(navigate.mock.calls).toEqual([['/business/b', { state: { source: 'content' } }]]);
  });
  it('Nearby business carries course_page, never Your posts', () => {
    const s = source('components/courses/course-detail/NearbySection.tsx');
    const body = s.match(/onClick=\{\(\) => (navigate\([^\n]+)\}/)![1];
    const navigate = vi.fn(); new Function('navigate', 'route', body)(navigate, '/business/b');
    expect(navigate.mock.calls).toEqual([['/business/b', { state: { source: 'course_page' } }]]);
  });
});
describe('Brief 193 real English copy', () => {
  it('Saw includes all four impression sources', () => expect(en.business.insights.funnel.subSaw).toBe('your posts, your profile, search or the directory'));
  it('Somewhere else includes the other ways in', () => expect(en.business.insights.visits.fine).toBe('"Somewhere else" is any other way in, such as a message, a notification, a suggested follow or a saved link.'));
  it('county rank names both qualifying thresholds', () => expect(en.business.insights.reviewsCard.fine).toBe('From reviews on clbhouz. A county rank shows once a course has 5 reviews and at least 5 courses in its county do.'));
});
