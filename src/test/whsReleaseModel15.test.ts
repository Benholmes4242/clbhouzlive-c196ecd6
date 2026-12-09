import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { ratePromptSendAfter } from '../../supabase/functions/_shared/ratePromptSchedule';
import { roundsReleased } from '../../supabase/functions/_shared/pushCopy';
import { CATEGORIES } from '@/lib/notifications/notificationCategories';

beforeAll(() => { (globalThis as any).Deno = { env: { get: () => undefined } }; });

const egMocks = vi.hoisted(() => ({
  syncProfileHandicapIndex: vi.fn(async () => {}),
  insertHandicapSnapshotIfChanged: vi.fn(async () => true),
  egGetUserDetails: vi.fn(), egListScores: vi.fn(), egListFriends: vi.fn(),
  upsertScores: vi.fn(), upsertFriends: vi.fn(), enrichScoresWithHoles: vi.fn(),
}));

type Inserted = Record<string, any>;
function fakeReleaseClient(scores: Array<Record<string, any>>) {
  const scoreUpdates: any[] = [];
  const queueUpdates: any[] = [];
  const notifications: Inserted[] = [];
  const client = {
    from(table: string) {
      if (table === 'whs_courses') {
        const b: any = {
          select: () => b,
          eq: () => b,
          maybeSingle: () => Promise.resolve({ data: { name: 'Abridge Golf Club' }, error: null }),
        };
        return b;
      }
      if (table === 'whs_scores') {
        const b: any = {
          update: (payload: any) => { scoreUpdates.push(payload); return b; },
          eq: () => b,
          is: () => b,
          select: () => Promise.resolve({ data: scores, error: null }),
        };
        return b;
      }
      if (table === 'whs_sync_queue') {
        const b: any = {
          update: (payload: any) => { queueUpdates.push(payload); return b; },
          eq: () => b,
          is: () => Promise.resolve({ error: null }),
        };
        return b;
      }
      if (table === 'notifications') {
        return { insert: (row: Inserted) => { notifications.push(row); return Promise.resolve({ error: null }); } };
      }
      throw new Error(`unexpected table ${table}`);
    },
  } as any;
  return { client, scoreUpdates, queueUpdates, notifications };
}

async function loadRelease() {
  vi.resetModules();
  vi.doMock('../../supabase/functions/_shared/eg-api.ts', () => egMocks);
  const path = '../../supabase/functions/_shared/whsRoundsReleased';
  return (await import(/* @vite-ignore */ path)) as any;
}

const round = (id = 'score-1') => ({ id, upstream_score_id: 41, course_id: 'course-1', play_date: '2026-12-08' });
const queue = { id: 9, connection_id: 'c1', user_id: 'u1', rounds_new: 1, handicap_index_pending: 5.4 };

beforeEach(() => { vi.clearAllMocks(); });

