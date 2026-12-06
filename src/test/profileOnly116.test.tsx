/** Brief 116: mocked RPC boundary, real queries/providers and user interactions. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { BusinessPerson, ProfileListing, ProfilePerson } from '@/features/business/profilePeople/api';
const f = vi.hoisted(() => ({ rpc: vi.fn(), error: vi.fn(), success: vi.fn(), memberInvite: vi.fn(), user: { id: 'viewer' } as { id: string } | null, canManage: true, admin: [] as ProfilePerson[], mine: [] as ProfileListing[], people: [] as BusinessPerson[], writeError: '', held: null as Promise<unknown> | null }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: f.rpc, from: () => { const q = { select: () => q, or: () => q, limit: async () => ({ data: [], error: null }) }; return q; } } }));
vi.mock('@/lib/toast', () => ({ toast: { error: f.error, success: f.success } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, session: { user: f.user }, loading: false }) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({ data: { role: 'owner', canManage: f.canManage }, isPending: false }) }));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({ data: { name: 'Test Club' } }) }));
vi.mock('@/hooks/useBusinessTeam', async importOriginal => ({ ...(await importOriginal<typeof import('@/hooks/useBusinessTeam')>()), useBusinessTeam: () => ({ data: [] }), useBusinessInvites: () => ({ data: [] }), useCreateInvite: () => ({ mutateAsync: f.memberInvite, isPending: false }), useCreateInviteByUser: () => ({ mutateAsync: f.memberInvite, isPending: false }) }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/activity-v2/hooks/useSharePrompt', () => ({ useSharePromptFor: () => null }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/ProLabel', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), ProLabel: () => null, ProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/features/coach/hooks', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), useCoachResults: () => ({ data: null, isError: false }) }));
import BusinessInvitePage from '@/pages/BusinessInvitePage';
import { ProfileOnlySection } from '@/features/business/profilePeople/ProfileOnlySection';
import { SettingsProfileListingsCard } from '@/features/business/profilePeople/SettingsProfileListingsCard';
import { ClubTeamSection } from '@/components/business/club/ClubTeamSection';
import { BusinessTeamTab } from '@/components/business/BusinessTeamTab';
import { ClubVisiting } from '@/components/business/ClubVisiting';
import { useBusinessPeople } from '@/features/business/profilePeople/hooks';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import { validProfileTitle, sortProfilePeople } from '@/features/business/profilePeople/rules';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import type { BusinessProfile } from '@/hooks/useBusinessProfile';
const person = (status: ProfilePerson['status'] = 'pending', id = 'p1'): ProfilePerson => ({ id, user_id: `u-${id}`, display_name: 'Dan Reeve', username: 'dan', profile_photo_url: null, job_title: 'Course Manager', status, created_at: '2026-12-01', responded_at: null });
const listing = (status: ProfileListing['status'] = 'pending'): ProfileListing => ({ id: 'p1', business_id: 'biz', name: 'Test Club', slug: 'test-club', logo_url: '/logo.png', job_title: 'Course Manager', status, created_at: '2026-12-01' });
const notification = { notif_id: 'n1', notif_type: 'team_profile_invite', created_at: new Date().toISOString(), is_read: true, message: '', title: null, entity_id: null, entity_type: null, data: { person_id: 'p1', business_id: 'biz', business_name: 'Test Club', business_logo_url: '/logo.png', job_title: 'Course Manager' }, actor_user_id: 'asker', actor_username: 'asker', actor_display_name: 'Asking member', actor_avatar_url: '/actor.png', actor_kind: 'personal', actor_route_id: 'asker', liker_avatar_urls: [], target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null } as ActivityFeedRowV2;
const clients: QueryClient[] = [];
function Location() { const l = useLocation(); return <output data-location>{l.pathname}{l.search}</output>; }
function mount(node: React.ReactNode, invite = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); clients.push(client);
  const invalidation = vi.spyOn(client, 'invalidateQueries');
  const view = render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[invite ? '/business/biz/team/invite' : '/']}><Location />{invite ? <Routes><Route path="/business/:businessId/team/invite" element={node} /><Route path="*" element={<div data-destination />} /></Routes> : node}</MemoryRouter></QueryClientProvider>);
  return { ...view, invalidation, client };
}
const node = (selector: string) => { const el = document.querySelector(selector); if (!(el instanceof HTMLElement)) throw new Error(`Missing ${selector}`); return el; };
async function chooseProfile() { mount(<BusinessInvitePage />, true); fireEvent.click(await screen.findByText('Dan Reeve')); fireEvent.click(node('[data-profile-only-choice]')); return screen.getByRole('textbox', { name: 'Job title' }); }
function activity() { return mount(<LedgerRow row={notification} onMarkRead={vi.fn()} onLongPress={vi.fn()} />); }
beforeEach(() => { vi.clearAllMocks(); f.user = { id: 'viewer' }; f.canManage = true; f.admin = []; f.mine = []; f.people = []; f.writeError = ''; f.held = null; f.rpc.mockImplementation(async (name: string) => {
  if (name === 'get_business_invite_suggestions') return { data: [{ user_id: 'dan', display_name: 'Dan Reeve', username: 'dan', profile_photo_url: null, reason: 'follower' }], error: null };
  if (name === 'get_business_profile_people_admin') return { data: f.admin, error: null };
  if (name === 'get_my_profile_listings') return { data: f.mine, error: null };
  if (name === 'get_business_people') return { data: f.people, error: null };
  if (f.held) return f.held;
  return { data: 'p1', error: f.writeError ? { message: f.writeError } : null };
}); });
afterEach(() => { cleanup(); clients.splice(0).forEach(c => c.clear()); });
describe('Profile only invite', () => {
  it('adds an account-only fourth choice after Analyst', async () => { await chooseProfile(); expect(node('[data-profile-only-choice]').previousElementSibling?.tagName).toBe('BUTTON'); expect(node('[data-profile-only-choice]').getAttribute('aria-pressed')).toBe('true'); });
  it('disables the choice for an email recipient', async () => { mount(<BusinessInvitePage />, true); fireEvent.change(screen.getByRole('textbox'), { target: { value: 'dan@example.com' } }); expect(node('[data-profile-only-choice]')).toBeDisabled(); });
  it('requires a nonblank title before send', async () => { const input = await chooseProfile(); expect(screen.getByRole('button', { name: 'Ask Dan to appear on your profile' })).toBeDisabled(); fireEvent.change(input, { target: { value: '   ' } }); expect(screen.getByRole('button', { name: 'Ask Dan to appear on your profile' })).toBeDisabled(); });
  it.each([[60, true], [61, false]])('trimmed title length %s valid=%s', (n, valid) => { expect(validProfileTitle(' x'.slice(0, 1) + 'a'.repeat(n) + ' ')).toBe(valid); });
  it('accepts trimmed text and does not grant membership', async () => { const input = await chooseProfile(); fireEvent.change(input, { target: { value: ' Course Manager ' } }); fireEvent.click(screen.getByRole('button', { name: 'Ask Dan to appear on your profile' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('add_profile_person', { p_business_id: 'biz', p_user_id: 'dan', p_job_title: 'Course Manager' })); expect(f.memberInvite).not.toHaveBeenCalled(); await waitFor(() => expect(node('[data-location]').textContent).toBe('/business/biz/team')); expect(f.success).toHaveBeenCalledWith('Dan has been asked'); });
  it('shows fine print only alongside the profile CTA', async () => { await chooseProfile(); expect(screen.getByRole('button', { name: 'Ask Dan to appear on your profile' })).toBeTruthy(); expect(document.querySelector('main')?.nextElementSibling?.querySelector('p')).not.toBeNull(); });
  it.each(['already_on_team', 'not_allowed', 'member_not_found', 'title_too_long'])('keeps the page on add error %s', async error => { f.writeError = error; const input = await chooseProfile(); fireEvent.change(input, { target: { value: 'Manager' } }); fireEvent.click(screen.getByRole('button', { name: 'Ask Dan to appear on your profile' })); await waitFor(() => expect(f.error).toHaveBeenCalledWith(error === 'already_on_team' ? 'Dan is already on your team. Switch them on to show them on your profile.' : error)); expect(node('[data-location]').textContent).toBe('/business/biz/team/invite'); });
});
describe('Profile-only management', () => {
  it('orders pending, accepted then declined and each group by created_at', () => { const later = { ...person('pending', 'later'), created_at: '2026-12-02' }; expect(sortProfilePeople([person('declined','d'), later, person('accepted','a'), person('pending','first')]).map(p => p.id)).toEqual(['first','later','a','d']); });
  it('hides the section without rows', () => { expect(mount(<ProfileOnlySection businessId="biz" businessName="Test Club" canManage />).container.querySelector('[data-profile-only-list]')).toBeNull(); });
  it('does not read admin data for nonmanagers', () => { f.admin = [person()]; mount(<ProfileOnlySection businessId="biz" businessName="Test Club" canManage={false} />); expect(f.rpc).not.toHaveBeenCalledWith('get_business_profile_people_admin', expect.anything()); });
  it.each(['pending', 'accepted', 'declined'] as const)('renders management status %s', async status => { f.admin = [person(status)]; mount(<ProfileOnlySection businessId="biz" businessName="Test Club" canManage />); await waitFor(() => expect(node('[data-profile-only-row] p').getAttribute('data-status')).toBe(status)); });
  it('edits title through the title RPC and invalidates all three reads', async () => { f.admin = [person('accepted')]; const view = mount(<ProfileOnlySection businessId="biz" businessName="Test Club" canManage />); fireEvent.click(await screen.findByRole('button', { name: 'Actions for Dan Reeve' })); fireEvent.click(screen.getByRole('button', { name: 'Edit job title' })); fireEvent.change(screen.getByRole('textbox', { name: 'Job title' }), { target: { value: ' Greenkeeper ' } }); fireEvent.click(screen.getByRole('button', { name: 'Save job title' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('set_profile_person_title', { p_id: 'p1', p_job_title: 'Greenkeeper' })); await waitFor(() => expect(view.invalidation).toHaveBeenCalledTimes(3)); });
  it('confirms before removal', async () => { f.admin = [person()]; mount(<ProfileOnlySection businessId="biz" businessName="Test Club" canManage />); fireEvent.click(await screen.findByRole('button', { name: 'Actions for Dan Reeve' })); fireEvent.click(screen.getByRole('button', { name: 'Remove from profile' })); expect(f.rpc).not.toHaveBeenCalledWith('remove_profile_person', expect.anything()); fireEvent.click(screen.getByRole('button', { name: 'Remove from profile' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'p1' })); });
  it('asks declined people again with their current title', async () => { f.admin = [person('declined')]; mount(<ProfileOnlySection businessId="biz" businessName="Test Club" canManage />); fireEvent.click(await screen.findByRole('button', { name: 'Actions for Dan Reeve' })); fireEvent.click(screen.getByRole('button', { name: 'Ask again' })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('add_profile_person', { p_business_id: 'biz', p_user_id: 'u-p1', p_job_title: 'Course Manager' })); });
});
describe('Profile invite activity', () => {
  it.each(['pending', 'accepted', 'declined'] as const)('uses the personal listing state %s', async status => { f.mine = [listing(status)]; activity(); await waitFor(() => expect(node('[data-profile-invite-state]').getAttribute('data-profile-invite-state')).toBe(status)); expect(node('[data-profile-invite-logo] img').getAttribute('src')).toBe('/logo.png'); expect(document.querySelector('img[src="/actor.png"]')).toBeNull(); });
  it('has no actions when the listing was removed', async () => { activity(); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('get_my_profile_listings', undefined)); expect(document.querySelector('[data-profile-invite-state] button')).toBeNull(); });
  it.each([true, false])('responds accept=%s without row navigation', async accept => { f.mine = [listing()]; activity(); const button = await screen.findByRole('button', { name: accept ? 'Accept' : 'Decline', exact: true }); fireEvent.pointerDown(button); fireEvent.click(button); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_profile_person', { p_id: 'p1', p_accept: accept })); expect(node('[data-location]').textContent).toBe('/'); });
  it('disables both responses while saving', async () => { f.mine = [listing()]; activity(); const button = await screen.findByRole('button', { name: 'Accept', exact: true }); f.held = new Promise(() => {}); fireEvent.click(button); await waitFor(() => expect(button).toBeDisabled()); expect(screen.getByRole('button', { name: 'Decline', exact: true })).toBeDisabled(); });
  it('opens canonical Settings from the accepted line', async () => { f.mine = [listing('accepted')]; activity(); fireEvent.click(await screen.findByRole('button', { name: 'Undo in Settings' })); expect(node('[data-location]').textContent).toBe('/edit-profile?tab=settings'); });
  it('routes the row to the business, never the asking actor', () => { expect(getActivityLink(notification)).toBe('/business/biz'); expect(getActivityLink({ ...notification, data: { ...notification.data, business_slug: 'test-club' } })).toBe('/business/test-club'); });
});
describe('Settings profile listings', () => {
  it.each([[], [listing('declined')]])('hides empty or declined-only listings %j', async rows => { f.mine = rows; const view = mount(<SettingsProfileListingsCard />); await waitFor(() => expect(f.rpc).toHaveBeenCalled()); expect(view.container.querySelector('[data-profile-listings]')).toBeNull(); });
  it('accepts a pending listing', async () => { f.mine = [listing()]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'Accept', exact: true })); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('respond_profile_person', { p_id: 'p1', p_accept: true })); });
  it('confirms then removes an accepted listing', async () => { f.mine = [listing('accepted')]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'Remove', exact: true })); expect(f.rpc).not.toHaveBeenCalledWith('remove_profile_person', expect.anything()); fireEvent.click(screen.getAllByRole('button', { name: 'Remove', exact: true }).at(-1) as HTMLElement); await waitFor(() => expect(f.rpc).toHaveBeenCalledWith('remove_profile_person', { p_id: 'p1' })); });
  it('opens the business from the listing', async () => { f.mine = [listing()]; mount(<SettingsProfileListingsCard />); fireEvent.click(await screen.findByRole('button', { name: 'View Test Club' })); expect(node('[data-location]').textContent).toBe('/business/test-club'); });
});
describe('Public people source', () => {
  beforeEach(() => { f.people = [{ kind: 'profile', user_id: 'dan', display_name: 'Dan Reeve', username: 'dan', profile_photo_url: null, job_title: 'Course Manager', role: null }]; });
  it('feeds accepted profile-only people into the club team', async () => { mount(<ClubTeamSection businessId="biz" isTeam={false} />); await waitFor(() => expect(node('[data-club115-team-row]').getAttribute('data-club115-team-row')).toBe('dan')); expect(f.rpc).toHaveBeenCalledWith('get_business_people', { p_business_id: 'biz' }); });
  it('feeds the full public sheet without a membership read', async () => { mount(<BusinessTeamTab businessId="biz" />); expect(await screen.findByText('Dan Reeve')).toBeTruthy(); fireEvent.click(screen.getByText('Dan Reeve')); expect(node('[data-location]').textContent).toBe('/profile/dan'); });
  it('drives the non-club Visiting count from public people', async () => { const business = { id: 'biz', name: 'Academy', category: 'Golf Academy', club_id: null } as BusinessProfile; function Visiting() { const q = useBusinessPeople('biz'); return <ClubVisiting business={business} nonClub publicTeamCount={q.data?.length ?? 0} />; } mount(<Visiting />); await waitFor(() => expect(node('[data-visiting-row="team"]')).toBeTruthy()); expect(f.rpc).toHaveBeenCalledWith('get_business_people', { p_business_id: 'biz' }); });
  it('shows the team-only prompt only on an empty public payload', async () => { f.people = []; mount(<ClubTeamSection businessId="biz" isTeam />); await waitFor(() => expect(node('[data-club115-team-empty]')).toBeTruthy()); });
});