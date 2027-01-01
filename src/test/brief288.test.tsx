// Brief 288 — the guest audit: the last writes a guest could reach without the join card (tee-off
// alert, Add friend on a private profile, Report / Not interested / Block, adding a course photo, and
// follow and message taps that asked only after a delay), and the reads guests were missing (the Pros
// and Creators to follow rails) plus the Handicap tab lock on someone else's profile.
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({ rpc: vi.fn(), track: vi.fn(), block: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/features/guest/guestConfig', () => ({ GUEST_BROWSING_ENABLED: true, guestEnabledForHost: () => true }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: h.track } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: h.rpc, from: () => ({ insert: () => Promise.resolve({ error: null }) }), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) } },
}));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'guest', is_anonymous: true } }) }));
vi.mock('@/features/guest/useIsGuest', () => ({ useIsGuest: () => true, isGuestUser: () => true }));
vi.mock('@/features/guest/guestGateStore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/guest/guestGateStore')>();
  return { ...actual, getGuestUser: () => ({ id: 'guest', is_anonymous: true }) };
});
vi.mock('@/hooks/useBlockActions', () => ({ useBlockActions: () => ({ blockUser: h.block, loading: false }) }));
vi.mock('@/stores/usePostStudioStore', () => ({ usePostStudioStore: () => () => {} }));
vi.mock('@/hooks/usePostDeletion', () => ({ usePostDeletion: () => ({ deletePost: vi.fn(), isDeleting: false }) }));

import { guestActionCopy } from '@/features/guest/guestCopy';
import { getGuestCardRequest, resetGuestGateState } from '@/features/guest/guestGateStore';
import { MoreOptionsDrawer } from '@/components/clubhouse/MoreOptionsDrawer';
import { usePeopleToFollowByKind } from '@/features/find-people/usePeopleToFollowByKind';
import type { FeedPost } from '@/components/media-system/types/media';

