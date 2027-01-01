// Brief 286 — open guest browsing: free to roam, no scroll limits; only account actions, own-account pages and
// profile tabs other than Overview ask a guest to join.
import React from 'react';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const mocks = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('@/features/guest/guestConfig', () => ({ GUEST_BROWSING_ENABLED: true, guestEnabledForHost: () => true }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: mocks.track } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } },
}));

import { isGuestAllowedPath, isGuestReturnPath, guestActionForPath } from '@/features/guest/guestRoutes';
import { handleGuestServerError, isGuestBackgroundWrite, registerGuestServerHandler } from '@/features/guest/guestServerResponse';
import { GuestProfileTabLock, guestProfileTabLocked, guestTabLockCopy } from '@/features/guest/GuestProfileTabLock';
import { isGuestReturnTarget, rememberGuestReturn, takeGuestReturn } from '@/features/guest/guestConversion';
import { GUEST_FEED_CARD_EVERY, getGuestCardRequest, guestFeedCardAt, openGuestCard, registerGuestSearchOverlay, resetGuestGateState } from '@/features/guest/guestGateStore';
import { GuestFeedJoinCard, resetGuestFeedCardViews } from '@/features/guest/GuestFeedJoinCard';
import { guestActionCopy } from '@/features/guest/guestCopy';
import { GuestGateHost } from '@/features/guest/GuestGateHost';

vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => true, isGuestUser: () => true }));

const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const LocationProbe = () => { const l = useLocation(); return <span data-testid="path">{l.pathname + l.search}</span>; };
const text = (parts: { text: string }[]) => parts.map((p) => p.text).join('');

beforeEach(() => { resetGuestGateState(); resetGuestFeedCardViews(); mocks.track.mockClear(); window.sessionStorage.clear(); });
afterEach(() => { cleanup(); });

describe('Brief 286 — every page is open except the ones that are an account', () => {
  it('T1 reading pages are open: profiles, business pages, rounds, news, reviews, redirect routes', () => {
    for (const p of ['/', '/clubhouse', '/amateur', '/explore', '/courses', '/courses/c1', '/courses/c1/holes', '/courses/c1/reviews', '/tourhub/player/p1',
      '/profile/tom', '/profile/tom/followers', '/profile/tom/following', '/business/acme', '/business/acme/followers', '/round/r1', '/post/p1/comment/c1',
      '/discover/news', '/discover/news/story', '/watch/courses', '/user/tom/courses', '/find-people', '/top100/gbi', '/manage/help', '/manage/legal']) {
      expect(isGuestAllowedPath(p), p).toBe(true);
    }
  });
  it('T2 account pages stay closed', () => {
    for (const p of ['/profile', '/profile/', '/profile/handicap', '/profile/quest', '/edit-profile', '/edit-profile-v2', '/settings', '/manage/handicap', '/manage/notifications',
      '/messages', '/messages/c1', '/notificationmessages', '/followers', '/following', '/friends', '/handicap', '/handicap/u1', '/achievements', '/post-v2', '/rate-course-v2/c1',
      '/courses/c1/rate', '/business/create', '/business/acme/edit', '/business/acme/insights', '/businesses/manage', '/welcome', '/onboarding/account-type', '/admin', '/admin-v2/users', '/support/thread/t1']) {
      expect(isGuestAllowedPath(p), p).toBe(false);
    }
  });
  it('T3 a blocked page returns the guest to any open page, never sign-in, legal or gate pages', () => {
    expect(isGuestReturnPath('/profile/tom')).toBe(true);
    expect(isGuestReturnPath('/business/acme')).toBe(true);
    for (const p of ['/auth', '/legal/privacy', '/privacy', '/join', '/get', '/i/abc', '/settings']) expect(isGuestReturnPath(p), p).toBe(false);
    expect(guestActionForPath('/post-v2')).toBe('post');
    expect(guestActionForPath('/profile')).toBe('own_profile');
    expect(guestActionForPath('/handicap/u1')).toBe('connect_handicap');
  });
});

