import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({ from: vi.fn(), select: vi.fn(), ids: vi.fn(), mutate: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: h.from, rpc: vi.fn(async () => ({ data: null, error: null })) } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
vi.mock('@/hooks/useFollowState', () => ({ useFollowState: () => ({ isFollowing: false }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutateAsync: h.mutate, isPending: false }) }));
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
import { resolveActivityActor } from '@/features/activity-v2/utils/resolveActivityActor';
import { ActivityBusinessActorsContext, useActivityBusinessActors } from '@/features/activity-v2/hooks/useActivityBusinessActors';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { ActivityActionsSheet } from '@/features/activity-v2/components/ActivityActionsSheet';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { activityPushActorData } from '../../supabase/functions/_shared/activityActor';

const logo = '/club-crest.png';
const liveLogo = '/current-club-crest.png';
const adminPhoto = '/admin-photo.jpg';
const base: ActivityFeedRowV2 = { notif_id: 'n', notif_type: 'follow', created_at: new Date().toISOString(), is_read: true,
  message: 'Sundridge Park Golf Club started following you', title: null, entity_id: null, entity_type: null,
  data: null, actor_user_id: 'admin', actor_username: 'ben', actor_display_name: 'Ben Holmes', actor_avatar_url: adminPhoto,
  actor_kind: 'personal', actor_route_id: 'admin', liker_avatar_urls: [], target_course_name: null,
  target_course_image: null, target_poster_url: null, target_review_rating: null };
const businessData = {
  follow: { follower_actor_type: 'business', follower_actor_id: 'club', follower_name: 'Sundridge Park Golf Club', follower_avatar_url: logo },
  comment: { commenter_actor_type: 'business', commenter_actor_id: 'club', actor_name: 'Sundridge Park Golf Club', actor_avatar: logo },
  like: { actor_type: 'business', actor_id: 'club', actor_name: 'Sundridge Park Golf Club', actor_avatar_url: logo },
};
const row = (kind: keyof typeof businessData) => ({ ...base, notif_type: kind, data: businessData[kind] });
function Location() { return <output data-location>{useLocation().pathname}</output>; }
function wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
}
function mount(notification: ActivityFeedRowV2, live = false) {
  const map = live ? new Map([['club', { id: 'club', name: 'Sundridge Park Golf Club', logo_url: liveLogo, slug: 'sundridge-park' }]]) : new Map();
  return render(<ActivityBusinessActorsContext.Provider value={map}><LedgerRow row={notification} onMarkRead={vi.fn()} onLongPress={vi.fn()} /><Location /></ActivityBusinessActorsContext.Provider>, { wrapper });
}
beforeEach(() => {
  h.from.mockImplementation(() => ({ select: h.select }));
  h.select.mockImplementation(() => ({ in: h.ids }));
  h.ids.mockResolvedValue({ data: [{ id: 'club', name: 'Sundridge Park Golf Club', logo_url: liveLogo, slug: 'sundridge-park' }], error: null });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Brief 61 business actor identity', () => {
  it.each(['follow', 'comment', 'like'] as const)('%s resolves the business id, name and stored logo, never admin fields', kind => {
    expect(resolveActivityActor(row(kind))).toEqual({ kind: 'business', id: 'club', name: 'Sundridge Park Golf Club', avatarUrl: logo });
  });
  it.each(['follow', 'comment', 'like'] as const)('%s renders the business image, not the admin photo', kind => {
    const { container } = mount(row(kind));
    expect(container.querySelector('img')?.getAttribute('src')).toBe(logo);
    expect(container.querySelector(`img[src="${adminPhoto}"]`)).toBeNull();
  });
  it.each(['follow', 'comment', 'like'] as const)('%s avatar opens the business without opening the row destination', kind => {
    const { container } = mount(row(kind));
    const img = container.querySelector('img');
    if (!img) throw new Error('missing business image');
    fireEvent.click(img);
    expect(container.querySelector('[data-location]')).toHaveTextContent('/business/club');
  });
  it.each(['follow', 'comment', 'like'] as const)('%s has business initials when all business image keys are absent', kind => {
    const d = { ...businessData[kind], actor_avatar_url: null, actor_avatar: null, follower_avatar_url: null };
    const { container } = mount({ ...row(kind), data: d });
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-avatar-fallback]')).toHaveTextContent('SP');
  });
  it('uses the matching business id rather than an unrelated personal actor id', () => {
    expect(resolveActivityActor({ ...base, data: { ...businessData.follow, actor_type: 'personal', actor_id: 'admin' } }).id).toBe('club');
  });
  it('never uses admin name or image when business data is incomplete', () => {
    expect(resolveActivityActor({ ...base, data: { actor_type: 'business' } })).toEqual({ kind: 'business', id: null, name: null, avatarUrl: null });
  });
  it('keeps the personal image and personal avatar destination unchanged', () => {
    const { container } = mount({ ...base, data: { actor_type: 'personal' } });
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe(adminPhoto);
    if (!img) throw new Error('missing personal image');
    fireEvent.click(img);
    expect(container.querySelector('[data-location]')).toHaveTextContent('/profile/admin');
  });
  it('live crest beats the stored crest and live slug owns the tap', () => {
    const { container } = mount(row('follow'), true);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe(liveLogo);
    if (!img) throw new Error('missing current business logo');
    fireEvent.click(img);
    expect(container.querySelector('[data-location]')).toHaveTextContent('/business/sundridge-park');
  });
  it('follow-back targets the business, never the admin user', async () => {
    const { getByRole } = mount(row('follow'));
    fireEvent.click(getByRole('button', { name: 'Follow back Sundridge Park Golf Club' }));
    await waitFor(() => expect(h.mutate).toHaveBeenCalledWith(expect.objectContaining({ targetActorType: 'business', targetActorId: 'club', targetUserId: undefined })));
  });
  it('leaves server-built liker stacks untouched', () => {
    const { container } = mount({ ...row('like'), liker_avatar_urls: ['/server-stack.jpg'] });
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/server-stack.jpg');
  });
});

