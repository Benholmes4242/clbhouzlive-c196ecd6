import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { readFileSync } from 'node:fs';
import type { ReactNode } from 'react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const RAW = 'duplicate key value violates unique constraint "pg_raw_server_text"';
type Result = { data?: unknown; error?: unknown };
const h = vi.hoisted(() => ({
  rpc: vi.fn(), from: vi.fn(), update: vi.fn(), select: vi.fn(), invoke: vi.fn(),
  updateUser: vi.fn(), verifyOtp: vi.fn(), refreshSession: vi.fn(),
  rpcResult: { data: 'ticket-1', error: null } as { data?: unknown; error?: unknown },
  rows: [{ id: 'me' }] as { id: string }[] | null,
  toastError: vi.fn(), toastSuccess: vi.fn(),
  reply: vi.fn(), disconnect: vi.fn(), deleteData: vi.fn(),
  profile: { id: 'me', is_public: true, handicap_visibility: 'public', leaderboard_visibility: 'public', top100_visibility: 'public', auto_post_rounds: true, hide_handicap_chip: false, eg_handicap_index: null, manual_handicap_index: null },
}));

vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { error: h.toastError, success: h.toastSuccess, info: vi.fn(), warning: vi.fn(), message: vi.fn() }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: (...args: unknown[]) => { h.rpc(...args); return Promise.resolve(args[0] === 'create_support_ticket' ? h.rpcResult : { data: [], error: null }); },
  functions: { invoke: (...args: unknown[]) => { h.invoke(...args); return Promise.resolve({ data: null, error: null }); } },
  auth: { updateUser: (...a: unknown[]) => h.updateUser(...a), verifyOtp: (...a: unknown[]) => h.verifyOtp(...a), refreshSession: (...a: unknown[]) => h.refreshSession(...a), signOut: vi.fn() },
  from: (table: string) => {
    h.from(table);
    let updating = false;
    const chain = {
      select: (...a: unknown[]) => { h.select(table, ...a); return chain; },
      eq: () => chain, order: () => chain, limit: () => chain, in: () => chain,
      update: (payload: unknown) => { updating = true; h.update(payload); return chain; },
      insert: () => chain, upsert: () => chain,
      maybeSingle: () => Promise.resolve({ data: { muted_types: [], muted_user_ids: [], muted_business_ids: [] }, error: null }),
      single: () => Promise.resolve({ data: { id: 'x' }, error: null }),
      then: (resolve: (v: Result) => unknown) => Promise.resolve(updating ? { data: h.rows, error: null } : { data: [], count: 0, error: null }).then(resolve),
    };
    return chain;
  },
} }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me', email: 'ben@clbhouz.co.uk' }, loading: false }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: h.profile, loading: false, error: null }) }));
vi.mock('@/hooks/useMyBusinesses', () => ({ useHasBusinesses: () => ({ hasBusinesses: false, count: 0, isLoading: false }) }));
vi.mock('@/hooks/useMyRequests', () => ({
  useMyRequestsList: () => ({ data: [], isLoading: false, isError: false, error: null }),
  useMyRequestThread: () => ({ data: { ticket: { id: 't1', subject: 'Help', category: 'bug', status: 'open', created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z' }, messages: [] }, isLoading: false, isFetched: true, isError: false, refetch: vi.fn() }),
  useMyRequestReply: () => h.reply,
  useHideMyRequest: () => vi.fn(),
}));
vi.mock('@/hooks/useInviteSheet', () => ({ useInviteSheet: () => ({ openInviteSheet: vi.fn() }) }));
vi.mock('@/hooks/useLogout', () => ({ useLogout: () => ({ logout: vi.fn() }) }));
vi.mock('@/hooks/usePushNotifications', () => ({ usePushNotifications: () => ({ state: 'enabled', isLoading: false, enable: vi.fn(), disable: vi.fn() }) }));
vi.mock('@/lib/whs/hooks', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/hooks')>(), useWhsConnection: () => ({ data: { id: 'c1', provider: 'england_golf' }, isFetched: true, isError: false }), useHandicapTrend: () => ({ data: undefined, isFetched: true, isError: false, isLoading: false, isPending: false }) }));
vi.mock('@/lib/whs/api', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/whs/api')>(), callDisconnectWhs: () => h.disconnect(), callDeleteWhsData: () => h.deleteData() }));
vi.mock('@/lib/whs/useOwnHandicapState', () => ({ useOwnHandicapState: () => ({ settled: true, noHandicap: false, pro: false, proPending: false, proKind: null }) }));
vi.mock('@/lib/whs/useDeclineHandicapChip', () => ({ useDeclineHandicapChip: () => vi.fn() }));
vi.mock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ verified: false, pending: false, declined: false, kind: null, tour: null, tourCode: null, club: null, body: null, reviewReason: null, request: null, isLoading: false, unknown: false }) }));
vi.mock('@/hooks/profile/useMemberRoundTotal', () => ({ useMemberRoundTotal: () => ({ total: 0, state: 'ok' }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/settings/useSettingsBlockedCount', () => ({ useSettingsBlockedCount: () => null }));
vi.mock('@/components/manage/ManagePageShell', () => ({ ManagePageShell: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/profile/handicap/whs/WhsConnectScreen', () => ({ WhsConnectScreen: () => null }));
vi.mock('@/components/profile/handicap/whs/connect/ManageScreen', () => ({ default: ({ onDisconnect, onDelete }: { onDisconnect: () => void; onDelete: () => void }) => <><button onClick={onDisconnect}>open-disconnect</button><button onClick={onDelete}>open-delete</button></> }));
vi.mock('@/components/settings/sheets/DisconnectConfirmSheet', () => ({ default: ({ open, onConfirm }: { open: boolean; onConfirm: () => void }) => open ? <button onClick={onConfirm}>confirm-disconnect</button> : null }));
vi.mock('@/components/settings/sheets/DeleteAllDataConfirmSheet', () => ({ default: ({ open, onConfirm }: { open: boolean; onConfirm: () => void }) => open ? <button onClick={onConfirm}>confirm-delete</button> : null }));
vi.mock('@/lib/getScrollParent', async importOriginal => ({ ...await importOriginal<typeof import('@/lib/getScrollParent')>(), scrollPageToTop: vi.fn() }));
vi.mock('@/lib/queryPersister', () => ({ removePersistedQueryCache: vi.fn() }));

import { SettingsTabContent } from '@/components/settings/SettingsTabContent';
import NotificationsPage from '@/pages/manage/NotificationsPage';
import ContactPage from '@/pages/manage/ContactPage';
import EmailPage from '@/pages/manage/EmailPage';
import SupportThreadPage from '@/pages/manage/SupportThreadPage';
import HandicapManagePage from '@/pages/manage/HandicapManagePage';
import { CATEGORIES } from '@/lib/notifications/notificationCategories';
import { usePrivacySettings } from '@/hooks/usePrivacySettings';
import { useDeleteAccount } from '@/hooks/useDeleteAccount';

let qc: QueryClient;
const Wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
function Location() { const l = useLocation(); return <output data-testid="location">{l.pathname}{l.search}</output>; }
const mountSettings = () => render(<Wrapper><div className="ep-shell"><SettingsTabContent /></div><Location /></Wrapper>);
const shown = () => JSON.stringify(h.toastError.mock.calls) + document.body.textContent;
type MedianWindow = Window & { median?: unknown };

beforeEach(() => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  vi.clearAllMocks(); h.rpcResult = { data: 'ticket-1', error: null }; h.rows = [{ id: 'me' }];
  vi.spyOn(console, 'error').mockImplementation(() => {});
  delete (window as MedianWindow).median;
});
afterEach(() => { cleanup(); qc.clear(); vi.restoreAllMocks(); delete (window as MedianWindow).median; });

describe('Brief 168 (1) email sync', () => {
  it('SettingsTabContent never calls rpc sync_user_email', async () => {
    mountSettings(); await screen.findByTestId('settings-account');
    expect(h.rpc.mock.calls.some(c => c[0] === 'sync_user_email')).toBe(false);
    expect(readFileSync('src/components/settings/SettingsTabContent.tsx', 'utf8')).not.toContain('sync_user_email');
  });
});

describe('Brief 168 (2) notification switches', () => {
  const ADDED: Record<string, string[]> = {
    gamification: ['level_up', 'level_near', 'status_at_risk', 'status_reclaimed', 'rate_played_course'],
    posts: ['new_post'], topten: ['top_ten_update'],
    coaching: ['coach_request', 'coach_invite', 'coach_confirmed', 'coach_dates',
      'club_pro_request', 'club_pro_approved', 'club_pro_declined', 'team_profile_accepted'],
    uploads: ['video_ready', 'course_video_failed'], news: ['app_update', 'onboarding_nudge'],
  };
  const all = CATEGORIES.flatMap(c => c.types);
  it('has 16 categories in the stated order', () => {
    expect(CATEGORIES.map(c => c.key)).toEqual(['likes', 'comments', 'mentions', 'posts', 'followers', 'friends', 'messages', 'games', 'courses', 'topten', 'coaching', 'gamification', 'rounds', 'uploads', 'tour', 'news']);
  });
  it('new categories carry their labels, subs and exact types', () => {
    const by = (k: string) => CATEGORIES.find(c => c.key === k);
    expect(by('posts')).toEqual({ key: 'posts', label: 'New posts', sub: 'When golfers you follow post', types: ['new_post'] });
    expect(by('topten')).toEqual({ key: 'topten', label: 'Top 10s', sub: 'When golfers you follow change their Top 10', types: ['top_ten_update'] });
    expect(by('coaching')).toEqual({ key: 'coaching', label: 'Coaching', sub: 'Coach requests, invites and confirmations', types: ADDED.coaching });
    expect(by('uploads')).toEqual({ key: 'uploads', label: 'Your uploads', sub: "When a video is ready or couldn't be processed", types: ADDED.uploads });
    expect(by('news')).toEqual({ key: 'news', label: 'clbhouz news', sub: 'App updates and getting-started tips', types: ADDED.news });
    expect(by('gamification')?.sub).toBe('Levels, streaks, crowns and rate-a-course prompts');
  });
  it('every added type sits in exactly its one category', () => {
    for (const [key, types] of Object.entries(ADDED)) for (const t of types) {
      expect(CATEGORIES.filter(c => c.types.includes(t)).map(c => c.key)).toEqual([key]);
    }
  });
  it('no type appears twice', () => { expect(new Set(all).size).toBe(all.length); });
  it('badge_earned and the switch-free types appear in no category', () => {
    expect(all).not.toContain('badge_earned');
    for (const t of ['moderation', 'golfer_verification_approved', 'golfer_verified', 'pro_verification_requested', 'course_request_approved']) expect(all).not.toContain(t);
    expect(all.filter(t => t.startsWith('business_') || t.startsWith('course_claim_'))).toEqual([]);
  });
  it('the Notifications page shows the always-on line under the list', () => {
    const { container } = render(<Wrapper><NotificationsPage /></Wrapper>);
    const line = container.querySelector('[data-always-on]') as HTMLElement;
    expect(line.textContent).toBe('Account, verification and safety messages always come through.');
    expect(line.style.fontSize).toBe('13px'); expect(line.style.marginTop).toBe('10px'); expect(line.style.padding).toBe('0px 4px');
    expect(container.querySelectorAll('[role="switch"]')).toHaveLength(17);
  });
});

describe('Brief 168 (3) support requests', () => {
  const mount = (path = '/manage/contact') => render(<QueryClientProvider client={qc}><MemoryRouter initialEntries={[path]}><ContactPage /></MemoryRouter></QueryClientProvider>);
  const send = async () => {
    fireEvent.change(screen.getByPlaceholderText('Short summary'), { target: { value: '  Cannot sync  ' } });
    fireEvent.change(screen.getByPlaceholderText(/What happened/), { target: { value: '  It spins forever.  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  };
  it('calls create_support_ticket once with trimmed values and never inserts', async () => {
    mount(); fireEvent.click(screen.getByRole('button', { name: 'Handicap' })); await send();
    await screen.findByText('Request sent');
    expect(h.rpc).toHaveBeenCalledTimes(1);
    expect(h.rpc).toHaveBeenCalledWith('create_support_ticket', { p_category: 'handicap', p_subject: 'Cannot sync', p_body: 'It spins forever.' });
    expect(h.from).not.toHaveBeenCalledWith('support_tickets'); expect(h.from).not.toHaveBeenCalledWith('support_messages');
    expect(h.invoke).toHaveBeenCalledWith('support-ticket-notify', { body: { ticketId: 'ticket-1' } });
  });
  it('does not offer Billing and a billing link falls back to the default', async () => {
    mount('/manage/contact?category=billing'); expect(screen.queryByRole('button', { name: 'Billing' })).toBeNull();
    await send(); await waitFor(() => expect(h.rpc).toHaveBeenCalledTimes(1));
    expect((h.rpc.mock.calls[0][1] as { p_category: string }).p_category).toBe('bug');
  });
  it('too_many_requests shows its own message', async () => {
    h.rpcResult = { data: null, error: { message: 'too_many_requests', code: 'P0001' } }; mount(); await send();
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith("You've sent a few requests in the last hour. Try again a little later."));
    expect(h.invoke).not.toHaveBeenCalled();
  });
  it('any other error shows the fixed message, never the raw text, and logs the original', async () => {
    const error = { message: RAW, code: '23505' }; h.rpcResult = { data: null, error }; mount(); await send();
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith("Couldn't send your request. Try again."));
    expect(shown()).not.toContain('pg_raw_server_text'); expect(console.error).toHaveBeenCalledWith('support submit failed', error);
  });
});

describe('Brief 168 (4) error text', () => {
  const sendCode = async () => {
    render(<Wrapper><EmailPage /></Wrapper>);
    fireEvent.change(screen.getByPlaceholderText('your@email.com'), { target: { value: 'new@clbhouz.co.uk' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send a code' }));
    await waitFor(() => expect(h.toastError).toHaveBeenCalledTimes(1));
  };
  it.each([
    [{ message: 'A user with this email address has already been registered', code: 'email_exists', status: 422 }, 'That email is already used by another account.'],
    [{ message: 'A user with this email address has already been registered' }, 'That email is already used by another account.'],
    [{ message: RAW, status: 429 }, 'Too many attempts. Wait a minute and try again.'],
    [{ message: RAW, code: 'over_email_send_rate_limit' }, 'Too many attempts. Wait a minute and try again.'],
    [{ message: RAW, status: 500 }, "Couldn't send the code. Try again."],
  ])('EmailPage maps %o', async (error, copy) => {
    h.updateUser.mockResolvedValue({ error }); await sendCode();
    expect(h.toastError).toHaveBeenCalledWith(copy); expect(shown()).not.toContain('pg_raw_server_text');
    expect(console.error).toHaveBeenCalledWith('[email] send code failed', error);
  });
  it('EmailPage verify step uses the two fixed messages in source and never the raw message', () => {
    const src = readFileSync('src/pages/manage/EmailPage.tsx', 'utf8');
    expect(src).toContain(`"That code didn't work. Check it and try again."`); expect(src).toContain(`"Couldn't check the code. Try again."`);
    expect(src).not.toContain('rawMessage'); expect(src).not.toMatch(/toast\.error\((msg|err|e)\b/);
  });
  it('SupportThreadPage never shows raw error text', async () => {
    const error = new Error(RAW); h.reply.mockRejectedValue(error);
    render(<QueryClientProvider client={qc}><MemoryRouter initialEntries={['/manage/requests/t1']}><Routes><Route path="/manage/requests/:id" element={<SupportThreadPage />} /></Routes></MemoryRouter></QueryClientProvider>);
    fireEvent.change(screen.getByPlaceholderText('Write a reply...'), { target: { value: 'Any news?' } });
    fireEvent.click(screen.getByRole('button', { name: /Send/ }));
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith("Couldn't send your reply. Try again."));
    expect(shown()).not.toContain('pg_raw_server_text'); expect(console.error).toHaveBeenCalledWith('[support] reply failed', error);
  });
  it.each([['disconnect', "Couldn't disconnect. Try again."], ['delete', "Couldn't delete your handicap data. Try again."]] as const)('HandicapManagePage %s failure never shows res.error', async (kind, copy) => {
    h.disconnect.mockResolvedValue({ ok: false, error: RAW }); h.deleteData.mockResolvedValue({ ok: false, error: RAW });
    render(<Wrapper><HandicapManagePage /></Wrapper>);
    fireEvent.click(screen.getByRole('button', { name: `open-${kind}` })); fireEvent.click(screen.getByRole('button', { name: `confirm-${kind}` }));
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith(copy));
    expect(h.toastError).toHaveBeenCalledTimes(1); expect(shown()).not.toContain('pg_raw_server_text');
    expect(console.error).toHaveBeenCalledWith(`[handicap] ${kind} failed`, RAW);
  });
  it('useDeleteAccount shows the fixed message and support address, never the raw error', async () => {
    h.refreshSession.mockRejectedValue(new Error(RAW));
    const { result } = renderHook(() => useDeleteAccount('me'), { wrapper: Wrapper });
    act(() => result.current.setDeleteConfirmText('DELETE'));
    await act(async () => { await result.current.confirmDelete(); });
    expect(h.toastError).toHaveBeenCalledTimes(1);
    expect(h.toastError).toHaveBeenCalledWith("We couldn't finish deleting your account.", { description: "Email support@clbhouz.co.uk and we'll complete it." });
    expect(shown()).not.toContain('pg_raw_server_text'); expect(console.error).toHaveBeenCalled();
  });
});

describe('Brief 168 (5) saves that can fail silently', () => {
  const hook = () => renderHook(() => usePrivacySettings('me', true, 'public', 'public', true, 'public'), { wrapper: Wrapper });
  type Hook = ReturnType<typeof usePrivacySettings>;
  const SETTERS: [string, (p: Hook) => Promise<boolean | undefined>, (p: Hook) => unknown, unknown, string, string][] = [
    ['togglePublic', p => p.togglePublic(false), p => p.isPublic, true, 'Could not update privacy setting.', 'is_public'],
    ['setHandicapVisibilityLevel', p => p.setHandicapVisibilityLevel('private'), p => p.handicapVisibility, 'public', 'Could not update handicap visibility.', 'handicap_visibility'],
    ['setLeaderboardVisibilityLevel', p => p.setLeaderboardVisibilityLevel('friends'), p => p.leaderboardVisibility, 'public', 'Could not update leaderboard visibility.', 'leaderboard_visibility'],
    ['setTop100VisibilityLevel', p => p.setTop100VisibilityLevel('private'), p => p.top100Visibility, 'public', 'Could not update course visibility.', 'top100_visibility'],
    ['toggleAutoPostRounds', p => p.toggleAutoPostRounds(false), p => p.autoPostRounds, true, 'Could not update round posting setting.', 'auto_post_rounds'],
  ];
  it.each(SETTERS)('%s: an empty select result reverts, toasts and returns false', async (_n, run, read, before, copy, column) => {
    h.rows = []; const { result } = hook(); let out: boolean | undefined;
    await act(async () => { out = await run(result.current); });
    expect(out).toBe(false); expect(read(result.current)).toBe(before);
    expect(h.toastError).toHaveBeenCalledTimes(1); expect(h.toastError).toHaveBeenCalledWith(copy);
    expect(Object.keys(h.update.mock.calls[0][0] as object)).toEqual([column]); expect(h.select).toHaveBeenCalledWith('user_profiles', 'id');
  });
  it.each(SETTERS)('%s: a returned row is a success and returns true', async (_n, run, read, before) => {
    const { result } = hook(); let out: boolean | undefined;
    await act(async () => { out = await run(result.current); });
    expect(out).toBe(true); expect(read(result.current)).not.toBe(before); expect(h.toastError).not.toHaveBeenCalled();
  });
  it('the handicap-chip toggle treats an empty select result as a failure', async () => {
    h.rows = []; mountSettings(); const toggle = screen.getByRole('switch', { name: 'Index in the top bar' });
    fireEvent.click(toggle);
    await waitFor(() => expect(h.toastError).toHaveBeenCalledWith('Could not update. Please try again.'));
    expect(h.update).toHaveBeenCalledWith({ hide_handicap_chip: true }); expect(h.select).toHaveBeenCalledWith('user_profiles', 'id');
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
  it('the handicap-chip toggle succeeds silently when a row comes back', async () => {
    mountSettings(); const toggle = screen.getByRole('switch', { name: 'Index in the top bar' }); fireEvent.click(toggle);
    await waitFor(() => expect(h.update).toHaveBeenCalledWith({ hide_handicap_chip: true })); await waitFor(() => expect(toggle).not.toBeDisabled());
    expect(h.toastError).not.toHaveBeenCalled();
  });
});

describe('Brief 168 (6) Verification row', () => {
  it('navigates to /legal/business-verification with the label and value unchanged', () => {
    mountSettings(); const row = within(screen.getByTestId('settings-account')).getByRole('button', { name: /^Verification/ });
    expect(row).toHaveTextContent('How it works'); fireEvent.click(row);
    expect(screen.getByTestId('location').textContent).toBe('/legal/business-verification');
  });
});

describe('Brief 168 (7) version line', () => {
  const line = (c: HTMLElement) => c.querySelector('.ep-settings-version')?.textContent;
  it('shows the app version when median.deviceInfo resolves', async () => {
    const deviceInfo = vi.fn(async () => ({ appVersion: '2.4.1' })); (window as MedianWindow).median = { deviceInfo };
    const { container } = mountSettings();
    await waitFor(() => expect(line(container)).toBe('clbhouz \u00B7 v2.4.1')); expect(deviceInfo).toHaveBeenCalledTimes(1);
  });
  it('shows clbhouz alone when Median is absent', async () => {
    const { container } = mountSettings(); await screen.findByTestId('settings-account'); expect(line(container)).toBe('clbhouz');
  });
  it('shows clbhouz alone when the call rejects', async () => {
    const deviceInfo = vi.fn(async () => { throw new Error('bridge down'); }); (window as MedianWindow).median = { deviceInfo };
    const { container } = mountSettings(); await waitFor(() => expect(deviceInfo).toHaveBeenCalledTimes(1));
    await act(async () => { await Promise.resolve(); }); expect(line(container)).toBe('clbhouz');
  });
  it('never hard-codes a version', () => {
    const src = readFileSync('src/components/settings/SettingsTabContent.tsx', 'utf8');
    expect(src).not.toContain('APP_VERSION'); expect(src).not.toContain('1.0.0');
  });
});