describe('Brief 286 — background writes never open the join card', () => {
  const base = 'https://x.supabase.co/rest/v1';
  it('T4 the app\'s own background writes are recognised; user actions are not', () => {
    for (const u of [`${base}/rpc/mark_honours_seen`, `${base}/rpc/mark_course_status_seen`, `${base}/rpc/mark_top100_nation_seen`, `${base}/rpc/record_post_impressions`,
      `${base}/rpc/update_presence`, `${base}/post_views`, `${base}/video_progress?on_conflict=user_id,post_id`, `${base}/analytics_events`, `${base}/sr_course_map`]) {
      expect(isGuestBackgroundWrite(u), u).toBe(true);
    }
    for (const u of [`${base}/rpc/toggle_post_like`, `${base}/rpc/add_comment_v2`, `${base}/rpc/set_course_played`, `${base}/follows`, `${base}/user_friends`, null, 'not a url']) {
      expect(isGuestBackgroundWrite(u as string), String(u)).toBe(false);
    }
  });
  it('T5 a server refusal of a background write stays quiet; a user action still opens the card', () => {
    const handler = vi.fn(() => true);
    registerGuestServerHandler(handler, () => false);
    const refusal = { code: '42501', message: 'guests_cannot_write' };
    expect(handleGuestServerError(refusal, `${base}/rpc/mark_titles_seen`)).toBe(false);
    expect(handler).not.toHaveBeenCalled();
    expect(handleGuestServerError(refusal, `${base}/rpc/toggle_post_like`)).toBe(true);
    expect(handleGuestServerError(refusal)).toBe(true);
    expect(handler).toHaveBeenCalledTimes(2);
  });
});

