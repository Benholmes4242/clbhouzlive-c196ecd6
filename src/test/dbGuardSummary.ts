/** Brief 237 item 4: one line a run saying how many database requests the
 *  guard in dbGuard.ts refused. Runs in the main process, around the workers. */
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'node_modules', '.cache', 'db-guard');

export function setup() {
  rmSync(DIR, { recursive: true, force: true });
  mkdirSync(DIR, { recursive: true });
}

export function teardown() {
  let requests = 0, sockets = 0, files = 0;
  try {
    for (const name of readdirSync(DIR)) {
      const part = JSON.parse(readFileSync(join(DIR, name), 'utf8')) as { requests?: number; sockets?: number };
      requests += Number(part.requests) || 0; sockets += Number(part.sockets) || 0; files += 1;
    }
  } catch { /* nothing recorded */ }
  console.log(`[db-guard] refused ${requests} database requests and ${sockets} realtime connections in ${files} test files`);
}
