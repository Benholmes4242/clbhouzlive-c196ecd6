/** Phase 4 invite retirement: execute the account handler's actual bounded
 * invite deletions against local rows. No live database or account deletion. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const account = readFileSync(join(root, 'supabase/functions/delete-account/index.ts'), 'utf8');
const start = account.indexOf('    // Member invite erasure:');
const end = account.indexOf('    // follows (both directions).', start);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const execute = new AsyncFunction('admin', 'targetId', 'bounded', account.slice(start, end));
type Invite = { id: string; inviter_user_id: string; joined_user_id: string | null };

async function erase(rows: Invite[]) {
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const remaining = [...rows];
  const results: Record<string, number> = {};
  const admin = {
    from(table: string) {
      expect(table).toBe('member_invites');
      return { delete(options: { count: string }) {
        expect(options.count).toBe('exact');
        return { async eq(column: keyof Invite, member: string) {
          const before = remaining.length;
          for (let i = remaining.length - 1; i >= 0; i--) {
            if (remaining[i][column] === member) remaining.splice(i, 1);
          }
          return { count: before - remaining.length, error: null };
        } };
      } };
    },
  };
  await execute(admin, 'me', async (label: string, fn: () => Promise<{ count: number; error: unknown }>) => {
    const result = await fn();
    expect(result.error).toBeNull();
    results[label] = result.count;
  });
  return { remaining, results };
}

describe('Account-only member invite erasure', () => {
  it('erases invitations sent by the member, including unredeemed ones, without deleting unrelated invitations', async () => {
    const unrelated = { id: 'other', inviter_user_id: 'other', joined_user_id: null };
    const result = await erase([
      { id: 'pending', inviter_user_id: 'me', joined_user_id: null },
      { id: 'joined', inviter_user_id: 'me', joined_user_id: 'friend' },
      unrelated,
    ]);
    expect(result.remaining).toEqual([unrelated]);
    expect(result.results).toEqual({ member_invites_sent: 2, member_invites_joined: 0 });
  });

  it('erases invitations naming the member as joined, preserves other members, and keeps handicap erasure separate', async () => {
    const unrelated = { id: 'other', inviter_user_id: 'friend', joined_user_id: 'other' };
    const result = await erase([
      { id: 'incoming', inviter_user_id: 'friend', joined_user_id: 'me' },
      unrelated,
    ]);
    expect(result.remaining).toEqual([unrelated]);
    expect(result.results).toEqual({ member_invites_sent: 0, member_invites_joined: 1 });
    const handicap = readFileSync(join(root, 'supabase/functions/_shared/whsErasure.ts'), 'utf8');
    expect(handicap).not.toContain('member_invites');
  });
});