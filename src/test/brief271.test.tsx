/** Brief 271 — "+3" on a cover when stamps are waiting, the target-hit and new-stamp
 *  Activity rows and their routes, and the tighter rare rule. No live reads. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Top100Courses, Top100CoursesLive, top100CourseTiles } from '@/features/top100-collection/Top100Courses';
import { isRare, RARE_MIN_COLLECTORS } from '@/features/top100-collection/extrasRules';
import { resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';
import { CATEGORIES } from '@/lib/notifications/notificationCategories';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

const calls = vi.hoisted(() => [] as unknown[][]);
const answers = vi.hoisted(() => ({ map: {} as Record<string, unknown> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rest: {}, rpc(this: { rest?: unknown }, ...a: unknown[]) {
  if (!this?.rest) throw new TypeError('detached'); calls.push(a); return Promise.resolve({ data: answers.map[a[0] as string] ?? null, error: null });
} } }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(() => Promise.resolve()) } }));
afterEach(() => { cleanup(); calls.length = 0; answers.map = {}; });

const q = (s: string) => document.querySelector<HTMLElement>(s);
const qa = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const tiles = top100CourseTiles([], [['gb-i', 'GB&I', 28], ['global', 'Worldwide', 8], ['europe', 'Europe', 3], ['usa', 'USA', 0]].map(([s, l, v]) => ({ scope_key: s as string, label: l as string, value: v as number, tier: null, bronze: 25 })), true);
const row = (over: Partial<ActivityFeedRowV2>): ActivityFeedRowV2 => ({ notif_id: 'n1', notif_type: 'like', created_at: '2026-12-28T10:00:00Z', is_read: false, message: null, title: null, entity_id: null, entity_type: null, data: null, actor_user_id: 'f1', actor_username: null, actor_display_name: 'Thomas Holmes', actor_avatar_url: null, actor_kind: 'personal', actor_route_id: 'f1', liker_avatar_urls: null, target_course_name: null, ...over } as ActivityFeedRowV2);

describe('Brief 271 covers', () => {
  it('T1 "+N" sits on your own covers with stamps waiting, never on someone else\'s', () => {
    render(<Top100Courses tiles={tiles} own waiting={{ 'gb-i': 3, europe: 1 }} onOpen={vi.fn()} />);
    expect(qa('[data-top100-waiting]').map((p) => [p.closest('[data-top100-course-tile]')!.getAttribute('data-top100-course-tile'), p.textContent])).toEqual([['gb-i', '+3'], ['europe', '+1']]);
    cleanup();
    render(<Top100Courses tiles={tiles} own={false} waiting={{ 'gb-i': 3 }} onOpen={vi.fn()} />);
    expect(q('[data-top100-waiting]')).toBeNull();
  });
  it('T2 the live row reads the counts once, only with covers to show', async () => {
    answers.map = { get_top100_collections_opened: true, get_top100_new_counts: { 'gb-i': 2 } };
    const wrap = (ui: React.ReactElement) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>;
    render(wrap(<Top100CoursesLive userId="owner" tiles={tiles} own onOpen={vi.fn()} />));
    await waitFor(() => expect(q('[data-top100-waiting="2"]')).not.toBeNull());
    expect(calls.filter((c) => c[0] === 'get_top100_new_counts')).toEqual([['get_top100_new_counts']]);
    cleanup(); calls.length = 0;
    render(wrap(<Top100CoursesLive userId="owner" tiles={[]} own onOpen={vi.fn()} />));
    await new Promise((r) => setTimeout(r, 0));
    expect(calls).toEqual([]);
  });
  it('T3 the count goes once a list\'s intro or spotlights are marked seen', () => {
    const page = readFileSync('src/features/top100-collection/Top100CollectionPage.tsx', 'utf8');
    expect(page.match(/invalidateQueries\(\{ queryKey: top100NewCountsKey\(userId\) \}\)/g)).toHaveLength(2);
  });
  it('T4 the pill keeps house rules', () => {
    const css = readFileSync('src/features/top100-collection/top100Courses.css', 'utf8');
    /* a badge on the cover's corner, ringed in the page canvas, clear of the crest at every width */
    expect(css).toContain('.t100c-waiting { position:absolute; top:-6px; right:-6px;');
    expect(css).toContain('background:#E9DFC6; color:#1D2533; box-shadow:0 0 0 2px #0A0A0C; font-size:9.5px; font-weight:700;');
    expect(css).toMatch(/\.t100c-cover-in \{[^}]*overflow:visible;/);
  });
});

describe('Brief 271 notifications', () => {
  it('T5 a friend on your target: their face and the sentence; your new stamp: a neutral stamp tile, titled', () => {
    expect(resolveKind(row({ notif_type: 'top100_target' }))).toMatchObject({ left: 'actor', right: 'none' });
    const stamp = resolveKind(row({ notif_type: 'top100_stamp', actor_user_id: null }));
    expect(stamp).toMatchObject({ left: 'tile', right: 'none', isSystem: true, titled: true });
    expect(stamp.tile!.icon.displayName ?? (stamp.tile!.icon as { name?: string }).name).toMatch(/Stamp/);
  });
  it('T6 both open that list\'s collection, in Activity and in the push, alike', () => {
    for (const notif_type of ['top100_target', 'top100_stamp']) {
      const r = row({ notif_type, entity_type: 'course', entity_id: 'c1', data: { course_id: 'c1', list_slug: 'europe' } });
      expect(getActivityLink(r)).toBe('/profile?tab=overview&honour=top100:europe');
      expect(routeForNotif({ notif_type, entity_type: 'course', entity_id: 'c1', actor_user_id: 'f1', data: { list_slug: 'europe' } })).toBe('/profile?tab=overview&honour=top100:europe');
      expect(getActivityLink(row({ notif_type, data: {} }))).toBe('/profile?tab=overview&honour=top100:gb-i');
    }
  });
  it('T7 both can be muted with crowns, records and honours', () => {
    const group = CATEGORIES.find((c) => c.key === 'gamification')!;
    expect(group.types).toEqual(expect.arrayContaining(['top100_target', 'top100_stamp']));
  });
});

describe('Brief 271 rare', () => {
  it('T8 rare is under 5%, and only once 20 members collect the list', () => {
    expect(RARE_MIN_COLLECTORS).toBe(20);
    expect([isRare(3.1, 64), isRare(4.99, 20), isRare(5, 64), isRare(4, 19), isRare(0, 64)]).toEqual([true, true, false, false, false]);
  });
});
