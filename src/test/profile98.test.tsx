import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  heroKicker, glassLines, heroTiles, formTitle, topTenLede, homeTileCaptions,
  profileTabs, resolveProfileTab, otherMembersLabel,
} from '@/lib/profile/profile98Rules';

const h = vi.hoisted(() => ({
  actor: 'personal' as 'personal' | 'business',
  friendship: 'none' as 'none' | 'request_sent' | 'request_received' | 'friends' | 'blocked' | 'declined',
  isPublic: true,
  coach: { data: null as null | { name: string }, isSuccess: true, isError: false },
  hero: null as null | { coachLine?: React.ReactNode },
}));

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn().mockResolvedValue({ data: [], error: null }), from: () => {
  const query = { select: () => query, eq: () => query, maybeSingle: async () => ({ data: { id: 'owner', deleted_at: null }, error: null }) };
  return query;
} } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer', is_anonymous: false }, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: h.actor, id: h.actor === 'business' ? 'biz' : 'viewer' } }) }));
vi.mock('@/hooks/useUserProfile.tsx', () => ({ useUserProfile: () => ({ data: { id: 'owner', username: 'ellie', display_name: 'Ellie Example', user_type: 'personal', is_public: h.isPublic, websites: [] }, isLoading: false, isError: false }) }));
vi.mock('@/components/friend-sheet/FriendSheetProvider', () => ({ useOpenFriendSheet: () => ({ open: vi.fn() }) }));
vi.mock('@/components/friend-sheet/useMemberTapResolver', () => ({ useMemberTapResolver: () => ({ resolve: vi.fn() }) }));
vi.mock('@/hooks/useHeaderVisibility', () => ({ useHideHeader: () => {} }));
vi.mock('@/hooks/usePersonalPostsCount', () => ({ usePersonalPostsCount: () => ({ data: 0, isFetched: true, isError: false }) }));
vi.mock('@/hooks/usePersonalReviewsCount', () => ({ usePersonalReviewsCount: () => ({ data: 0, isFetched: true, isError: false }) }));
vi.mock('@/hooks/useProfileAchievements', () => ({ useProfileAchievements: () => ({ data: [], isLoading: false }) }));
vi.mock('@/hooks/useToggleFollow', () => ({ useToggleFollow: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/hooks/useFollowState', () => ({ useFollowState: () => ({ isFollowing: false }) }));
vi.mock('@/hooks/messaging/useStartConversation', () => ({ useStartConversation: () => ({ start: vi.fn(), isStarting: false }) }));
vi.mock('@/hooks/useFriendship', () => ({ useFriendship: () => ({ status: h.friendship, isUpdating: false, sendRequest: vi.fn(), cancelRequest: vi.fn(), acceptRequest: vi.fn(), declineRequest: vi.fn(), unfriend: vi.fn() }) }));
vi.mock('@/hooks/useSocialCounts', () => ({ useSocialCounts: () => ({ data: { friends: 2, followers: 3 }, isFetched: true, isError: false }) }));
vi.mock('@/hooks/useRealtimeSocialCounts', () => ({ useRealtimeSocialCounts: () => {} }));
vi.mock('@/hooks/useBlockActions', () => ({ useBlockActions: () => ({ blockUser: vi.fn() }) }));
vi.mock('@/hooks/useMyBusinesses', () => ({ useMyBusinesses: () => ({ data: [] }) }));
vi.mock('@/hooks/useUserCourseSummary', () => ({ useUserCourseSummary: () => ({ totalCoursesPlayed: 0, isCoursesError: false }) }));
vi.mock('@/hooks/profile/useMemberRoundTotal', () => ({ useMemberRoundTotal: () => ({ total: 0, state: 'ok' }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useHandicapTrend: () => ({ data: null }), useHandicapHistory: () => ({ data: [] }) }));
vi.mock('@/hooks/useHandicapTrend12mo', () => ({ useHandicapTrend12mo: () => ({ delta: null, direction: 'flat' }) }));
vi.mock('@/lib/whs/useHandicapChipState', () => ({ useHandicapChipState: () => ({ settled: true, linked: false, connected: false, trend: null, connection: null }) }));
vi.mock('@/lib/whs/usePercentile', () => ({ useHandicapPercentile: () => ({ data: null }) }));
vi.mock('@/components/profile/rounds/useProfileRounds', () => ({ useProfileRoundsCount: () => ({ data: 0 }), useProfileRounds: () => ({ data: [], isSuccess: true }), isFullEighteen: () => false }));
vi.mock('@/components/profile/hooks/useProfileClubs', () => ({ useProfileClubs: () => ({ homeClub: null, secondaryClubs: [], isLoading: false }) }));
vi.mock('@/components/profile/hooks/useClubCoverPhoto', () => ({ useClubCoverPhoto: () => ({ coverPhoto: null, isLoading: false }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
vi.mock('@/features/amateur-ranking/useAmateurMembers', () => ({ useAmateurMembers: () => ({ members: new Map() }) }));
vi.mock('@/features/amateur-ranking/useAmateurRanking', () => ({ useAmateurSummary: () => ({ data: null, isSuccess: true, isPending: false }), useAmateurHistory: () => ({ data: [], isSuccess: true }) }));
vi.mock('@/features/pro-verification/useVerifiedMembers', () => ({ useVerifiedMembers: () => ({ members: new Map() }) }));
vi.mock('@/features/creator/profileCreator', async (original) => ({ ...await original<typeof import('@/features/creator/profileCreator')>(), useProfileCreator: () => ({ isSuccess: true, isPending: false, data: { is_creator: false } }) }));
vi.mock('@/features/coach/BusinessCoachCards', () => ({ CoachProfileLine: () => null }));
vi.mock('@/features/coach/hooks', () => ({ useMemberCoach: () => h.coach }));
vi.mock('@/components/profile/hero/ProfileHero', () => ({ ProfileHero: (props: { coachLine?: React.ReactNode; actionsRow?: React.ReactNode; displayName: string }) => { h.hero = props; return <><button type="button">{props.displayName}</button>{props.actionsRow}</>; } }));
vi.mock('@/components/profile/overview/ProfileOverviewTab', () => ({ ProfileOverviewTab: () => null }));
vi.mock('@/components/shared/AvatarLightbox', () => ({ AvatarLightbox: () => null }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/components/common/ScrollToTopGlass', () => ({ default: () => null }));
vi.mock('@/components/posts-tab/PostsTabContent', () => ({ default: () => null }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));

import ProfilePageV2, { ProfileTabSwitcher } from '@/pages/ProfilePageV2';

const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>;
const mountPage = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/profile/ellie']}><Routes><Route path="/profile/:username" element={<ProfilePageV2 />} /></Routes></MemoryRouter></QueryClientProvider>);
beforeEach(() => {
  h.actor = 'personal';
  h.friendship = 'none';
  h.isPublic = true;
  h.coach = { data: null, isSuccess: true, isError: false };
  h.hero = null;
});
afterEach(cleanup);

describe('Brief 98 pure rules', () => {
  it('pluralises one other member', () => { expect(otherMembersLabel(1)).toBe('1 other member on clbhouz'); });
  it('pluralises two other members', () => { expect(otherMembersLabel(2)).toBe('2 other members on clbhouz'); });
  it('1 heroKicker joins parts, handles each alone, neither, and the own add case', () => {
    expect(heroKicker({ homeClubName: 'Sundridge Park', location: 'Kent' })).toBe('Sundridge Park · Kent');
    expect(heroKicker({ homeClubName: 'Sundridge Park' })).toBe('Sundridge Park');
    expect(heroKicker({ location: 'Kent' })).toBe('Kent');
    expect(heroKicker({})).toBeNull();
    expect(heroKicker({ location: 'Kent', isSelf: true })).toBe('+ Add your home club');
  });

  it('2 glassLines uses own up/down/flat wording, the real span and plus formatting', () => {
    expect(glassLines({ isSelf: true, shortDelta: 0.4, shortDirection: 'up', shortSpan: '90 days', longDelta: -1, longDirection: 'down', lowestIndex: -1.2 }).line).toBe('▲ 0.4 in 90 days');
    expect(glassLines({ isSelf: true, shortDelta: -0.4, shortDirection: 'down', shortSpan: '43 days' }).line).toBe('▼ 0.4 in 43 days');
    expect(glassLines({ isSelf: true, shortDelta: 0, shortDirection: 'flat' }).line).toBe('No change in 90 days');
    expect(glassLines({ isSelf: true, shortDelta: 0, shortDirection: 'flat', lowestIndex: -1.2 }).subline).toBe('low +1.2');
  });

  it('2 glassLines visitor wording and missing 12-month data drop clauses', () => {
    expect(glassLines({ isSelf: false, longDelta: -1, longDirection: 'down', shortDelta: 0.4, shortDirection: 'up', lowestIndex: 1.2 })).toMatchObject({ line: '▼ 1.0 over 12 months', subline: 'Up 0.4 in 90 days · low 1.2' });
    expect(glassLines({ isSelf: false, longDelta: null, shortDelta: -0.4, shortDirection: 'down' })).toMatchObject({ line: null, subline: 'Down 0.4 in 90 days' });
  });

  const rounds = [80, 82, 84, 86].map((gross_score, i) => ({ play_date: `2026-11-0${i + 1}`, gross_score, fullEighteen: true, course_name: `Course ${i}` }));
  it('3 heroTiles covers own percentile and LOW fallback', () => {
    expect(heroTiles({ showIndex: true, isSelf: true, rounds, currentYear: 2026, lowestIndex: 1.2, percentile: { available: true, percentile_top: 4, cohort: 'men' } }).map((tile) => tile.id)).toEqual(['rounds', 'average', 'percentile']);
    expect(heroTiles({ showIndex: true, isSelf: true, rounds, currentYear: 2026, lowestIndex: 1.2 })[2]).toMatchObject({ id: 'low', value: '1.2' });
  });

  it('3 heroTiles covers signed visitor gap and BEST after too few full rounds', () => {
    expect(heroTiles({ showIndex: true, isSelf: false, rounds, currentYear: 2026, memberIndex: 1.9, viewerIndex: 3.3 })[2]).toMatchObject({ id: 'versus', value: '−1.4', captionViewerIndex: '3.3' });
    const few = heroTiles({ showIndex: true, isSelf: false, rounds: rounds.slice(0, 2), currentYear: 2026, lowestIndex: 1.2 });
    expect(few.map((tile) => tile.id)).toEqual(['rounds', 'low', 'best']);
    expect(few[2].value).toBe('80');
  });

  it('3 heroTiles hidden index uses counts and unsettled dashes, never invented zeros', () => {
    const tiles = heroTiles({ showIndex: false, isSelf: false, currentYear: 2026, postsCount: null, playedCount: 0, ratedCount: 4, postsSettled: false, playedSettled: true, ratedSettled: true } as never);
    expect(tiles.map((tile) => [tile.label, tile.value])).toEqual([['POSTS', '—'], ['PLAYED', '0'], ['RATED', '4']]);
  });

  it('4 formTitle covers lowest, visitor verdict, up/down/steady and both voices', () => {
    expect(formTitle({ isSelf: true, firstName: 'Ben', currentIndex: 1.2, lowestIndex: 1.2, historyMonths: 8 })).toBe('Your lowest index in 8 months');
    expect(formTitle({ isSelf: false, firstName: 'Ben', gender: 'male', longDelta: -1, longDirection: 'down' })).toBe('Ben has taken 1.0 off his index this year');
    expect(formTitle({ isSelf: true, firstName: 'Ben', shortDelta: 0.4, shortDirection: 'up' })).toBe('Up 0.4 in the last 90 days');
    expect(formTitle({ isSelf: false, firstName: 'Ben', shortDelta: -0.4, shortDirection: 'down' })).toBe('Ben is down 0.4 in the last 90 days');
    expect(formTitle({ isSelf: true, firstName: 'Ben', shortDelta: 0, shortDirection: 'flat' })).toBe('Steady over the last 90 days');
  });

  it('5 topTenLede applies the nation threshold, rated average and visitor played clause', () => {
    const courses = [
      { sub_country: 'England', golfers_score: 9 }, { sub_country: 'England', golfers_score: 8 },
      { sub_country: 'England', golfers_score: null }, { sub_country: 'Scotland', golfers_score: 10 },
    ];
    expect(topTenLede({ courses, isSelf: true } as never)).toEqual(['Three of your ten are in England.', 'Golfers rate the ten 9.0 on average.']);
    expect(topTenLede({ courses: courses.slice(0, 2), isSelf: false, pronoun: 'his', viewerPlayedCount: 0, viewerPlayedSettled: true } as never)).toEqual(['Golfers rate the ten 8.5 on average.']);
    expect(topTenLede({ courses, isSelf: false, pronoun: 'his', viewerPlayedCount: 4, viewerPlayedSettled: true } as never).at(-1)).toBe('You have played four of them.');
  });

  it('6 homeTileCaptions covers single/multi course and better/worse/same, including the floor', () => {
    expect(homeTileCaptions({ multiCourse: false, bestDate: '2 Aug', vsAway: -0.2, showVsAway: true })).toEqual({ best: '2 Aug', vsAway: 'Better at home' });
    expect(homeTileCaptions({ multiCourse: true, roundsByCourse: [{ label: 'East', count: 128 }, { label: 'West', count: 67 }], bestCourseLabel: 'West', bestDate: '2 Aug', vsAway: 0.3, showVsAway: true })).toEqual({ rounds: '128 East · 67 West', best: 'West · 2 Aug', vsAway: 'Worse at home' });
    expect(homeTileCaptions({ multiCourse: false, vsAway: 0, showVsAway: true }).vsAway).toBe('Same at home');
    expect(homeTileCaptions({ multiCourse: false, vsAway: -2, showVsAway: false }).vsAway).toBeUndefined();
  });

  it('7 profileTabs and resolveProfileTab preserve creator, legacy, deep-link and tour-pro rules', () => {
    expect(profileTabs({ showRounds: true, showHandicap: true }).map((tab) => tab.id)).toEqual(['overview', 'activity', 'courses', 'rounds', 'handicap']);
    expect(profileTabs({ isCreator: true, showRounds: true, showHandicap: true }).map((tab) => tab.id).slice(0, 2)).toEqual(['videos', 'overview']);
    expect(profileTabs({ isTourPro: true }).some((tab) => tab.id === 'overview')).toBe(false);
    expect(resolveProfileTab({ tab: null })).toBe('overview');
    expect(resolveProfileTab({ tab: 'activity' })).toBe('activity');
    expect(resolveProfileTab({ tab: 'courses', hasTopTenComment: true })).toBe('overview');
    expect(resolveProfileTab({ tab: null, isCreator: true })).toBe('videos');
  });
});

describe('Brief 98 rendering', () => {
  it('8 visitor actions include the menu with Report and Block', async () => {
    mountPage();
    expect(await screen.findByRole('button', { name: 'Add friend' })).toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: 'Profile options' });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(await screen.findByRole('menuitem', { name: 'Report' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Block' })).toBeInTheDocument();
  });

  it('8 business viewer gets Follow, Message and the menu; blocked gets no action row', async () => {
    h.actor = 'business';
    const view = mountPage();
    expect(await screen.findByRole('button', { name: 'Follow' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send message' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Profile options' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add friend' })).toBeNull();
    view.unmount();
    h.friendship = 'blocked';
    const blocked = mountPage();
    await screen.findByRole('button', { name: 'Ellie Example' });
    expect(blocked.container.querySelector('[data-pf98-actions]')).toBeNull();
  });

  it('9 a locked friends-only profile shows the lock card and no switcher', async () => {
    h.isPublic = false;
    const view = mountPage();
    await waitFor(() => expect(view.container.querySelector('[data-private-profile-gate]')).not.toBeNull());
    expect(view.container.querySelector('[data-pf98-switcher]')).toBeNull();
  });

  it('10 six tabs scroll and five use equal columns', () => {
    const tabs = ['Overview', 'Posts', 'Courses', 'Rounds', 'Handicap'].map((label, i) => ({ id: String(i), label }));
    const five = render(<ProfileTabSwitcher tabs={tabs} active="0" onChange={() => {}} />);
    expect(five.container.querySelector('[data-pf98-switcher="equal"]')).toHaveStyle({ gridTemplateColumns: 'repeat(5,minmax(0,1fr))' });
    five.unmount();
    const six = render(<ProfileTabSwitcher tabs={[...tabs, { id: '5', label: 'Videos' }]} active="0" onChange={() => {}} />);
    expect(six.container.querySelector('[data-pf98-switcher="scroll"]')).not.toBeNull();
  });

  it('12 omits coachLine when the coach query resolves null', async () => {
    mountPage();
    await waitFor(() => expect(h.hero).not.toBeNull());
    expect(h.hero?.coachLine).toBeUndefined();
  });

  it('12 passes a coachLine node when the coach query resolves a coach', async () => {
    h.coach = { data: { name: 'Kestrel Golf' }, isSuccess: true, isError: false };
    mountPage();
    await waitFor(() => expect(h.hero?.coachLine).toBeTruthy());
    expect(React.isValidElement(h.hero?.coachLine)).toBe(true);
  });

  it('12 removes the CSS-only coach-shell display gates', () => {
    const css = readFileSync('src/components/profile/overview/profile98.css', 'utf8');
    expect(css).not.toMatch(/\.pf98-coach-shell\s*\{[^}]*display\s*:\s*none/i);
    expect(css).not.toContain(':has(.coach-profile-line)');
  });

  it('11 source guards retain the shared sections and remove the old hero form strip', () => {
    const overview = readFileSync('src/components/profile/overview/ProfileOverviewTab.tsx', 'utf8');
    const hero = readFileSync('src/components/profile/hero/ProfileHero.tsx', 'utf8');
    expect(overview).toContain('<ProfileTopTenRail');
    expect(overview).toContain('<ClubsCard');
    expect(hero).not.toContain('HeroHandicapDisplay');
    expect(hero).not.toContain('profile-form-rail');
  });
});
