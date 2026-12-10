import { describe, it, expect } from 'vitest';
import { normaliseCourseName as app } from '@/lib/whs/courseNameMatcher';
import { normaliseCourseName as edge } from '../../supabase/functions/_shared/normaliseCourseName';

// The admin match path must write the same whs_name_norm the app reads, or the
// unique key never sees the wrong alias and a correction lands beside it.
describe('whs_name_norm parity: app and edge normalisers', () => {
  it.each([
    ['The Addington - Colt', 'addington colt'],
    ['Barnham Broom Golf & Country Club-Hill', 'barnham broom golf and country club hill'],
    ['St Andrews Old Course', 'st andrews old course'],
  ])('%s', (input, expected) => {
    expect(edge(input)).toBe(expected);
    expect(app(input)).toBe(edge(input));
  });
});
