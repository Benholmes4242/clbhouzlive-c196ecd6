import { describe, expect, it, vi } from 'vitest';
import { membershipShape, shouldRetryEgAuth, withOneAuthRetry } from '../../supabase/functions/connect-whs/attemptRules';

const cls = (e: unknown) => e as { kind: string; status: number | null };
const noSleep = () => Promise.resolve();

describe('connect-whs attempt rules', () => {
  it('logs the shape, length and space flag, never the digits', () => {
    const s = membershipShape(' 1234567890 ');
    expect(s).toEqual({ membership_len: 10, membership_shape: '9999999999', had_leading_trailing_space: true });
    expect(JSON.stringify(s)).not.toContain('1234');
    expect(membershipShape('AB-123456')).toEqual({ membership_len: 9, membership_shape: 'AA-999999', had_leading_trailing_space: false });
  });

  it('retries transient and 5xx, never 401/403', () => {
    expect(shouldRetryEgAuth('transient_error', null)).toBe(true);
    for (const st of [500, 502, 503, 504]) expect(shouldRetryEgAuth('unknown_error', st)).toBe(true);
    expect(shouldRetryEgAuth('auth_failed', 401)).toBe(false);
    expect(shouldRetryEgAuth('unknown_error', 403)).toBe(false);
    expect(shouldRetryEgAuth('rate_limited', 429)).toBe(false);
  });

  it('calls exactly once more after a 500, and not after a 401', async () => {
    const a = vi.fn().mockRejectedValueOnce({ kind: 'transient_error', status: 500 }).mockResolvedValue('ok');
    const onRetry = vi.fn();
    await expect(withOneAuthRetry(a, cls, onRetry, noSleep)).resolves.toBe('ok');
    expect(a).toHaveBeenCalledTimes(2);
    expect(onRetry).toHaveBeenCalledWith(500);

    const twice = vi.fn().mockRejectedValue({ kind: 'transient_error', status: 500 });
    await expect(withOneAuthRetry(twice, cls, vi.fn(), noSleep)).rejects.toEqual({ kind: 'transient_error', status: 500 });
    expect(twice).toHaveBeenCalledTimes(2);

    const denied = vi.fn().mockRejectedValue({ kind: 'auth_failed', status: 401 });
    await expect(withOneAuthRetry(denied, cls, vi.fn(), noSleep)).rejects.toBeTruthy();
    expect(denied).toHaveBeenCalledTimes(1);
  });
});
