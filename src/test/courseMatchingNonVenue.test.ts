import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path: string) => readFileSync(resolve(__dirname, '..', path), 'utf8');

describe('course matching excludes WHS placeholders that are not venues', () => {
  it('filters not_a_venue rows from the workbench queue', () => {
    const source = read('features/admin/pages/CourseMatchingPage.tsx');
    expect(source).toContain(".is('golf_course_id', null)\n    .neq('match_method', 'not_a_venue')");
  });

  it('applies the same exclusion to the workbench count', () => {
    const source = read('features/admin/pages/InboxPage.tsx');
    expect(source).toContain(".is('golf_course_id', null)\n        .neq('match_method', 'not_a_venue')");
  });
});
