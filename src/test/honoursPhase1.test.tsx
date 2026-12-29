/** Brief 224 — Honours Phase 1, Stage A. The old achievement system leaves the
 * app and the evaluator; crowns, round awards and rate-a-course prompts stay.
 * (a)-(h) follow the brief's section 13.8; the last block holds the server
 * list equal to the client's. */
import React from 'react';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ActivityPageV2 } from '@/features/activity-v2/ActivityPageV2';
import { ActivityBurstRow } from '@/features/activity-v2/components/ActivityBurstRow';
import { burstSegments, crownBurstLine, londonDay } from '@/features/activity-v2/activityFoldRules';
import { RETIRED_ACTIVITY_KINDS, withoutRetiredActivity } from '@/features/activity-v2/retiredActivityKinds';
import { CROWN_NOTIF_TYPES } from '@/features/activity-v2/components/ledgerKinds';
import { CATEGORIES } from '@/lib/notifications/notificationCategories';
import { BottomNavigationProvider } from '@/contexts/BottomNavigationContext';
import { RETIRED_NOTIF_TYPES } from '../../supabase/functions/_shared/retiredNotifTypes';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const f = vi.hoisted(() => ({ filters: [] as unknown[] }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'viewer' } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/hooks/useUnreadNotifications', () => ({ useUnreadNotifications: () => ({ unreadCount: 0 }) }));
vi.mock('@/features/activity-v2/hooks/useActivityFeedV2', () => ({ useActivityFeedV2: (filter: unknown) => { f.filters.push(filter); return { data: { pages: [[]] }, isLoading: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn() }; } }));
vi.mock('@/features/activity-v2/hooks/useActivityRoundSummaries', () => ({ useActivityRoundPages: () => new Map(), activityRoundId: () => null }));
vi.mock('@/features/activity-v2/components/FriendRequestsRail', () => ({ FriendRequestsRail: () => null }));
vi.mock('@/features/social-suggestions/SuggestedGolfersBlock', () => ({ SuggestedGolfersBlock: () => null }));
vi.mock('@/features/social-suggestions/NobodySawThatRound', () => ({ NobodySawThatRound: () => null }));
vi.mock('@/features/activity-v2/components/FeaturedMomentCard', () => ({ FeaturedMomentCard: () => null, pickFeaturedRow: () => null }));
vi.mock('@/features/activity-v2/components/ActivityActionsSheet', () => ({ ActivityActionsSheet: () => null }));
vi.mock('@/features/search-v2/hooks/useCourseThumbnails', () => ({ useCourseThumbnails: () => new Map() }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = { then: (resolve: (v: unknown) => void) => resolve({ data: [], error: null }) };
  for (const name of ['select', 'update', 'eq', 'neq', 'lte', 'or', 'not', 'in']) chain[name] = () => chain;
  return { supabase: { from: () => chain, rpc: () => Promise.resolve({ data: [], error: null }) } };
});

const original = window.IntersectionObserver;
beforeEach(() => {
  f.filters = [];
  window.IntersectionObserver = class { observe() {} disconnect() {} unobserve() {} } as unknown as typeof IntersectionObserver;
});
afterEach(() => { cleanup(); window.IntersectionObserver = original; });

function mount(entry = '/notificationmessages') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<MemoryRouter initialEntries={[entry]}><QueryClientProvider client={qc}><BottomNavigationProvider><Routes><Route path="/notificationmessages" element={<ActivityPageV2 />} /></Routes></BottomNavigationProvider></QueryClientProvider></MemoryRouter>);
}
const inPlace = () => document.querySelector<HTMLElement>('[data-activity-chips="in-place"]') as HTMLElement;
const dockTabs = () => Array.from(document.querySelectorAll<HTMLElement>('[data-activity-chips="docked"] [role="tab"]'));

