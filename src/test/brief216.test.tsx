/** Brief 216: a pro who is already on the club's team (mock groups 7 and 8).
 * Mocked RPC boundary, real queries, providers and interactions. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

const f = vi.hoisted(() => ({
  rpc: vi.fn(), error: vi.fn(), success: vi.fn(), user: { id: 'viewer' } as { id: string } | null,
  course: null as unknown, courseError: false, courseHeld: false, showError: null as null | { message: string }, showHeld: false,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: f.rpc, from: () => { const q = { select: () => q, or: () => q, eq: () => q, in: () => q, limit: async () => ({ data: [], error: null }) }; return q; } } }));
vi.mock('@/lib/toast', () => ({ toast: { error: f.error, success: f.success } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: f.user, session: f.user ? { user: f.user } : null, loading: false }) }));
vi.mock('@/features/pro-verification/useProMembers', () => ({ useProMembers: () => ({ members: new Map(), isLoading: false }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Set(), isLoading: false }) }));
vi.mock('@/features/coach/hooks', async importOriginal => ({ ...(await importOriginal<Record<string, unknown>>()), useCoachResults: () => ({ data: null, isError: false }) }));
vi.mock('@/hooks/useBusinessTeamActivity', () => ({ useBusinessTeamActivity: () => ({ isSuccess: true, data: [] }) }));

import { CourseProsSection } from '@/components/courses/course-detail/CourseProsSection';
import { ClubProViewerCard } from '@/features/business/proClub/ClubProViewerCard';
import { ShowOnTeamSheet } from '@/features/business/proClub/ShowOnTeamSheet';
import { clubProCardKind, normalizeViewer, type ClubProViewer, type CourseClubPros } from '@/features/business/proClub/api';
import { peopleKeys } from '@/features/business/profilePeople/hooks';
import { TeamListSection } from '@/components/business/TeamListSection';
import { useSetMemberJobTitle, useSetMemberVisibility, type BusinessMember, type BusinessRole } from '@/hooks/useBusinessTeam';

const BUSINESS = { id: 'biz', name: 'Ashford Golf Club', slug: 'ashford', logo_url: null };
const PROS = [{ user_id: 'tom', display_name: 'Thomas Muchmore', username: 'tom', profile_photo_url: null, job_title: 'Teaching Professional', pro_kind: 'teaching_pro', pro_tour: null, source: 'team' }];
const viewer = (over: Partial<ClubProViewer> = {}): ClubProViewer => ({ is_pro: true, pro_kind: 'teaching_pro', on_team: true, can_ask: false, listing: null, team_shown: false, team_title: 'Teaching Professional', can_show: true, ...over });
const payload = (over: Partial<CourseClubPros> = {}): CourseClubPros => ({ business: BUSINESS, pros: PROS, viewer: viewer(), ...over });

const clients: QueryClient[] = [];
let invalidated: unknown[][] = [];
function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); clients.push(client);
  const real = client.invalidateQueries.bind(client);
  vi.spyOn(client, 'invalidateQueries').mockImplementation(((filters: { queryKey?: unknown[] }, ...rest: unknown[]) => { invalidated.push([...(filters?.queryKey ?? [])]); return (real as any)(filters, ...rest); }) as any);
  return { client, ...render(<QueryClientProvider client={client}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>) };
}
const q = (selector: string) => document.querySelector(selector);
const node = (selector: string) => { const el = q(selector); if (!(el instanceof HTMLElement)) throw new Error(`Missing ${selector}`); return el; };
const text = (selector: string) => node(selector).textContent ?? '';
const called = (name: string) => f.rpc.mock.calls.filter(call => call[0] === name);
const wasInvalidated = (key: readonly unknown[]) => invalidated.some(k => JSON.stringify(k) === JSON.stringify(key));
const cardSwitch = () => node('[data-pro-card="show"] [role="switch"]');

beforeEach(() => {
  vi.clearAllMocks(); invalidated = []; f.user = { id: 'viewer' }; f.course = payload(); f.courseError = false; f.courseHeld = false; f.showError = null; f.showHeld = false;
  f.rpc.mockImplementation(async (name: string) => {
    if (name === 'get_course_club_pros') return f.courseHeld ? new Promise(() => {}) : f.courseError ? { data: null, error: { message: 'boom' } } : { data: f.course, error: null };
    if (name === 'show_me_as_club_pro') return f.showHeld ? new Promise(() => {}) : f.showError ? { data: null, error: f.showError } : { data: { shown: true, job_title: 'Teaching Professional' }, error: null };
    return { data: null, error: null };
  });
});
afterEach(() => { cleanup(); clients.splice(0).forEach(c => c.clear()); });

const section = () => mount(<CourseProsSection courseId="c1" courseName="Ashford Golf Club" hasClubPage />);
const card = (v: ClubProViewer, props: Partial<React.ComponentProps<typeof ClubProViewerCard>> = {}) => mount(<ClubProViewerCard viewer={v} businessId="biz" businessName="Ashford Golf Club" courseShort="Ashford" place="course" {...props} />);

describe('Brief 216 database contract', () => {
  it('normalizeViewer reads can_show, team_shown and team_title', () => {
    expect(normalizeViewer({ is_pro: true, on_team: true, can_show: true, team_shown: false, team_title: '  Head Professional ' })).toMatchObject({ can_show: true, team_shown: false, team_title: 'Head Professional' });
    expect(normalizeViewer({ is_pro: true, team_shown: true, team_title: 'Head Professional' })).toMatchObject({ can_show: false, team_shown: true });
  });
  it('anything malformed reads as false or null', () => {
    expect(normalizeViewer({ can_show: 'true', team_shown: 'no', team_title: 7 })).toMatchObject({ can_show: false, team_shown: null, team_title: null });
    expect(normalizeViewer({ can_show: 1, team_shown: null, team_title: '   ' })).toMatchObject({ can_show: false, team_shown: null, team_title: null });
    expect(normalizeViewer({})).toMatchObject({ can_show: false, team_shown: null, team_title: null });
  });
  it("clubProCardKind returns 'show' for can_show, checked first", () => {
    expect(clubProCardKind(viewer())).toBe('show');
    expect(clubProCardKind(viewer({ can_ask: true }))).toBe('show');
  });
  it('clubProCardKind is unchanged for every Brief 215 case', () => {
    const base = viewer({ can_show: false, on_team: false, team_shown: null, team_title: null });
    const listing = { id: 'l1', status: 'pending' as const, asked_by: 'person' as const, job_title: 'Head Professional', created_at: '2026-12-16T23:30:00Z', ask_again_from: null as string | null };
    expect(clubProCardKind(null)).toBeNull(); expect(clubProCardKind(undefined)).toBeNull(); expect(clubProCardKind(base)).toBeNull();
    expect(clubProCardKind({ ...base, can_ask: true })).toBe('ask');
    expect(clubProCardKind({ ...base, listing })).toBe('waiting');
    expect(clubProCardKind({ ...base, listing: { ...listing, asked_by: 'business' } })).toBeNull();
    expect(clubProCardKind({ ...base, listing: { ...listing, status: 'declined', ask_again_from: '2027-01-16' } })).toBe('declined');
    expect(clubProCardKind({ ...base, listing: { ...listing, status: 'declined' } })).toBeNull();
    expect(clubProCardKind({ ...base, listing: { ...listing, status: 'accepted' } })).toBeNull();
  });
});

describe('Brief 216 the card', () => {
  it('7a: a can_show viewer gets the show card under the list, switch off, no ask card', async () => {
    section(); await waitFor(() => node('[data-pro-card="show"]'));
    expect(node('[data-course-pros]').getAttribute('data-course-pros')).toBe('list');
    expect(text('[data-pro-card="show"] b')).toBe("You're on Ashford Golf Club's team");
    expect(text('[data-pro-card="show"] .pc215-state > div > span')).toBe('Show yourself on the team to appear as its pro here and on the club page.');
    expect(cardSwitch().getAttribute('aria-checked')).toBe('false');
    expect(cardSwitch().getAttribute('aria-labelledby')).toBe(node('[data-pro-card="show"] b').id);
    expect(q('[data-pro-card="ask"]')).toBeNull(); expect(document.querySelectorAll('[data-pro-card]')).toHaveLength(1);
    const list = node('.club115-team-card');
    expect(list.compareDocumentPosition(node('[data-pro-card="show"]')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('7b: no pros plus can_show gives the head and the card only', async () => {
    f.course = payload({ pros: [] }); section(); await waitFor(() => node('[data-pro-card="show"]'));
    expect(node('[data-course-pros]').getAttribute('data-course-pros')).toBe('card');
    expect(text('.cp86-title')).toBe('Pros at Ashford'); expect(q('[data-cp86-meta]')).toBeNull();
    expect(q('[data-course-pros-lead]')).toBeNull(); expect(q('[data-team-person-row]')).toBeNull();
    expect(node('[data-pro-card="show"]').classList.contains('pc215-ask-solo')).toBe(true);
  });
  it('8a: the club page says "here and on {short}\'s course page", and "here" with no course', () => {
    card(viewer(), { place: 'club' });
    expect(text('[data-pro-card="show"] .pc215-state > div > span')).toBe("Show yourself on the team to appear as its pro here and on Ashford's course page.");
    cleanup(); card(viewer(), { place: 'club', courseShort: null });
    expect(text('[data-pro-card="show"] .pc215-state > div > span')).toBe('Show yourself on the team to appear as its pro here.');
  });
  it('7h: the card is a solid-edge state card and its text is never truncated', () => {
    const css = readFileSync('src/features/business/proClub/proClub.css', 'utf8');
    expect(css).toMatch(/\.pc215-ask\[data-pro-card=waiting\], \.pc215-ask\[data-pro-card=declined\], \.pc215-ask\[data-pro-card=show\] \{ border-style:solid;/);
    expect(css).toMatch(/\.pc215-state b \{ overflow-wrap:anywhere; \}/);
    expect(css).not.toMatch(/\.pc215-state[^{]*\{[^}]*(text-overflow|white-space:nowrap)/);
  });
  it('the control is the shared Switch, not a hand-built toggle', () => {
    const source = readFileSync('src/features/business/proClub/ClubProViewerCard.tsx', 'utf8');
    expect(source).toContain("import { Switch } from '@/components/ui/switch';");
    card(viewer()); expect(cardSwitch().tagName).toBe('BUTTON');
  });
  it('7c: with a job title, the switch turns on at once, shows them, toasts and refreshes', async () => {
    f.showHeld = true; card(viewer());
    fireEvent.click(cardSwitch());
    expect(cardSwitch().getAttribute('aria-checked')).toBe('true');
    await waitFor(() => expect(called('show_me_as_club_pro')).toHaveLength(1));
    expect(called('show_me_as_club_pro')[0][1]).toEqual({ p_business_id: 'biz', p_job_title: null });
    expect(cardSwitch()).toBeDisabled();
    cleanup(); f.showHeld = false; f.rpc.mockClear(); invalidated = [];
    section(); await waitFor(() => node('[data-pro-card="show"]'));
    fireEvent.click(cardSwitch());
    await waitFor(() => expect(f.success).toHaveBeenCalledWith("You're now shown as Ashford Golf Club's pro"));
    expect(f.success).toHaveBeenCalledTimes(1); expect(f.error).not.toHaveBeenCalled();
    expect(wasInvalidated(peopleKeys.public)).toBe(true); expect(wasInvalidated(['business-team', 'biz'])).toBe(true);
    await waitFor(() => expect(called('get_course_club_pros').length).toBeGreaterThan(1));
    expect(q('[data-pro-show-sheet]')).toBeNull();
  });
  it('a successful show invalidates my listings too, because the old ask may have been withdrawn', async () => {
    card(viewer()); fireEvent.click(cardSwitch());
    await waitFor(() => expect(f.success).toHaveBeenCalled());
    expect(wasInvalidated(peopleKeys.mine)).toBe(true); expect(wasInvalidated(peopleKeys.admin)).toBe(true);
  });
  it('on failure the switch returns to off, the error toast shows, and the reads still refresh', async () => {
    f.showError = { message: 'not_allowed' }; card(viewer()); fireEvent.click(cardSwitch());
    await waitFor(() => expect(f.error).toHaveBeenCalledWith('Something went wrong. Please try again.'));
    expect(cardSwitch().getAttribute('aria-checked')).toBe('false'); expect(f.success).not.toHaveBeenCalled();
    expect(q('[data-pro-show-sheet]')).toBeNull();
    expect(wasInvalidated(peopleKeys.public)).toBe(true); expect(wasInvalidated(['business-team', 'biz'])).toBe(true);
  });
  it('title_required opens the sheet instead of the toast', async () => {
    f.showError = { message: 'title_required' }; card(viewer()); fireEvent.click(cardSwitch());
    await waitFor(() => node('[data-pro-show-sheet]'));
    expect(f.error).not.toHaveBeenCalled(); expect(cardSwitch().getAttribute('aria-checked')).toBe('false');
  });
  it('7d: with no job title the switch opens the sheet, makes no call and stays off', async () => {
    card(viewer({ team_title: null })); fireEvent.click(cardSwitch());
    await waitFor(() => node('[data-pro-show-sheet]'));
    expect(called('show_me_as_club_pro')).toHaveLength(0);
    expect(cardSwitch().getAttribute('aria-checked')).toBe('false');
  });
  it('a second tap while the write is in flight does nothing', async () => {
    f.showHeld = true; card(viewer());
    fireEvent.click(cardSwitch()); fireEvent.click(cardSwitch());
    await waitFor(() => expect(called('show_me_as_club_pro')).toHaveLength(1));
    await Promise.resolve(); expect(called('show_me_as_club_pro')).toHaveLength(1);
  });
});

const sheet = (proKind = 'teaching_pro', courseShort: string | null = 'Ashford') => { const onClose = vi.fn(); mount(<ShowOnTeamSheet open onClose={onClose} businessId="biz" businessName="Ashford Golf Club" courseShort={courseShort} proKind={proKind} />); return onClose; };
const go = () => screen.getByRole('button', { name: 'Show me on the team' });
const roleInput = () => screen.getByRole('textbox', { name: 'Your role at the club' }) as HTMLInputElement;
describe('Brief 216 the sheet', () => {
  it('7d: heading, sub, label, placeholder and note read exactly', () => {
    sheet();
    expect(text('[data-pro-show-sheet] h2')).toBe('Show yourself on the team'); expect(text('.pc215-sheet-sub')).toBe('at Ashford Golf Club');
    expect(text('.pc215-label')).toBe('Your role at the club'); expect(roleInput().placeholder).toBe('e.g. Head Professional');
    expect(text('.pc215-note')).toBe("You'll show in Ashford Golf Club's Team section and on Ashford's course page, and your profile will say where you're the pro. Your role on the team and your access don't change. You can hide yourself again on the team page.");
  });
  it('the note drops the course clause when no course name is known', () => {
    sheet('teaching_pro', null);
    expect(text('.pc215-note')).toBe("You'll show in Ashford Golf Club's Team section, and your profile will say where you're the pro. Your role on the team and your access don't change. You can hide yourself again on the team page.");
  });
  it('the button is off until there is a role, and blank space does not count', () => {
    sheet(); expect(go()).toBeDisabled(); expect(go().hasAttribute('data-solid')).toBe(true);
    fireEvent.change(roleInput(), { target: { value: '   ' } }); expect(go()).toBeDisabled();
    fireEvent.change(roleInput(), { target: { value: 'Head Pro' } }); expect(go()).not.toBeDisabled();
  });
  it('7e: a chip fills the field, the field stays editable and maxLength is 40', () => {
    sheet(); expect([...document.querySelectorAll('.pc215-chip')].map(c => c.textContent)).toEqual(['Head Professional', 'PGA Professional', 'Teaching Professional', 'Assistant Professional']);
    fireEvent.click(screen.getByRole('button', { name: 'Teaching Professional' }));
    expect(roleInput().value).toBe('Teaching Professional'); expect(screen.getByRole('button', { name: 'Teaching Professional' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.change(roleInput(), { target: { value: 'Teaching Professional and Custom Fitter' } }); expect(roleInput().value).toBe('Teaching Professional and Custom Fitter');
    expect(roleInput().maxLength).toBe(40);
  });
  it('7f: a tour pro has "Touring Professional" preselected', () => {
    sheet('tour_pro'); expect([...document.querySelectorAll('.pc215-chip')].map(c => c.textContent)).toEqual(['Touring Professional']);
    expect(roleInput().value).toBe('Touring Professional'); expect(node('.pc215-chip').getAttribute('aria-pressed')).toBe('true'); expect(go()).not.toBeDisabled();
  });
  it('sending passes the trimmed title; success closes the sheet with the toast', async () => {
    const onClose = sheet(); fireEvent.change(roleInput(), { target: { value: '  Head Professional  ' } }); fireEvent.click(go());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(called('show_me_as_club_pro')[0][1]).toEqual({ p_business_id: 'biz', p_job_title: 'Head Professional' });
    expect(f.success).toHaveBeenCalledWith("You're now shown as Ashford Golf Club's pro"); expect(f.error).not.toHaveBeenCalled();
    expect(wasInvalidated(['business-team', 'biz'])).toBe(true);
  });
  it('7g: failure keeps the sheet and what they typed, shows the line and sets aria-invalid; typing clears it', async () => {
    f.showError = { message: 'title_too_long' }; const onClose = sheet(); fireEvent.change(roleInput(), { target: { value: 'Teaching Professional' } }); fireEvent.click(go());
    await waitFor(() => expect(text('[data-pro-show-line]')).toBe("Couldn't save that. Try again."));
    expect(onClose).not.toHaveBeenCalled(); expect(roleInput().value).toBe('Teaching Professional'); expect(roleInput().getAttribute('aria-invalid')).toBe('true');
    expect(f.error).not.toHaveBeenCalled(); expect(f.success).not.toHaveBeenCalled();
    fireEvent.change(roleInput(), { target: { value: 'Teaching Pro' } });
    expect(q('[data-pro-show-line]')).toBeNull(); expect(roleInput().hasAttribute('aria-invalid')).toBe(false);
  });
  it('a double tap sends once', async () => {
    f.showHeld = true; sheet(); fireEvent.change(roleInput(), { target: { value: 'Head Professional' } });
    fireEvent.click(go()); fireEvent.click(go());
    await waitFor(() => expect(called('show_me_as_club_pro')).toHaveLength(1));
    await waitFor(() => expect(go()).toBeDisabled()); fireEvent.click(go());
    expect(called('show_me_as_club_pro')).toHaveLength(1);
  });
  it('it uses the ask sheet\'s classes and is mounted once beside it', () => {
    const source = readFileSync('src/features/business/proClub/ShowOnTeamSheet.tsx', 'utf8');
    for (const name of ['BottomSheet', 'pc215-sheet', 'pc215-label', 'pc215-input', 'pc215-chips', 'pc215-note', 'pc215-btn']) expect(source).toContain(name);
    expect(readFileSync('src/features/business/proClub/ClubProViewerCard.tsx', 'utf8').match(/<ShowOnTeamSheet /g)).toHaveLength(1);
  });
});

const member = (id: string, role: BusinessRole, extra: Partial<BusinessMember> = {}): BusinessMember => ({ id, user_profile_id: id, role, created_at: '2026-03-03T10:00:00Z', is_public: true, job_title: 'Teaching Professional', user_profile: { id, display_name: `${id} Smith`, username: id, profile_photo_url: null }, ...extra } as BusinessMember);
const list = (team: BusinessMember[], proAtClub?: boolean) => mount(<TeamListSection businessId="biz" businessName="Ashford Golf Club" team={team} viewerRole="owner" viewerId="viewer" loading={false} failed={false} onRetry={() => {}} proAtClub={proAtClub} />);
const openMenu = (id: string) => { fireEvent.click(node(`[data-member-row="${id}"] [data-team-more]`)); return node('[data-team-menu]'); };
const visSub = () => q('[data-team-menu] [data-team-vis-sub]')?.getAttribute('data-team-vis-sub') ?? null;
describe('Brief 216 team page', () => {
  it('8b: the viewer\'s own hidden row with proAtClub says what switching on does', () => {
    list([member('viewer', 'owner', { is_public: false }), member('ed', 'editor')], true); openMenu('viewer');
    expect(visSub()).toBe('hiddenFromPro'); expect(node('[data-team-menu] [role="switch"]').getAttribute('aria-checked')).toBe('false');
  });
  it('8c: the viewer\'s own shown row with proAtClub says it also lists them as the pro', () => {
    list([member('viewer', 'owner'), member('ed', 'editor')], true); openMenu('viewer');
    expect(visSub()).toBe('shownAsPro'); expect(node('[data-team-menu] [role="switch"]').getAttribute('aria-checked')).toBe('true');
  });
  it('another member\'s row keeps today\'s lines', () => {
    list([member('viewer', 'owner'), member('ed', 'editor', { is_public: false }), member('ana', 'analyst')], true);
    openMenu('ed'); expect(visSub()).toBe('hiddenFrom');
    cleanup(); list([member('viewer', 'owner'), member('ana', 'analyst')], true); openMenu('ana'); expect(visSub()).toBeNull();
  });
  it('the viewer\'s row without proAtClub keeps today\'s lines', () => {
    list([member('viewer', 'owner', { is_public: false })]); openMenu('viewer'); expect(visSub()).toBe('hiddenFrom');
    cleanup(); list([member('viewer', 'owner')], false); openMenu('viewer'); expect(visSub()).toBeNull();
  });
  it('the two strings sit next to hiddenFrom in English, and hiddenFrom is unchanged', () => {
    const menu = JSON.parse(readFileSync('src/locales/en/common.json', 'utf8')).business.team.sectionTwo.menu;
    expect(menu.hiddenFrom).toBe("Hidden from {{business}}'s Team tab");
    expect(menu.hiddenFromPro).toBe("Hidden from {{business}}'s Team tab. Switch on to be listed as the club's pro.");
    expect(menu.shownAsPro).toBe("Also lists you as the club's pro.");
    const keys = Object.keys(menu); expect(keys.slice(keys.indexOf('hiddenFrom'), keys.indexOf('hiddenFrom') + 3)).toEqual(['hiddenFrom', 'hiddenFromPro', 'shownAsPro']);
  });
  it('the team page reads the pro standing only for a golf club and passes it down', () => {
    const page = readFileSync('src/pages/BusinessTeamPage.tsx', 'utf8');
    expect(page).toContain('useClubProAskState(businessId, !!business?.club_id)'); expect(page).toContain('proAtClub={proAsk.data?.is_pro === true}');
  });
  it('the team page visibility write invalidates the peopleKeys prefixes', async () => {
    list([member('viewer', 'owner', { is_public: false })], true); openMenu('viewer'); invalidated = [];
    fireEvent.click(node('[data-team-menu] [role="switch"]'));
    await waitFor(() => expect(called('set_member_public_visibility')).toHaveLength(1));
    expect(called('set_member_public_visibility')[0][1]).toEqual({ _business_id: 'biz', _member_user_id: 'viewer', _is_public: true });
    await waitFor(() => { for (const key of Object.values(peopleKeys)) expect(wasInvalidated(key)).toBe(true); });
    expect(wasInvalidated(['business-team', 'biz'])).toBe(true);
  });
  it('useSetMemberVisibility and useSetMemberJobTitle invalidate the peopleKeys prefixes on settle', async () => {
    for (const run of [
      (hooks: { vis: ReturnType<typeof useSetMemberVisibility>; title: ReturnType<typeof useSetMemberJobTitle> }) => hooks.vis.mutateAsync({ memberUserId: 'viewer', isPublic: true }),
      (hooks: { vis: ReturnType<typeof useSetMemberVisibility>; title: ReturnType<typeof useSetMemberJobTitle> }) => hooks.title.mutateAsync({ memberUserId: 'viewer', jobTitle: 'Head Professional' }),
    ]) {
      const client = new QueryClient(); clients.push(client); const seen: unknown[] = [];
      vi.spyOn(client, 'invalidateQueries').mockImplementation((async (filters: { queryKey?: unknown[] }) => { seen.push(JSON.stringify(filters?.queryKey)); }) as any);
      const { result } = renderHook(() => ({ vis: useSetMemberVisibility('biz'), title: useSetMemberJobTitle('biz') }), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
      await act(async () => { await run(result.current); });
      for (const key of Object.values(peopleKeys)) expect(seen).toContain(JSON.stringify(key));
      expect(seen).toContain(JSON.stringify(['business-team', 'biz']));
    }
  });
});

describe('Brief 216 renders nothing (8d)', () => {
  const none = async () => { section(); await waitFor(() => expect(called('get_course_club_pros').length).toBeGreaterThan(0)); await act(async () => { await Promise.resolve(); }); expect(q('[data-pro-card]')).toBeNull(); };
  it('a non-pro on the team', async () => { f.course = payload({ viewer: viewer({ is_pro: false, pro_kind: null, can_show: false }) }); await none(); });
  it('a pro already shown on the team', async () => { f.course = payload({ viewer: viewer({ team_shown: true, can_show: false }) }); await none(); });
  it('a guest', async () => { f.user = null; f.course = payload({ viewer: null }); await none(); });
  it('a read error', async () => { f.courseError = true; await none(); expect(q('[data-course-pros]')).toBeNull(); });
  it('while the read is loading', async () => { f.courseHeld = true; await none(); expect(q('[data-course-pros]')).toBeNull(); });
  it('a team member never gets the waiting or declined card: their listing is null', () => {
    expect(clubProCardKind(viewer({ can_show: false, team_shown: true }))).toBeNull();
  });
});
