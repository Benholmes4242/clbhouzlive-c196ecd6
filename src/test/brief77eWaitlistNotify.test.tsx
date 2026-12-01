/** Brief 77E: waitlist notify list mirror, already-notified skip, and the inbox case. */
import React from 'react';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// Pinned to local midday: fixtures are stamped one hour ago and must stay in Today whatever time the suite runs.
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 10, 6, 12, 0) });
afterAll(() => vi.useRealTimers());
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({
  user: { id: 'viewer' } as { id: string } | null,
  feed: null as unknown,
  summaries: new Map<string, unknown>(),
  markRead: vi.fn(),
}));
const chainable: unknown = new Proxy({}, { get: (_t, p) => (p === 'then' ? undefined : () => chainable) });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(), from: () => chainable } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: h.user }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
vi.mock('@/features/activity-v2/markNotificationRead', () => ({ markNotificationRead: (...args: unknown[]) => h.markRead(...args) }));
vi.mock('@/features/activity-v2/hooks/useActivityFeedV2', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@/features/activity-v2/hooks/useActivityFeedV2')>();
  return { ...orig, useActivityFeedV2: () => h.feed };
});
vi.mock('@/features/activity-v2/hooks/useActivityRoundSummaries', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@/features/activity-v2/hooks/useActivityRoundSummaries')>();
  return { ...orig, useActivityRoundSummaries: () => h.summaries, useActivityRoundPages: () => h.summaries };
});
vi.mock('@/hooks/useUnreadNotifications', () => ({ useUnreadNotifications: () => ({ unreadCount: 0 }) }));
vi.mock('@/features/activity-v2/hooks/useRecordsUnreadCount', () => ({ useRecordsUnreadCount: () => ({ data: 0 }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/hooks/useHeaderVisibility', () => ({ useHideHeader: () => {} }));
vi.mock('@/components/layout/ManagePageShell', () => ({ ManagePageShell: ({ title, belowTitle, children }: { title: string; belowTitle?: React.ReactNode; children: React.ReactNode }) => <div><h1>{title}</h1>{belowTitle}{children}</div> }));
vi.mock('@/features/activity-v2/components/FriendRequestsRail', () => ({ FriendRequestsRail: () => null }));
vi.mock('@/features/social-suggestions/SuggestedGolfersBlock', () => ({ SuggestedGolfersBlock: () => null }));
vi.mock('@/features/social-suggestions/NobodySawThatRound', () => ({ NobodySawThatRound: () => null }));
vi.mock('@/features/activity-v2/components/FeaturedMomentCard', () => ({ FeaturedMomentCard: () => null, pickFeaturedRow: () => null }));
vi.mock('@/features/activity-v2/components/ActivityActionsSheet', () => ({ ActivityActionsSheet: () => null }));
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { ACT, resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { WHS_COUNTRIES } from '@/lib/whs/whsCountries';
import { LIVE_COUNTRIES, LIVE_COUNTRY_IDS, selectPending, copyFor } from '../../supabase/functions/notify-handicap-waitlist/selection';

afterEach(cleanup);

describe('Brief 77E waitlist notify', () => {
  it('LIVE_COUNTRY_IDS mirrors every supported WHS country', () => {
    const supported = WHS_COUNTRIES.filter((c) => c.supported);
    expect([...LIVE_COUNTRY_IDS].sort()).toEqual(supported.map((c) => c.id).sort());
    for (const c of supported) {
      const live = LIVE_COUNTRIES.find((l) => l.id === c.id)!;
      expect(live.name).toBe(c.name);
      expect(live.body).toBe(c.body);
    }
  });

  it('skips rows already notified and rows in countries not yet live', () => {
    const picked = selectPending([
      { id: '1', user_id: 'a', country_id: 'gb-eng', notified_live: false },
      { id: '2', user_id: 'b', country_id: 'gb-eng', notified_live: true },
      { id: '3', user_id: 'c', country_id: 'ie', notified_live: false },
    ]);
    expect(picked.map((r) => r.id)).toEqual(['1']);
    expect(copyFor('ie')).toBeNull();
  });

  it('handicap_country_live renders in the inbox and opens the connect flow', () => {
    const copy = copyFor('gb-eng')!;
    const row = {
      notif_id: 'n1', notif_type: 'handicap_country_live', created_at: new Date(Date.now() - 3600e3).toISOString(), is_read: false,
      message: copy.message, title: copy.title, entity_id: null, entity_type: 'handicap_connect', data: { country_id: 'gb-eng' },
      actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: null, actor_route_id: null,
      liker_avatar_urls: [], target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null,
    } as unknown as ActivityFeedRowV2;
    const spec = resolveKind(row);
    expect(spec.left).toBe('tile');
    expect(spec.isSystem).toBe(true);
    expect(spec.tile?.bg).toBe(ACT.NEUTRAL);
    expect(spec.tile?.fg).toBe(ACT.INK_60);
    expect(getActivityLink(row as never)).toBe('/manage/handicap');
    const { container } = render(<MemoryRouter><LedgerRow row={row} onMarkRead={vi.fn()} onLongPress={vi.fn()} /></MemoryRouter>);
    expect(container.textContent).toContain(copy.message);
  });
});