const COURSE = 'course-1';
let seq = 0;
function crown(notif_type: string, over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 {
  seq += 1;
  return {
    notif_id: `n${seq}`, notif_type, created_at: '2026-12-19T10:00:00Z', is_read: true, message: null, title: null,
    entity_id: COURSE, entity_type: 'course', data: { course_id: COURSE, course_name: 'The Addington' },
    actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'personal', actor_route_id: null,
    liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null,
    ...over,
  } as ActivityFeedRowV2;
}
const kinds = (rows: ActivityFeedRowV2[]) => burstSegments(rows).map((s) => (s.kind === 'burst' ? `${s.burst}:${s.rows.length}` : s.kind));

describe('Brief 224 (a) Activity chips', () => {
  it('the chip row shows All, New, Mentions, Friends only', () => {
    mount();
    expect(within(inPlace()).getAllByRole('button').map((b) => b.textContent)).toEqual(['All', 'New', 'Mentions', 'Friends']);
    expect(dockTabs().map((t) => t.textContent)).toEqual(['All', 'New', 'Mentions', 'Friends']);
    expect(screen.queryByText('Records')).toBeNull();
  });
});

describe('Brief 224 (b) the old Records link', () => {
  it('?filter=crowns opens All and never asks the server for crowns', () => {
    mount('/notificationmessages?filter=crowns');
    expect(dockTabs().find((t) => t.getAttribute('aria-selected') === 'true')?.textContent).toBe('All');
    expect(f.filters.length).toBeGreaterThan(0);
    expect(f.filters.every((x) => x === null)).toBe(true);
  });
  it('a filter that still names a chip is honoured', () => {
    mount('/notificationmessages?filter=friends');
    expect(dockTabs().find((t) => t.getAttribute('aria-selected') === 'true')?.textContent).toBe('Friends');
  });
});

describe('Brief 224 (c) crown changes from one round fold into one row', () => {
  it('three crown rows at one course on one day fold, with the count line', () => {
    const rows = [crown('legend_earned'), crown('legend_earned'), crown('legend_lost')];
    const segs = burstSegments(rows);
    expect(segs).toHaveLength(1);
    const seg = segs[0];
    if (seg.kind !== 'burst') throw new Error('expected a burst');
    expect(seg.burst).toBe('crowns');
    const { container } = render(<ActivityBurstRow burst="crowns" rows={seg.rows} onOpen={() => {}} />);
    expect(container.querySelector('[data-activity-sentence]')?.textContent).toBe('3 crown changes at The Addington');
    expect(container.querySelector('[data-crown-burst-line]')?.textContent).toBe('You took 2 and lost 1');
    expect(container.querySelector('[data-burst="crowns"]')).not.toBeNull();
  });
  it('took counts legend_earned and crown_taken; lost counts legend_lost and crown_lost; a zero side is left out', () => {
    expect(crownBurstLine([crown('legend_earned'), crown('crown_taken'), crown('legend_lost'), crown('crown_lost')])).toBe('You took 2 and lost 2');
    expect(crownBurstLine([crown('legend_earned'), crown('crown_taken'), crown('legend_earned')])).toBe('You took 3');
    expect(crownBurstLine([crown('legend_lost'), crown('crown_lost')])).toBe('You lost 2');
  });
  it('two rows at two different courses stay two rows', () => {
    expect(kinds([crown('legend_earned'), crown('legend_lost', { entity_id: 'course-2', data: { course_id: 'course-2', course_name: 'Walton Heath' } })])).toEqual(['row', 'row']);
  });
  it('two rows at one course on different days stay two rows', () => {
    expect(kinds([crown('legend_earned', { created_at: '2026-12-20T10:00:00Z' }), crown('legend_lost', { created_at: '2026-12-19T10:00:00Z' })])).toEqual(['row', 'row']);
  });
  it('the day is the Europe/London day, not the UTC day', () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in London.
    expect(londonDay('2026-06-30T23:30:00Z')).toBe('2026-07-01');
    expect(kinds([crown('legend_earned', { created_at: '2026-07-01T09:00:00Z' }), crown('legend_lost', { created_at: '2026-06-30T23:30:00Z' })])).toEqual(['crowns:2']);
    expect(kinds([crown('legend_earned', { created_at: '2026-06-30T23:30:00Z' }), crown('legend_lost', { created_at: '2026-06-30T22:30:00Z' })])).toEqual(['row', 'row']);
  });
  it('one row renders unfolded', () => {
    expect(kinds([crown('legend_earned')])).toEqual(['row']);
  });
  it('two crown rows fold, while reviews and follows still need three', () => {
    expect(kinds([crown('crown_taken'), crown('crown_lost')])).toEqual(['crowns:2']);
    expect(kinds([crown('follow', { entity_id: null, data: null }), crown('follow', { entity_id: null, data: null })])).toEqual(['row', 'row']);
  });
  it('folding is off where bursts are off (Mentions)', () => {
    const rows = [crown('legend_earned'), crown('legend_lost')];
    expect(burstSegments(rows, false).map((s) => s.kind)).toEqual(['row', 'row']);
  });
  const counted = (notif_type: string, record_count: unknown) => crown(notif_type, { data: { course_id: COURSE, course_name: 'The Addington', record_count } });
  it('a legend_earned row with record_count 3 plus a legend_lost row reads 4 crown changes, took 3 and lost 1 (Brief 224b)', () => {
    const segs = burstSegments([counted('legend_earned', 3), crown('legend_lost')]);
    expect(segs).toHaveLength(1);
    const seg = segs[0];
    if (seg.kind !== 'burst') throw new Error('expected a burst');
    const { container } = render(<ActivityBurstRow burst="crowns" rows={seg.rows} onOpen={() => {}} />);
    expect(container.querySelector('[data-activity-sentence]')?.textContent).toBe('4 crown changes at The Addington');
    expect(container.querySelector('[data-crown-burst-line]')?.textContent).toBe('You took 3 and lost 1');
  });
  it('a missing or zero record_count counts as 1 (Brief 224b)', () => {
    const rows = [counted('legend_earned', 0), crown('crown_taken'), counted('legend_lost', undefined)];
    expect(crownBurstLine(rows)).toBe('You took 2 and lost 1');
    const { container } = render(<ActivityBurstRow burst="crowns" rows={rows} onOpen={() => {}} />);
    expect(container.querySelector('[data-activity-sentence]')?.textContent).toBe('3 crown changes at The Addington');
  });
  it('a lone row with record_count 3 is not folded (Brief 224b)', () => {
    expect(kinds([counted('legend_earned', 3)])).toEqual(['row']);
  });
});

