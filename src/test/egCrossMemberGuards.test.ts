import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The two member-triggered England Golf functions run on the service-role
// client, so row-level security is no backstop: the ONLY thing between a member
// and every other member's password and rounds is that the connection is looked
// up by the id of the signed-in caller. These checks fail the moment that id is
// taken from anywhere else (the request body, a query string, a header).
const read = (rel: string) => readFileSync(join(process.cwd(), 'supabase/functions', rel), 'utf8');
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const FILES = ['sync-whs-one/index.ts', 'backfill-whs-holes/index.ts'] as const;

/** Every `.from("whs_connections")` chain up to the statement's end. */
function connectionChains(src: string): string[] {
  const out: string[] = [];
  const re = /\.from\(\s*["']whs_connections["']\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) out.push(src.slice(m.index, src.indexOf(';', m.index)));
  return out;
}

describe.each(FILES)('%s reaches only the signed-in member', (file) => {
  const src = strip(read(file));
  const handler = src.slice(src.indexOf('Deno.serve('));

  it('takes the member from the verified session and nowhere else', () => {
    const helper = src.slice(src.indexOf('async function getAuthenticatedUser'), src.indexOf('Deno.serve('));
    expect(helper).toMatch(/\.auth\.getUser\(\)/);
    expect(helper).toMatch(/return\s*\{\s*id:\s*data\.user\.id\s*\}/);
    // `user` is bound once, from that helper.
    expect(handler.match(/\b(?:const|let|var)\s+user\b/g)).toHaveLength(1);
    expect(handler).toMatch(/const user = await getAuthenticatedUser\(req\);/);
    expect(handler.replace('const user = await getAuthenticatedUser(req);', '')).not.toMatch(/\buser(?:\.id)?\s*=[^=]/);
    // No signed-in member, no work: the 401 comes before any table is touched.
    const refuse = handler.indexOf('not_authenticated');
    expect(refuse).toBeGreaterThan(-1);
    expect(refuse).toBeLessThan(handler.indexOf('.from('));
  });

  it('selects the connection (and its stored password reference) by the caller\'s own id', () => {
    const selects = connectionChains(handler).filter((c) => /\.select\(/.test(c));
    expect(selects.length).toBeGreaterThan(0);
    for (const chain of selects) {
      expect(chain).toMatch(/\.eq\(\s*["']user_id["']\s*,\s*user\.id\s*\)/);
    }
    // Any other use of the connections table is pinned to the row just read.
    for (const chain of connectionChains(handler).filter((c) => !/\.select\(/.test(c))) {
      expect(chain).toMatch(/\.eq\(\s*["']id["']\s*,\s*conn\.id\s*\)/);
    }
  });

  it('never reads a member, connection or golfer id from the request', () => {
    expect(handler).not.toMatch(/searchParams|new URL\(req\.url\)/);
    expect(handler).not.toMatch(/body\??\.(?:user_id|userId|connection_id|connectionId|passport_id|passportId|membership_number|vault_secret_id|id)\b/);
    // The password is only ever decrypted for the row selected above.
    const decrypts = handler.match(/decryptVaultSecret\([^)]*\)/g) ?? [];
    expect(decrypts.length).toBeGreaterThan(0);
    for (const d of decrypts) expect(d).toMatch(/decryptVaultSecret\(admin,\s*conn\.vault_secret_id\)/);
  });
});

describe('request bodies', () => {
  it('sync-whs-one reads no request body at all', () => {
    expect(strip(read('sync-whs-one/index.ts'))).not.toMatch(/req\.(?:json|text|formData)\(/);
  });

  it('backfill-whs-holes reads exactly one field from the body: the chain position', () => {
    const src = strip(read('backfill-whs-holes/index.ts'));
    expect(src.match(/req\.(?:json|text|formData)\(/g)).toHaveLength(1);
    const fields = [...src.matchAll(/\bbody\??\.([A-Za-z_]+)/g)].map((m) => m[1]);
    expect(new Set(fields)).toEqual(new Set(['chain_position']));
  });
});

describe('connect-whs: signing in again stays with the same member and the same golfer', () => {
  const src = strip(read('connect-whs/index.ts'));
  it('looks up and replaces only the caller\'s own connection, and refuses a different golfer', () => {
    expect(src).toMatch(/\.select\("id, passport_id, vault_secret_id"\)\s*\.eq\("user_id", user\.id\)/);
    expect(src).toMatch(/existing && Number\(existing\.passport_id\) !== Number\(passportId\)/);
    const swap = src.slice(src.indexOf('if (existing) {'), src.indexOf('const again: ConnectSuccess'));
    expect(swap).toMatch(/\.eq\("id", existing\.id\)\s*\.eq\("user_id", user\.id\)/);
    expect(swap).toMatch(/deleteVaultSecret\(admin, existing\.vault_secret_id/);
    expect(swap).not.toMatch(/runInitialSync|passport_id:/);
  });
});
