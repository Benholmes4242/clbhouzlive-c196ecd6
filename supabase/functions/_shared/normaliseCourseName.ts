// Copy of normaliseCourseName in src/lib/whs/courseNameMatcher.ts, so edge
// functions write the same whs_name_norm the app reads and the unique key
// (whs_course_aliases_norm_unique) sees. Parity is held by
// src/test/whsNormaliseParity.test.ts; change both together.
const COMMON_SUFFIXES = [
  'golf and country club',
  'golf & country club',
  'golf club',
  'country club',
  'golf course',
  'golf links',
  'links golf club',
  'links',
  'club',
];

export function normaliseCourseName(input: string): string {
  let s = input.trim().toLowerCase();

  s = s.replace(/\s*&\s*/g, ' and ');
  s = s.replace(/['’`]/g, '');
  s = s.replace(/^the\s+/, '');

  for (const suffix of COMMON_SUFFIXES) {
    const normSuffix = suffix.replace(/&/g, 'and');
    const escaped = normSuffix.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const re = new RegExp(`\\s+${escaped}$`);
    if (re.test(s)) {
      s = s.replace(re, '');
      break;
    }
  }

  s = s.replace(/[^a-z0-9\s()]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();

  return s;
}
