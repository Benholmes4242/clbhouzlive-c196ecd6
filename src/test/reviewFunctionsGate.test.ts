/**
 * Ben's ruling, 18 Dec 2026: "it only runs weekly" is not a control, and a
 * function nobody calls is deleted rather than left as an entry point.
 * Rule 1: the review-of-the-week job runs for no caller without the internal
 * secret, checked before any database client is made.
 * Rule 2: delete-review-video does not exist, in source or in the config.
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = (...parts: string[]) => resolve(process.cwd(), ...parts);

describe('review functions: one guarded, one gone', () => {
  it('select-review-of-week checks the internal secret before it opens a database client', () => {
    const source = readFileSync(root('supabase/functions/select-review-of-week/index.ts'), 'utf8');
    const gate = source.indexOf('const denied = requireInternalSecret(req, corsHeaders);');
    const refusal = source.indexOf('if (denied) return denied;');
    const client = source.indexOf('createClient(');
    expect(gate).toBeGreaterThan(-1);
    expect(refusal).toBeGreaterThan(gate);
    expect(client).toBeGreaterThan(refusal);
  });

  it('delete-review-video has no source', () => {
    expect(existsSync(root('supabase/functions/delete-review-video'))).toBe(false);
  });

  it('delete-review-video has no entry in the functions config', () => {
    const config = readFileSync(root('supabase/config.toml'), 'utf8');
    expect(config).not.toContain('delete-review-video');
  });
});
