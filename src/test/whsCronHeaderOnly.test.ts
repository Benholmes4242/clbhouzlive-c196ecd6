import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Execute the actual auth blocks without loading Deno's network imports or
// invoking any queue work. These credentials exist only in this local test.
const shared = readFileSync('supabase/functions/_shared/whsQueueRuntime.ts', 'utf8');
const due = readFileSync('supabase/functions/sync-whs-due/index.ts', 'utf8');
const sharedBody = shared.split('export function cronAuthFailure(req: Request): Response | null {')[1].split('\n}')[0];
const dueBody = due.split('// Auth: require CRON_SECRET')[1].split('const cronSecret =')[1].split('    const force =')[0];
const gates = [
  ['shared queue receivers', new Function('req', 'Deno', sharedBody)],
  ['sync-whs-due', new Function('req', 'Deno', 'logSummary', `const cronSecret =${dueBody}\nreturn null;`)],
] as const;
const credential = 'local-test-cron-credential';
const env = (value: string | undefined) => ({ env: { get: () => value } });
const request = (header?: string) => new Request(`https://example.test/receiver?secret=${credential}`, {
  headers: header === undefined ? {} : { 'x-cron-secret': header },
});

describe.each(gates)('%s accepts cron credentials only in the header', (_name, gate) => {
  it('rejects a correct URL credential without a header', () => {
    expect(gate(request(), env(credential), () => {})?.status).toBe(401);
  });
  it('accepts the correct header', () => {
    expect(gate(request(credential), env(credential), () => {})).toBeNull();
  });
  it('rejects the wrong header even with a correct URL credential', () => {
    expect(gate(request('wrong'), env(credential), () => {})?.status).toBe(401);
  });
  it('fails closed when the configured credential is missing', () => {
    expect(gate(request(credential), env(undefined), () => {})?.status).toBe(500);
  });
});