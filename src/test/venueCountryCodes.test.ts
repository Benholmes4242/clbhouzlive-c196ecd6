/* Brief 74/75 ruling: every stored sr_tournaments.venue_country alpha-3 code converts to an English name. */
import { describe, it, expect } from 'vitest';
import { countryName } from '@/features/tourhub/_shared/countryName';
const CODES = 'ARE ARG AUS AUT BEL BHR BHS BMU CAN CHE CHL CHN COL DEU DNK DOM ESP FRA GBR HKG IND IRL ITA JPN KEN KOR MAR MEX MUS MYS NLD PAN PRI PRT QAT SAU SGP THA TUR USA ZAF'.split(' ');
describe('venue country codes', () => {
  it('all 41 stored codes convert to a non-empty English name, ZAF exactly South Africa', () => {
    expect(CODES).toHaveLength(41);
    for (const code of CODES) {
      const name = countryName(code);
      expect(name.length, code).toBeGreaterThan(0);
      expect(name, code).not.toBe(code);
    }
    expect(countryName('ZAF')).toBe('South Africa');
    expect(countryName('HKG')).toBe('Hong Kong');
  });
});
