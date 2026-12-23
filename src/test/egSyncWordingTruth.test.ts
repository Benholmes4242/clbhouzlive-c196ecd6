/**
 * Phase 2, step 2 (16 Dec 2026), cadence reworded by Ben on 23 Dec 2026.
 * England Golf is checked on a schedule, once a day, without the member
 * asking. The wording is "once a day", never "daily", and no screen, email or
 * server message may say the data is fetched "at your request".
 * The three legal documents live in the database and are Ben's to rewrite.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['src/components', 'src/features', 'src/pages', 'src/lib', 'src/locales/en', 'supabase/functions'];
const SKIP = /(\.test\.|\.spec\.|node_modules|integrations\/supabase\/types\.ts)/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (SKIP.test(p)) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|json|html)$/.test(name)) out.push(p);
  }
  return out;
}

const files = ROOTS.flatMap((r) => walk(r));

describe('England Golf sync wording is true', () => {
  it('the disconnect sheet says once a day, never daily', () => {
    const src = readFileSync('src/components/settings/sheets/DisconnectConfirmSheet.tsx', 'utf8');
    expect(src).toContain('we check England Golf once a day');
    expect(src).not.toMatch(/daily/i);
  });

  it('nothing says a handicap sync runs daily', () => {
    const hits = files.filter((f) => /daily sync|syncs? daily|resume daily|synced daily|checked daily|check England Golf (daily|every day)/i.test(readFileSync(f, 'utf8')) && !/daily-schedule-sync/.test(f));
    expect(hits).toEqual([]);
  });

  it('nothing says England Golf data is fetched at the member\'s request', () => {
    const hits = files.filter((f) => /at your request|at the member'?s request|whenever you ask|only when you ask/i.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });
});