describe('Brief 61 batched business logos', () => {
  it('queries once per loaded page, with sorted distinct business ids, not once per row', async () => {
    const rows = [row('follow'), row('comment'), { ...row('like'), data: { ...businessData.like, actor_id: 'other' } }, base];
    const { result, rerender } = renderHook(({ rows }) => useActivityBusinessActors(rows), { initialProps: { rows }, wrapper });
    await waitFor(() => expect(result.current.get('club')?.logo_url).toBe(liveLogo));
    rerender({ rows: [...rows].reverse() });
    expect(h.from).toHaveBeenCalledTimes(1);
    expect(h.from).toHaveBeenCalledWith('business_accounts');
    expect(h.select).toHaveBeenCalledWith('id, name, logo_url, slug');
    expect(h.ids).toHaveBeenCalledWith('id', ['club', 'other']);
  });
  it('has no business read on a personal-only page', () => {
    renderHook(() => useActivityBusinessActors([base]), { wrapper });
    expect(h.from).not.toHaveBeenCalled();
  });
  it('does not use returned live data when its read failed', async () => {
    h.ids.mockResolvedValue({ data: [{ id: 'club', name: 'wrong', logo_url: liveLogo }], error: { message: 'denied' } });
    const { result } = renderHook(() => useActivityBusinessActors([row('follow')]), { wrapper });
    await waitFor(() => expect(h.ids).toHaveBeenCalledTimes(1));
    expect(result.current.size).toBe(0);
  });
});

describe('Brief 61 mute and outgoing push', () => {
  it('hides actor mute for a business while preserving type and delete actions', () => {
    const { queryByRole, getByRole } = render(<ActivityActionsSheet open row={row('follow')} onClose={vi.fn()} />, { wrapper });
    expect(queryByRole('button', { name: 'Mute Sundridge Park Golf Club' })).toBeNull();
    expect(queryByRole('button', { name: 'Mute Ben Holmes' })).toBeNull();
    expect(getByRole('button', { name: 'Mute follow notifications' })).toBeInTheDocument();
    expect(getByRole('button', { name: 'Delete notification' })).toBeInTheDocument();
  });
  it('keeps personal actor mute', () => {
    const { getByRole } = render(<ActivityActionsSheet open row={base} onClose={vi.fn()} />, { wrapper });
    expect(getByRole('button', { name: 'Mute Ben Holmes' })).toBeInTheDocument();
  });
  it('normalises outgoing business photo aliases without mutating stored data', () => {
    const data = { ...businessData.follow, actor_avatar_url: adminPhoto, actor_avatar: adminPhoto };
    // Generic business photo keys are authoritative when present, so a follow-only
    // payload uses its own stored business key when those generic keys are absent.
    const follow = { ...businessData.follow };
    expect(activityPushActorData(follow)).toMatchObject({ actor_type: 'business', actor_id: 'club', actor_avatar_url: logo, actor_avatar: logo });
    expect(follow).not.toHaveProperty('actor_avatar_url');
    expect(activityPushActorData(data).actor_id).toBe('club');
  });
  it('does not alter personal outgoing data', () => {
    const data = { actor_type: 'personal', actor_avatar_url: adminPhoto };
    expect(activityPushActorData(data)).toBe(data);
  });
});