describe('Brief 286 — profiles: the top and Overview are open, the other tabs hold the join card', () => {
  it('T6 which tabs lock', () => {
    expect(guestProfileTabLocked(true, false, 'overview')).toBe(false);
    for (const tab of ['activity', 'videos', 'courses', 'rounds', 'handicap']) expect(guestProfileTabLocked(true, false, tab), tab).toBe(true);
    expect(guestProfileTabLocked(false, false, 'rounds')).toBe(false); // a member
    expect(guestProfileTabLocked(true, true, 'rounds')).toBe(false); // never your own
  });
  it('T7 each locked tab names what it holds, with the golfer\'s pronoun', () => {
    expect(guestTabLockCopy('rounds', 'Tom', 'male')).toEqual({ title: 'Tom’s rounds are for members', copy: 'Every round, hole by hole, and how each one moved his index. Joining is free.' });
    expect(guestTabLockCopy('handicap', 'Amy', 'female').copy).toBe('Her index over time and every round that moved it. Joining is free.');
    expect(guestTabLockCopy('activity', 'Sam', null).title).toBe('Sam’s posts are for members');
    expect(guestTabLockCopy('courses', 'Sam', null).copy).toContain('their ratings');
  });
  it('T8 Join free opens the join card for this golfer; Log in goes to sign-in and comes back here', () => {
    render(<MemoryRouter initialEntries={['/profile/tom?tab=rounds']}><GuestProfileTabLock tab="rounds" firstName="Tom" gender="male" /><LocationProbe /></MemoryRouter>);
    expect(screen.getByText('Tom’s rounds are for members')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Join free' }));
    expect(getGuestCardRequest()).toEqual({ kind: 'action', surface: null, action: 'view_profile', firstName: 'Tom' });
    fireEvent.click(screen.getByRole('button', { name: 'Already a member? Log in' }));
    expect(screen.getByTestId('path').textContent).toBe('/auth?redirect=%2Fprofile%2Ftom%3Ftab%3Drounds');
    expect(takeGuestReturn()).toBe('/profile/tom?tab=rounds');
  });
  it('T9 the profile page wires the lock, and gates Add friend and Block', () => {
    const page = read('pages/ProfilePageV2.tsx');
    expect(page).toContain('const isGuest = useIsGuest();');
    expect(page).toContain('{guestProfileTabLocked(isGuest, isSelf, activeSection) && profile');
    expect(page).toContain("if (gateGuestActionNow('friend', { firstName:");
    expect(page).toContain("onClick={() => { if (!gateGuestActionNow('other')) setShowBlockDialog(true); }}");
  });
});

describe('Brief 286 — joining brings the guest back to the page they were on', () => {
  it('T10 the remembered page is used once and never points at sign-in or outside the app', () => {
    rememberGuestReturn('/courses/c1?tab=reviews');
    expect(takeGuestReturn()).toBe('/courses/c1?tab=reviews');
    expect(takeGuestReturn()).toBeNull();
    for (const p of ['/auth', '/auth?x=1', '/welcome', '//evil.example', 'https://evil.example', '', null]) expect(isGuestReturnTarget(p as string), String(p)).toBe(false);
    rememberGuestReturn('/auth');
    expect(takeGuestReturn()).toBeNull();
  });
  it('T11 the join card carries the page to sign-in and remembers it for onboarding', () => {
    render(<MemoryRouter initialEntries={['/business/acme']}><GuestGateHost /><LocationProbe /></MemoryRouter>);
    act(() => openGuestCard({ kind: 'action', surface: null, action: 'follow', firstName: 'Acme', targetKind: 'business' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue with email' }));
    expect(screen.getByTestId('path').textContent).toBe('/auth?guest=1&start=email&redirect=%2Fbusiness%2Facme');
    expect(takeGuestReturn()).toBe('/business/acme');
  });
  it('T12 onboarding lands a joined guest back on their page unless they chose Courses or the Top 100', () => {
    const welcome = read('pages/Welcome.tsx');
    expect(welcome).toContain('const guestReturn = takeGuestReturn();');
    expect(welcome).toContain("destination === 'top100' ? '/courses?tab=top100' : guestReturn ?? '/'");
  });
});

describe('Brief 286 — no scroll limits, and reads guests used to skip', () => {
  it('T13 no page or sheet calls a scroll lock any more', () => {
    for (const f of ['pages/Clubhouse.tsx', 'pages/AmateurPage.tsx', 'pages/Courses.tsx', 'pages/CourseDetailPage.tsx', 'features/tourhub/pages/TourHubMainPage.tsx',
      'components/courses/course-detail/about/AllHolesSheet.tsx', 'components/courses/course-detail/you/YourHolesSheet.tsx', 'components/courses/course-detail/you/YourRoundsSheet.tsx']) {
      const src = read(f);
      expect(src, f).not.toMatch(/useGuestClubhouseGate|useGuestScrollGate|useGuestSheetScrollGate/);
    }
    const store = read('features/guest/guestGateStore.ts');
    expect(store).not.toContain('lockedSurfaces');
    expect(store).not.toContain("kind: 'scroll'");
    expect(existsSync(resolve(__dirname, '../features/guest/useGuestSurfaceGate.ts'))).toBe(true);
    expect(read('features/guest/useGuestSurfaceGate.ts')).toContain('export function useGuestSheetPresence(open: boolean): void');
  });
  it('T14 guests read round context and video details on posts', () => {
    expect(read('hooks/feed/usePostGolfContext.ts')).toContain('enabled: !!user && ids.length > 0,');
    expect(read('hooks/feed/usePostVideoDetails.ts')).toContain('const allowed = !!user?.id;');
  });
});

describe('Brief 286 — comments: reading is free, writing asks to join', () => {
  it('T15 (Brief 287) a guest\'s comment tap opens the join card, never the sheet; the sheet keeps its write gates', () => {
    expect(read('components/feed/FeedCard.tsx')).toContain("if (!gateGuestActionNow('comment', guestCtx)) onCommentProp(p, a, s);");
    expect(read('components/feed/FeedActionRail.tsx')).toContain("if (!gateGuestAction('comment', { firstName: creatorFirstName })) onComment();");
    expect(read('features/clubhouse-tour/TourSlot.tsx')).toContain("guest('comment', () => { if (post) onComment(post, source); })");
    const sheet = read('features/comments-v2/CommentsSheetV2.tsx');
    expect(sheet).toContain("onPointerDownCapture={guestComposerGate}");
    expect(sheet).toContain('focusToken={isGuestViewer ? 0 : composerFocusToken}');
    expect(sheet).toContain("if (gateGuestActionNow('like')) return; toggleLike.mutate(id);");
    expect((sheet.match(/if \(gateGuestActionNow\('comment'\)\) return;/g) ?? []).length).toBe(2);
  });
});

describe('Brief 286 — saving, played and naming a coach ask a guest to join', () => {
  it('T16 each write path is gated before anything is sent', () => {
    expect(read('features/top100-collection/useTop100Card.ts')).toContain("if (gateGuestActionNow('save')) return null;");
    const played = read('hooks/played/useSetCoursePlayed.ts');
    expect(played).toContain("if (gateGuestActionNow('save')) return false;");
    expect(played).toContain("assertNotGuestWrite('save');");
    expect(read('hooks/shortlist/wantToPlayMutation.ts')).toContain("assertNotGuestWrite('save');");
    const coach = read('features/coach/CoachingSection.tsx');
    expect((coach.match(/if \(!gateGuestActionNow\('other'\)\) setNaming\(true\);/g) ?? []).length).toBe(4);
    expect(coach).not.toMatch(/=> setNaming\(true\)/);
  });
  it('T17 the new join card wording', () => {
    expect(text(guestActionCopy('friend', { firstName: 'Tom' }).headline)).toBe('Add Tom as a friend and see each other’s rounds.');
    expect(text(guestActionCopy('save').headline)).toBe('Save the courses you want to play and tick off the ones you have.');
    expect(text(guestActionCopy('view_profile', { firstName: 'Tom' }).headline)).toBe('See Tom’s posts, courses, rounds and handicap.');
  });
});

describe('Brief 286 — the Clubhouse feed reminder card (signed-off mock option A)', () => {
  it('T18 it sits above posts 15, 30, 45 …, for guests only, and only when that post exists', () => {
    expect(GUEST_FEED_CARD_EVERY).toBe(15);
    for (const i of [15, 30, 45, 60]) expect(guestFeedCardAt(i, i + 1, true), String(i)).toBe(true);
    for (const i of [0, 3, 8, 14, 16, 29, 31]) expect(guestFeedCardAt(i, 100, true), String(i)).toBe(false);
    expect(guestFeedCardAt(15, 100, false)).toBe(false); // a member
    expect(guestFeedCardAt(15, 15, true)).toBe(false); // no post 15 loaded yet
  });
  it('T19 it is the join card in the feed: Clubhouse words, email pill, log in, close; no shade', () => {
    render(<MemoryRouter initialEntries={['/']}><GuestFeedJoinCard postIndex={15} /><LocationProbe /></MemoryRouter>);
    const card = document.querySelector('[data-guest-feed-card="15"] .guest-feed-card') as HTMLElement;
    expect(card).toBeTruthy();
    expect(card.textContent).toContain('Join the community');
    expect(card.querySelector('h2')?.textContent).toBe('The global platform for golf.');
    expect(card.querySelector('.guest-gate-amber')?.textContent).toBe('.');
    expect(card.textContent).toContain('Used by the golfers who play it and the businesses behind it.');
    expect(screen.getByRole('button', { name: 'Continue with email' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Already a member\? Log in/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
    expect(document.querySelector('[data-guest-gate-shade]')).toBeNull();
    expect(getGuestCardRequest()).toBeNull(); // it never opens the floating card
  });
  it('T20 each choice goes straight to sign-up and back to the Clubhouse, counted as the feed card', () => {
    render(<MemoryRouter initialEntries={['/']}><GuestFeedJoinCard postIndex={30} /><LocationProbe /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Continue with email' }));
    expect(screen.getByTestId('path').textContent).toBe('/auth?guest=1&start=email&redirect=%2F');
    expect(takeGuestReturn()).toBe('/');
    expect(mocks.track).toHaveBeenCalledWith('guest_gate_choice', { surface: 'clubhouse', choice: 'email', trigger: 'feed_card' });
  });
  it('T21 Log in goes to sign-in with the way back', () => {
    render(<MemoryRouter initialEntries={['/clubhouse']}><GuestFeedJoinCard postIndex={15} /><LocationProbe /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /Already a member\? Log in/ }));
    expect(screen.getByTestId('path').textContent).toBe('/auth?redirect=%2Fclubhouse');
  });
  it('T22 closing folds that card away and it stays gone; the next one is untouched', () => {
    vi.useFakeTimers();
    try {
      const view = render(<MemoryRouter><GuestFeedJoinCard postIndex={15} /><GuestFeedJoinCard postIndex={30} /></MemoryRouter>);
      fireEvent.click(screen.getAllByRole('button', { name: 'Close' })[0]);
      expect(document.querySelector('[data-guest-feed-card="15"]')?.className).toContain('guest-feed-slot--folding');
      act(() => { vi.advanceTimersByTime(200); });
      expect(document.querySelector('[data-guest-feed-card="15"]')).toBeNull();
      expect(document.querySelector('[data-guest-feed-card="30"]')).toBeTruthy();
      expect(mocks.track).toHaveBeenCalledWith('guest_gate_choice', { surface: 'clubhouse', choice: 'close', trigger: 'feed_card' });
      view.unmount();
      render(<MemoryRouter><GuestFeedJoinCard postIndex={15} /></MemoryRouter>); // scrolled away and back
      expect(document.querySelector('[data-guest-feed-card="15"]')).toBeNull();
    } finally { vi.useRealTimers(); }
  });
  it('T23 it counts as shown once, when half of it comes into view', () => {
    const observers: { cb: IntersectionObserverCallback }[] = [];
    const Orig = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = class { constructor(cb: IntersectionObserverCallback) { observers.push({ cb }); } observe() {} disconnect() {} unobserve() {} takeRecords() { return []; } } as unknown as typeof IntersectionObserver;
    try {
      render(<MemoryRouter><GuestFeedJoinCard postIndex={45} /></MemoryRouter>);
      expect(mocks.track).not.toHaveBeenCalledWith('guest_gate_shown', expect.anything());
      act(() => { observers[0].cb([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver); });
      act(() => { observers[0].cb([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver); });
      expect(mocks.track.mock.calls.filter((c) => c[0] === 'guest_gate_shown')).toEqual([['guest_gate_shown', { surface: 'clubhouse', trigger: 'feed_card' }]]);
    } finally { globalThis.IntersectionObserver = Orig; }
  });
  it('T24 the Clubhouse puts it first, above any rail that shares the index', () => {
    const page = read('pages/Clubhouse.tsx');
    expect(page).toContain('if (!guestFeedCardAt(postIndex, postsLenRef.current, isGuestRef.current)) return slotFor();');
    expect(page).toContain('return <><GuestFeedJoinCard postIndex={postIndex} />{slotFor()}</>;');
    expect(page).not.toContain('GUEST BROWSING §4');
  });
});

describe('Brief 286 — guests share and search', () => {
  it('T25 sharing opens the share sheet for guests: no share gate on any card', () => {
    expect(read('components/feed/FeedCard.tsx')).not.toContain("gateGuestActionNow('share'");
    expect(read('components/feed/FeedActionRail.tsx')).toContain('const gatedOnShare = () => { onShare(); };');
    const slot = read('features/clubhouse-tour/TourSlot.tsx');
    expect(slot).toContain('onShare={() => handleShare(post)}');
    expect(slot).not.toContain("guest('share'");
  });
  it('T26 the guest island leads with the members\' search glyph, except where the page owns search', () => {
    const island = read('features/chrome-v2/ChromeIsland.tsx');
    expect(island).toContain('onSearch={spec.hideSearch ? undefined : () => setSearchOpen(true)}');
    expect(island).toContain('data-guest-search=""');
  });
  it('T27 a join card opened from inside search sits above the search overlay, and drops back when search closes', () => {
    render(<MemoryRouter><GuestGateHost /></MemoryRouter>);
    const release = registerGuestSearchOverlay();
    act(() => openGuestCard({ kind: 'action', surface: null, action: 'follow', firstName: 'Olly' }));
    const card = () => document.querySelector('[data-guest-gate-card]') as HTMLElement;
    const shade = () => document.querySelector('[data-guest-gate-shade]') as HTMLElement;
    expect(card().style.zIndex).toBe('10103');
    expect(shade().style.zIndex).toBe('10102');
    act(() => release());
    expect(Number(card().style.zIndex)).toBeLessThan(10100);
    expect(read('features/search-v2/SearchOverlayV2.tsx')).toContain('useGuestSearchPresence(isOpen);');
  });
  it('T28 Follow in search names the golfer; a guest hiding a suggestion writes nothing', () => {
    expect(read('features/search-v2/components/SearchEmptyState.tsx')).toContain("if (gateGuestActionNow('follow', { firstName: name.trim().split(/\\s+/)[0] || undefined })) return;");
    expect(text(guestActionCopy('follow', { firstName: 'Olly' }).headline)).toBe('Follow Olly and see every round they post.');
    const rail = read('features/find-people/WhoToFollowRail.tsx');
    expect(rail.indexOf('if (getGuestUser()) return;')).toBeGreaterThan(-1);
    expect(rail.indexOf('if (getGuestUser()) return;')).toBeLessThan(rail.indexOf(".from('suggestion_dismissals').insert("));
  });
});