const read = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const text = (parts: { text: string }[]) => parts.map((p) => p.text).join('');
function Wrapper({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return <QueryClientProvider client={client}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
}
beforeEach(() => { resetGuestGateState(); h.rpc.mockReset().mockResolvedValue({ data: [], error: null }); h.track.mockReset(); h.block.mockReset(); });
afterEach(cleanup);

describe('Brief 288 — new card words', () => {
  it('W1 the tee-off alert and adding a course photo have their own lines', () => {
    expect(guestActionCopy('alert').kicker).toBe('Sign up to join in');
    expect(text(guestActionCopy('alert').headline)).toBe('Get told the moment they tee off.');
    expect(text(guestActionCopy('photo', { firstName: 'Formby Golf Club' }).headline)).toBe('Add your photos and videos of Formby Golf Club and fill in its hole-by-hole walk.');
    expect(text(guestActionCopy('photo').headline)).toBe('Add your photos and videos and fill in each course’s hole-by-hole walk.');
    expect(text(guestActionCopy('message', { firstName: 'Formby Golf Club' }).headline)).toBe('Message Formby Golf Club directly.');
  });
});

describe('Brief 288 — writes a guest could reach now ask first', () => {
  it('A1 the Tour tee-off alert opens the card before any write or error toast', () => {
    const src = read('features/tourhub/components/overview-v3/HybridHeroBands/TeeAlertButton.tsx');
    expect(src.indexOf("if (gateGuestActionNow('alert')) return;")).toBeGreaterThan(-1);
    expect(src.indexOf("if (gateGuestActionNow('alert')) return;")).toBeLessThan(src.indexOf('void alert.toggle()'));
  });
  it('A2 Add friend on a private profile opens the card naming them', () => {
    expect(read('pages/ProfilePageV2.tsx')).toContain("onSendRequest={async () => { if (gateGuestActionNow('friend', { firstName: handicapOwnerFirstName(profile.display_name, profile.username) ?? displayName })) return; await sendRequest(); }}");
  });
  it('A3 Report, Not interested and Block ask a guest first and close the menu; Copy link stays free', () => {
    const onOpenChange = vi.fn(); const onReport = vi.fn(); const onNotInterested = vi.fn(); const onCopyLink = vi.fn();
    const post = { id: 'p1', userId: 'max', actorId: 'max', actorType: 'personal', displayName: 'Max Ranson', username: 'max', postType: 'post' } as unknown as FeedPost;
    const props = { open: true, onOpenChange, post, currentUserId: 'guest', onReport, onNotInterested, onCopyLink };
    const view = render(<MoreOptionsDrawer {...props} />, { wrapper: Wrapper });
    fireEvent.click(screen.getByText('Report this post'));
    expect(onReport).not.toHaveBeenCalled();
    expect(getGuestCardRequest()).toMatchObject({ kind: 'action', action: 'report', firstName: 'Max' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    resetGuestGateState();
    fireEvent.click(screen.getByText('Not interested'));
    expect(onNotInterested).not.toHaveBeenCalled();
    expect(getGuestCardRequest()).toMatchObject({ action: 'other' });
    resetGuestGateState();
    fireEvent.click(screen.getByText('Block @max'));
    expect(getGuestCardRequest()).toMatchObject({ action: 'other' });
    expect(screen.queryByText('Block @max?')).toBeNull();
    fireEvent.click(screen.getByText('Copy link'));
    expect(onCopyLink).toHaveBeenCalledTimes(1);
    view.unmount();
  });
  it('A4 adding a photo or video to a course opens the card, never the picker', () => {
    const addShot = read('components/course-media-tab/CourseMediaAddShot.tsx');
    expect(addShot).toContain("return { open: () => { if (gateGuestActionNow('photo')) return; setError(null); input.current?.click(); }, node };");
    const tab = read('components/course-media-tab/CourseMediaTabNew.tsx');
    expect(tab).toContain("const addFirst = (hole: number) => { if (gateGuestActionNow('photo', { firstName: courseName ?? undefined })) return;");
  });
  it('A5 follow and message taps that only asked inside the write now ask at the tap, naming them', () => {
    const biz = read('pages/BusinessProfilePage.tsx');
    expect(biz.indexOf("gateGuestActionNow('follow', { firstName: business?.name ?? undefined, targetKind: 'business' })")).toBeLessThan(biz.indexOf('toggleFollow.mutate({'));
    expect((biz.match(/if \(gateGuestActionNow\('message', \{ firstName: business\.name \}\)\) return;/g) ?? []).length).toBe(3);
    const shelf = read('features/explore-magazine/PeopleShelf.tsx');
    expect(shelf.indexOf("gateGuestActionNow('follow'")).toBeLessThan(shelf.indexOf('toggle.mutate({'));
    const featured = read('features/explore-magazine/ConnectedFeaturedRoundCard.tsx');
    expect(featured.indexOf("gateGuestActionNow('follow'")).toBeLessThan(featured.indexOf('toggle.mutate({'));
  });
});

describe('Brief 288 — things guests should see', () => {
  it('R1 the Pros and Creators to follow rails read for a guest', async () => {
    const { result } = renderHook(() => usePeopleToFollowByKind('pro'), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isFetched).toBe(true));
    expect(h.rpc).toHaveBeenCalledWith('get_people_to_follow_by_kind', { p_kind: 'pro', p_limit: 12 });
  });
  it('R3 on someone else\'s profile a guest\'s Handicap tab keeps its lock card instead of bouncing back', () => {
    expect(read('pages/ProfilePageV2.tsx')).toContain("if (activeSection !== 'handicap' || authLoading || !profile?.id || isSelf || isGuest || profile.id !== profileUserId) return;");
  });
});

describe('Brief 288 — the test lint fix', () => {
  it('L1 the test wrappers are components, so the hooks rule holds', () => {
    for (const f of ['test/brief287.test.tsx', 'test/followTilesB.test.tsx']) {
      const src = read(f);
      expect(src, f).toContain('function Wrapper(');
      expect(src, f).not.toMatch(/function wrapper\(/);
    }
  });
});

void act;

describe('Brief 288 — following a tour player', () => {
  it('T1 the card names the player and speaks of their rounds, not posts', () => {
    expect(text(guestActionCopy('follow', { firstName: 'Rory McIlroy', targetKind: 'player' }).headline)).toBe('Follow Rory McIlroy and keep up with every round they play.');
    expect(text(guestActionCopy('follow', { targetKind: 'player' }).headline)).toBe('Follow the players you want to keep up with.');
    expect(read('features/tourhub/leaderboard/useTourPlayerFollows.ts')).toContain("if (gate('follow', { firstName: playerName?.trim() || undefined, targetKind: 'player' }) || !userId || mutation.isPending) return;");
    expect(read('features/tourhub/player-v2/PlayerPage.tsx')).toContain('onFollow={()=>follows.toggle(player.id,player.full_name)}');
  });
});
