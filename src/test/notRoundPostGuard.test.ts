import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const SRC_ROOT = join(process.cwd(), 'src');

function productionSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    const rel = relative(SRC_ROOT, path).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      return /^(test|tests|__tests__)$/.test(entry.name) ? [] : productionSourceFiles(path);
    }
    if (!/\.tsx?$/.test(entry.name) || /\.(test|spec)\.tsx?$/.test(entry.name)) return [];
    return [rel];
  });
}

describe('NOT_ROUND_POST_FILTER source guard', () => {
  it('has no post_type neq call that silently drops NULL posts', () => {
    const offenders = productionSourceFiles(SRC_ROOT).filter((rel) => {
      const source = readFileSync(join(SRC_ROOT, rel), 'utf8');
      return source.includes(".neq('post_type'") || source.includes('.neq("post_type"');
    });
    expect(offenders).toEqual([]);
  });
});
