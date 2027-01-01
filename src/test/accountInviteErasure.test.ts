/** Phase 4 invite retirement: execute the account handler's actual bounded
 * invite block against local rows. No live database or account deletion.
 * Sent invitations are deleted; an invitation the member joined through stays
 * with its inviter, anonymised (Ben, 1 Jan 2027). */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const account = readFileSync(join(root, 'supabase/functions/delete-account/index.ts'), 'utf8');
const start = account.indexOf('    // Member invite erasure:');
const end = account.indexOf('    // follows (both directions).', start);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const execute = new AsyncFunction('admin', 'targetId', 'bounded', account.slice(start, end));
type Invite = {
  id: string; inviter_user_id: string; joined_user_id: string | null;
  invitee_first_name: string | null; contact_normalised: string;
  joined_at: string | null; joined_via: string | null;
};
const invite = (id: string, inviter: string, joined: string | null): Invite => ({
  id, inviter_user_id: inviter, joined_user_id: joined,
  invitee_first_name: `name-${id}`, contact_normalised: `${id}@example.com`,
  joined_at: joined ? '2026-12-01T10:00:00Z' : null, joined_via: joined ? 'link' : null,
});

async function erase(rows: Invite[]) {
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const remaining = rows.map(r => ({ ...r }));
  const results: Record<string, number> = {};
  const admin = {
    from(table: string) {
      expect(table).toBe('member_invites');
      return {
        delete(options: { count: string }) {
          expect(options.count).toBe('exact');
          return { async eq(column: keyof Invite, member: string) {
            const before = remaining.length;
            for (let i = remaining.length - 1; i >= 0; i--) {
              if (remaining[i][column] === member) remaining.splice(i, 1);
            }
            return { count: before - remaining.length, error: null };
          } };
        },
        select(columns: string) {
          expect(columns).toBe('id');
          return { async eq(column: keyof Invite, member: string) {
            return { data: remaining.filter(r => r[column] === member).map(r => ({ id: r.id })), error: null };
          } };
        },
        update(patch: Partial<Invite>) {
          return { async eq(column: keyof Invite, value: string) {
            expect(column).toBe('id');
            for (const r of remaining) if (r[column] === value) Object.assign(r, patch);
            return { error: null };
          } };
        },
      };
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
    const unrelated = invite('other', 'other', null);
    const result = await erase([invite('pending', 'me', null), invite('joined', 'me', 'friend'), unrelated]);
    expect(result.remaining).toEqual([unrelated]);
    expect(result.results).toEqual({ member_invites_sent: 2, member_invites_joined_anonymised: 0 });
  });

  it('keeps the inviter\'s row when the joined member leaves, anonymised, and keeps handicap erasure separate', async () => {
    const unrelated = invite('other', 'friend', 'other');
    const result = await erase([invite('incoming', 'friend', 'me'), unrelated]);
    expect(result.remaining).toEqual([
      {
        id: 'incoming', inviter_user_id: 'friend', joined_user_id: null,
        invitee_first_name: null, contact_normalised: 'erased:incoming',
        joined_at: '2026-12-01T10:00:00Z', joined_via: 'link',
      },
      unrelated,
    ]);
    expect(JSON.stringify(result.remaining[0])).not.toContain('incoming@example.com');
    expect(result.results).toEqual({ member_invites_sent: 0, member_invites_joined_anonymised: 1 });
    const handicap = readFileSync(join(root, 'supabase/functions/_shared/whsErasure.ts'), 'utf8');
    expect(handicap).not.toContain('member_invites');
  });
});
