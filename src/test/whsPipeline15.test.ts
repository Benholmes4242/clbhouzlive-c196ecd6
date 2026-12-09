import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { mapWhsPipeline } from '@/features/admin/hooks/useHealthLenses';

describe('Addendum 15 WHS pipeline mapping', () => {
  it('keeps per-run figures, five slowest members and separate token state', () => {
    const result = mapWhsPipeline({
      run_date: '2026-12-09', run_hour: 14,
      enqueued: 8, completed: 7, failed: 1, released: 7, drain_seconds: 94,
      errors: { auth: 1, transient: 2, other: 3 },
      slowest: Array.from({ length: 6 }, (_, i) => ({ user_id: `u${i}`, name: `Member ${i}`, seconds: 20 - i, rounds_new: i })),
      token: { state: 'token_expiring', reason: 'expired', expiredAt: '2026-12-09T14:01:00Z' },
    });
    expect(result).toMatchObject({
      run_date: '2026-12-09', run_hour: 14,
      enqueued: 8, completed: 7, failed: 1, released: 7, drain_seconds: 94,
      errors: { auth: 1, transient: 2, other: 3 },
      token_state: 'token_expiring', token_reason: 'expired', token_expired_at: '2026-12-09T14:01:00Z',
    });
    expect(result.slowest).toHaveLength(5);
    expect(result.slowest.map((r) => r.user_id)).toEqual(['u0', 'u1', 'u2', 'u3', 'u4']);
  });

  it('does not turn missing figures into zero', () => {
    const result = mapWhsPipeline(null);
    expect(result.enqueued).toBeNull();
    expect(result.errors.auth).toBeNull();
    expect(result.token_state).toBeNull();
    expect(result.slowest).toEqual([]);
  });

  it('the hand-run pipeline function carries the exact approved admin guard', () => {
    const sql = readFileSync('docs/sql/whs_pipeline_addendum15.sql', 'utf8');
    expect(sql).toContain("IF NOT (public.admin_is_full() OR (auth.uid() IS NULL AND session_user <> 'authenticator')) THEN RAISE EXCEPTION 'not authorised'; END IF;");
    expect(sql).toContain('SECURITY DEFINER');
    expect(sql).toContain('SET search_path = public, pg_temp');
  });

  it('the requested sweep handles only due rows and clears send_after after queueing', () => {
    const sql = readFileSync('docs/sql/queue_due_notifications_addendum15.sql', 'utf8');
    expect(sql).toContain('n.send_after <= now()');
    expect(sql).toContain('SET send_after = NULL');
    expect(sql).toContain('FOR UPDATE SKIP LOCKED');
    expect(sql).toContain('REVOKE ALL ON FUNCTION public.queue_due_notifications() FROM PUBLIC, anon, authenticated;');
  });
});