describe('Brief 224 (d) unread', () => {
  it('the folded crown row is unread if any child is unread', () => {
    const rows = [crown('legend_earned'), crown('legend_lost', { is_read: false })];
    const unread = render(<ActivityBurstRow burst="crowns" rows={rows} onOpen={() => {}} />);
    expect(unread.container.querySelector('[data-testid="activity-burst-row"]')?.classList.contains('activity-unread')).toBe(true);
    unread.unmount();
    const read = render(<ActivityBurstRow burst="crowns" rows={[crown('legend_earned'), crown('legend_lost')]} onOpen={() => {}} />);
    expect(read.container.querySelector('[data-testid="activity-burst-row"]')?.classList.contains('activity-unread')).toBe(false);
  });
});

describe('Brief 224 (e) retired kinds', () => {
  const RETIRED = ['badge_earned', 'level_up', 'level_near', 'streak_at_risk', 'streak_broken', 'streak_freeze_applied', 'status_at_risk', 'status_reclaimed', 'rival_played'];
  it('the retired list is exactly the nine named types', () => {
    expect([...RETIRED_ACTIVITY_KINDS].sort()).toEqual([...RETIRED].sort());
  });
  it('every retired type is dropped; crown, award and rate-a-course rows are kept', () => {
    const kept = ['legend_earned', 'legend_lost', 'crown_taken', 'crown_lost', 'award_earned', 'rate_course_prompt'];
    const out = withoutRetiredActivity([...RETIRED, ...kept].map((t) => crown(t)));
    expect(out.map((r) => r.notif_type)).toEqual(kept);
  });
  it('the crown family is the four crown types', () => {
    expect([...CROWN_NOTIF_TYPES]).toEqual(['legend_earned', 'legend_lost', 'crown_taken', 'crown_lost']);
  });
});

describe('Brief 224 (f) notification settings', () => {
  it('the gamification category holds exactly the six types, under its new name', () => {
    expect(CATEGORIES.find((c) => c.key === 'gamification')).toEqual({
      key: 'gamification', label: 'Crowns, records and honours', sub: 'Honours, crowns, course records and rate-a-course prompts',
      types: ['legend_earned', 'legend_lost', 'crown_taken', 'crown_lost', 'rate_course_prompt', 'rate_played_course', 'honour_earned',
        'status_earned', 'status_risk', 'friend_status_top1', 'title_entered', 'title_lead', 'title_lost_lead', 'title_won', 'friend_title_won',
        /* Brief 271 */ 'top100_target', 'top100_stamp'],
    });
  });
});

describe('Brief 224 (g) nothing imports the removed folders', () => {
  it('no file under src imports components/achievements, components/season, gam/streaks or gam/launch', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { walk(path); continue; }
        if (!/\.(ts|tsx)$/.test(name) || path.endsWith('honoursPhase1.test.tsx')) continue;
        const src = readFileSync(path, 'utf8');
        if (/(?:from|import\(|mock\()\s*['"][^'"]*(?:components\/achievements|components\/season|gam\/streaks|gam\/launch)(?:\/[^'"]*)?['"]/.test(src)) offenders.push(path);
      }
    };
    walk('src');
    expect(offenders).toEqual([]);
  });
  it('no file under src imports a hook deleted by Brief 224b, and the Tour Hub season recap is still there', () => {
    const DELETED = ['src/hooks/useSeasonRecap.ts', 'src/hooks/useSeasonWrap.ts', 'src/hooks/gam/useUnseenLevelUps.ts', 'src/hooks/useAchievementToasts.ts', 'src/hooks/useUserAchievements.ts', 'src/hooks/gam/useUserAchievements.ts', 'src/config/achievementTaglines.ts'];
    for (const path of DELETED) expect(existsSync(path), path).toBe(false);
    expect(existsSync('src/features/tourhub/components/overview-v3/useSeasonRecap.ts')).toBe(true);
    // Any specifier ending in one of the unique names, plus hooks/useSeasonRecap
    // (the Tour Hub file of the same name lives under overview-v3 and stays).
    const SPEC = /(?:from|import\(|mock\()\s*['"]([^'"]+)['"]/g;
    const UNIQUE = /(?:^|\/)(?:useSeasonWrap|useUnseenLevelUps|useAchievementToasts|useUserAchievements|achievementTaglines)$/;
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { walk(path); continue; }
        if (!/\.(ts|tsx)$/.test(name) || path.endsWith('honoursPhase1.test.tsx')) continue;
        const inHooks = dir === join('src', 'hooks');
        for (const m of readFileSync(path, 'utf8').matchAll(SPEC)) {
          const spec = m[1];
          if (UNIQUE.test(spec) || /(?:^|\/)hooks\/useSeasonRecap$/.test(spec) || (inHooks && spec === './useSeasonRecap')) offenders.push(`${path} -> ${spec}`);
        }
      }
    };
    walk('src');
    expect(offenders).toEqual([]);
  });
});

