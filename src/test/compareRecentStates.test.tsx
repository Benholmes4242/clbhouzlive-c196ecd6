// Compare sheet "played most recently": loading, a failed read and a genuinely
// empty list are three separate states, and no heading sits over nothing.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook } from '@testing-library/react';

const h = vi.hoisted(() => ({
  board: { data: undefined as unknown, isPending: true, isError: false, refetch: vi.fn() },
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/lib/whs/hooks', () => ({
  useFriendLeaderboard: () => h.board,
  useSharedRounds: () => ({ data: null }),
  useSharedRoundCounts: () => ({ data: {} }),
  useWhsConnection: () => ({ data: { id: 'conn' } }),
}));
vi.mock('@/components/profile/handicap/whs/sections/compare/useCompareIdentities', () => ({
  useCompareIdentities: () => ({ data: {}, isFetched: true }),
}));
vi.mock('@/components/profile/handicap/whs/sections/compare/useCompareStats', () => ({
  useCompareStats: () => ({ data: null }),
}));
vi.mock('@/features/search-v2/hooks/useEntityPickerSearch', () => ({
  useEntityPickerSearch: () => ({ people: [] }),
}));

import { CompareSheet } from '@/components/profile/handicap/whs/sections/compare/CompareSheet';
import { useCompareRecent } from '@/components/profile/handicap/whs/sections/compare/useCompareRecent';
import { compareRecentStatus } from '@/components/profile/handicap/whs/sections/compare/compareRecentStatus';

const self = { is_self: true, friend_user_id: 'me', is_clbhouz_user: true, last_round_played_at: null };
const friend = (id: string) => ({
  is_self: false, friend_user_id: id, is_clbhouz_user: true, friend_handicap_index: 9.1,
  last_round_played_at: '2026-12-01', last_round_course_name: 'A', friend_profile_photo_url: null,
});
const set = (b: Partial<typeof h.board>) => { h.board = { data: undefined, isPending: false, isError: false, refetch: vi.fn(), ...b }; };
const status = () => compareRecentStatus(renderHook(() => useCompareRecent('me', 6)).result.current);
const sheet = () => render(<CompareSheet open onClose={() => {}} viewerUserId="me" from="profile" />);
const state = () => document.querySelector('[data-compare-recent]')?.getAttribute('data-compare-recent') ?? null;
const label = () => document.querySelector('[data-compare-list-label]');

afterEach(cleanup);

describe('compare recent list states', () => {
  it('a read in flight is loading, not empty', () => {
    set({ isPending: true });
    expect(status()).toBe('loading');
  });
  it('a failed read with nothing read is failed, not empty', () => {
    set({ isError: true });
    expect(status()).toBe('failed');
  });
  it('a settled read with only the member in it is empty', () => {
    set({ data: [self] });
    expect(status()).toBe('empty');
  });
  it('one friend is ready, and rows already read survive a failed refresh', () => {
    set({ data: [self, friend('a')] });
    expect(status()).toBe('ready');
    set({ data: [self, friend('a')], isError: true });
    expect(status()).toBe('ready');
  });
  it('a plain array with no status counts as settled', () => {
    expect(compareRecentStatus([])).toBe('empty');
  });
});

describe('compare sheet entry screen', () => {
  it('empty: no heading over nothing, one empty state', () => {
    set({ data: [self] });
    sheet();
    expect(state()).toBe('empty');
    expect(label()).toBeNull();
  });
  it('loading: neither the heading nor the empty state', () => {
    set({ isPending: true });
    sheet();
    expect(state()).toBe('loading');
    expect(label()).toBeNull();
  });
  it('failed: its own state with a retry that reads again', () => {
    const refetch = vi.fn();
    set({ isError: true, refetch });
    sheet();
    expect(state()).toBe('failed');
    expect(label()).toBeNull();
    fireEvent.click(document.querySelector('[data-compare-recent="failed"] button') as HTMLElement);
    expect(refetch).toHaveBeenCalledTimes(1);
  });
  it('one friend: the heading and no state block', () => {
    set({ data: [self, friend('a')] });
    sheet();
    expect(state()).toBeNull();
    expect(label()).not.toBeNull();
  });
});