describe('Addendum 15 rounds_released', () => {
  it('uses the approved one-round and several-round copy', () => {
    expect(roundsReleased(1, 'Abridge Golf Club')).toEqual({
      title: 'Your rounds are in', body: 'Your round at Abridge Golf Club is ready to look at.',
    });
    expect(roundsReleased(3, 'Abridge Golf Club').body).toBe('3 rounds are ready. Most recent at Abridge Golf Club.');
  });

  it('a 14:00 daytime completion emits one notification with a non-null release in the same pass', async () => {
    const { notifyRoundsReleased } = await loadRelease();
    const f = fakeReleaseClient([round()]);
    const notified = await notifyRoundsReleased(f.client, { id: 'c1', user_id: 'u1' }, [round()]);
    expect(notified).toBe(true);
    expect(f.notifications).toHaveLength(1);
    expect(f.notifications[0]).toMatchObject({
      user_id: 'u1', type: 'rounds_released', title: 'Your rounds are in',
      message: 'Your round at Abridge Golf Club is ready to look at.',
      entity_type: 'score', entity_id: 'score-1',
      data: { whs_score_id: 'score-1', route: '/round/score-1' },
    });
  });

  it('several rounds open the member’s own Rounds tab', async () => {
    const { notifyRoundsReleased } = await loadRelease();
    const f = fakeReleaseClient([round('s1'), round('s2')]);
    await notifyRoundsReleased(f.client, { id: 'c1', user_id: 'u1' }, [round('s1'), round('s2')]);
    expect(f.notifications).toHaveLength(1);
    expect(f.notifications[0].message).toBe('2 rounds are ready. Most recent at Abridge Golf Club.');
    expect(f.notifications[0].data.route).toBe('/profile?tab=rounds');
  });

  it('06:00 release stamps the batch, applies its index and emits exactly one notification', async () => {
    const { releaseDeferredRow } = await loadRelease();
    const f = fakeReleaseClient([round()]);
    const result = await releaseDeferredRow(f.client, queue, '2026-12-09T06:00:00.000Z');
    expect(result).toEqual({ ok: true, roundsReleased: 1, handicapApplied: true, notified: true });
    expect(f.scoreUpdates).toEqual([{ released_at: '2026-12-09T06:00:00.000Z' }]);
    expect(egMocks.syncProfileHandicapIndex).toHaveBeenCalledWith(f.client, 'c1', 5.4);
    expect(egMocks.insertHandicapSnapshotIfChanged).toHaveBeenCalledWith(f.client, 'c1', 5.4);
    expect(f.queueUpdates).toEqual([{ released_at: '2026-12-09T06:00:00.000Z' }]);
    expect(f.notifications).toHaveLength(1);
  });

  it('a quiet-hours run with no new rounds releases without notifying', async () => {
    const { releaseDeferredRow } = await loadRelease();
    const f = fakeReleaseClient([]);
    const result = await releaseDeferredRow(f.client, { ...queue, rounds_new: 0 }, '2026-12-09T06:00:00.000Z');
    expect(result.ok).toBe(true);
    expect(result.notified).toBe(false);
    expect(f.notifications).toHaveLength(0);
  });

  it('the enqueue key is connection, local run date and local run hour', () => {
    const source = readFileSync('supabase/functions/whs-sync-enqueue/index.ts', 'utf8');
    expect(source).toContain('run_date: runDate, run_hour: runHour');
    expect(source).toContain('onConflict: "connection_id,run_date,run_hour"');
    expect(source).not.toContain('outside_window');
    expect(source).not.toContain('runDateFor(now,');
  });

  it('the worker stamps released daytime queue rows and shares the notification builder', () => {
    const source = readFileSync('supabase/functions/whs-sync-worker/index.ts', 'utf8');
    expect(source).toContain('stampReleasedAtClaim(new Date(), cfg.quiet_start_hour, cfg.release_hour)');
    expect(source).toContain('...(r.released ? { released_at: completedAt } : {})');
    expect(source).toContain('notifyRoundsReleased(admin, conn, r.newRows!)');
    expect(source).not.toContain('shouldStopClaiming');
  });

  it('the category owns rounds_released and both orphaned own-handicap types', () => {
    const category = CATEGORIES.find((c) => c.label === 'Your rounds and handicap');
    expect(category?.types).toEqual(['rounds_released', 'handicap_country_live', 'handicap_authority_live']);
    expect(CATEGORIES.flatMap((c) => c.types)).not.toContain('course_analytics_updated');
  });
});

describe('Addendum 10 rate-prompt deferral', () => {
  it('sends immediately from 08:00 through 20:59 local', () => {
    expect(ratePromptSendAfter(new Date('2026-12-09T08:00:00Z'), 'Europe/London')).toBeNull();
    expect(ratePromptSendAfter(new Date('2026-12-09T20:59:00Z'), 'Europe/London')).toBeNull();
  });
  it('defers an early-morning prompt to 08:00 that local day', () => {
    expect(ratePromptSendAfter(new Date('2026-12-09T02:00:00Z'), 'Europe/London')).toBe('2026-12-09T08:00:00.000Z');
  });
  it('defers a late prompt to 08:00 the next local day in GMT and BST', () => {
    expect(ratePromptSendAfter(new Date('2026-12-09T21:00:00Z'), 'Europe/London')).toBe('2026-12-10T08:00:00.000Z');
    expect(ratePromptSendAfter(new Date('2026-07-01T21:00:00Z'), 'Europe/London')).toBe('2026-07-02T07:00:00.000Z');
  });
});