describe('Brief 224 (h) the evaluator', () => {
  const src = readFileSync('supabase/functions/gam-evaluator/index.ts', 'utf8');
  const body = (name: string) => {
    const start = src.indexOf(`async function ${name}(`);
    expect(start).toBeGreaterThan(-1);
    return src.slice(start, src.indexOf('\n}\n', start));
  };
  const REMOVED = ['applyBadges', 'applyStatusTransitions', 'applyStreaks', 'applyRivalryResults', 'evaluateSeasonMedal', 'deriveStreaks', 'recomputeSeasonsPlayed', 'recomputeLegendTitles', 'recomputeAllLegendTitles', 'rebuildDerivedStreaks', 'evaluateCounterBadge', 'upsertBadgeEarned', 'upsertBadgeTiered'];
  it('no removed function is defined or called anywhere in the evaluator', () => {
    for (const name of REMOVED) expect(src.includes(`${name}(`), name).toBe(false);
  });
  it('processSingle keeps its steps in order', () => {
    const single = body('processSingle');
    const order = ['computeRoundStats(', '.from("gam_round_stats")', 'recordFeatRarity(', 'applyMilestones(', 'recomputeTop100Milestones(', 'recomputeTravelMilestones(', 'maybeEmitRateCoursePrompt(', 'applyCourseLegends(', 'applyUnitAwards(', 'await markDone(whsScoreId);\n\n  const ms'];
    const at = order.map((step) => single.indexOf(step));
    for (const i of at) expect(i).toBeGreaterThan(-1);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it('processTop100Only recomputes the two milestone sets and returns { earned: [] }', () => {
    const top = body('processTop100Only');
    expect(top).toContain('await recomputeTop100Milestones(userId);');
    expect(top).toContain('await recomputeTravelMilestones(userId);');
    expect(top).toContain('return { earned: [] };');
    expect(top).not.toContain('gam_badge_catalogue');
  });
  it('the two retired admin modes answer 410 retired', () => {
    expect(src).toMatch(/body\?\.action === "rebuild_derived_streaks" \|\| body\?\.action === "recompute_legend_titles"\) \{\s*return json\(\{ error: 'retired' \}, 410\);/);
  });
  it('crowns, round awards and the reset call are still there', () => {
    for (const kept of ['async function recomputeLegend(', 'async function maybeEmitCrownDelta(', 'async function applyUnitAwards(', 'async function coalesceCrownActivityRow(', 'supabase.rpc("gam_reset_user"']) expect(src).toContain(kept);
  });
});

describe('Brief 224 retired types on the server', () => {
  it('the server list equals the client list', () => {
    expect([...RETIRED_NOTIF_TYPES].sort()).toEqual([...RETIRED_ACTIVITY_KINDS].sort());
  });
  it('a retired push tap lands on the Activity page', () => {
    for (const notif_type of RETIRED_NOTIF_TYPES) expect(routeForNotif({ notif_type, data: { course_id: COURSE, badge_id: 'b' } })).toBe('/notificationmessages');
  });
  it('the dispatcher sets a retired outbox row aside before anything can push it', () => {
    const src = readFileSync('supabase/functions/gam-notifications-dispatcher/index.ts', 'utf8');
    const aside = src.indexOf('.update({ status: RETIRED_OUTBOX_STATUS })');
    expect(aside).toBeGreaterThan(-1);
    expect(aside).toBeLessThan(src.indexOf('.from("user_push_devices")'));
    expect(aside).toBeLessThan(src.indexOf('.from("push_notification_queue").insert'));
    expect(src).toContain('const rows = allPending.filter((r) => !isRetiredNotifType(r.notification_type));');
  });
});
