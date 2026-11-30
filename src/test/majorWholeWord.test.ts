import { describe, it, expect } from 'vitest';
import { getContextLabel } from '@/features/tourhub/utils/tournamentClassification';

const MAJOR = 'MAJOR CHAMPIONSHIP';

describe('major detection matches whole words only', () => {
  it.each([
    ['Mauritius Open', 'DP World Tour'],
    ['Cyprus Open', 'DP World Tour'],
    ['Indus Open', 'DP World Tour'],
    ['Mauritius Open', 'PGA Tour'],
  ])('%s (%s) is not a major', (name, tourName) => {
    expect(getContextLabel({ name, tourName })).not.toBe(MAJOR);
  });

  it.each([
    ['U.S. Open', 'PGA Tour'],
    ['US Open', 'PGA Tour'],
    ['U.S. Open', 'DP World Tour'],
    ["U.S. Women's Open", 'LPGA Tour'],
    ["US Women's Open", 'LPGA Tour'],
  ])('%s (%s) is a major', (name, tourName) => {
    expect(getContextLabel({ name, tourName })).toBe(MAJOR);
  });
});
