/**
 * The media maintenance functions hold full database access and rewrite (or
 * read) every stored media link. Rule: none of them runs for a caller who has
 * not presented the internal secret, and the check comes before any database
 * client is made.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const FUNCTIONS = [
  'update-video-references',
  'update-database-urls-to-stream',
  'fix-stream-account-ids',
  'convert-iframe-to-hls',
  'analyze-video-urls',
];

describe('media maintenance functions refuse a caller without the internal secret', () => {
  it.each(FUNCTIONS)('%s checks the internal secret before it opens a database client', (name) => {
    const source = readFileSync(resolve(process.cwd(), 'supabase/functions', name, 'index.ts'), 'utf8');
    const gate = source.indexOf('const denied = requireInternalSecret(req, corsHeaders);');
    const refusal = source.indexOf('if (denied) return denied;');
    const client = source.indexOf('createClient(');
    const body = source.indexOf('req.json()');
    expect(gate).toBeGreaterThan(-1);
    expect(refusal).toBeGreaterThan(gate);
    expect(client).toBeGreaterThan(refusal);
    if (body > -1) expect(body).toBeGreaterThan(refusal);
  });
});
