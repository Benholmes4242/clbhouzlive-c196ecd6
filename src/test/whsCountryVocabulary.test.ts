import { describe, expect, it } from 'vitest';
import {
  UK_NATIONS,
  US_STATES,
  allowedSubCountriesFor,
  countryVerdict,
  isWhsCountryCompatible,
} from '../../supabase/functions/_shared/whsCountryVocabulary';
import { WHS_COUNTRY_TO_SUB_COUNTRIES } from '@/lib/whs/countryVocabulary';

describe('WHS country vocabulary: a country maps to a set of catalogue values', () => {
  it('passes the three audit rows that string equality flagged falsely', () => {
    expect(countryVerdict({ country_code: 'US' }, 'Minnesota')).toBe('compatible');
    expect(countryVerdict({ country_code: 'US' }, 'Mississippi')).toBe('compatible');
    expect(countryVerdict({ country_code: 'GB' }, 'Wales')).toBe('compatible');
  });

  it('keeps a single-nation code to its own nation', () => {
    expect(countryVerdict({ country_code: 'ENG' }, 'England')).toBe('compatible');
    expect(countryVerdict({ country_code: 'ENG' }, 'Wales')).toBe('nations_disagree');
    expect(countryVerdict({ country_code: 'WAL' }, 'England')).toBe('nations_disagree');
    expect(countryVerdict({ country_code: 'GB-SCT' }, 'Scotland')).toBe('compatible');
    expect(countryVerdict({ country_code: 'GB-SCT' }, 'England')).toBe('nations_disagree');
  });

  it('lets a UK-wide code match any UK nation and nothing else', () => {
    for (const nation of UK_NATIONS) {
      expect(isWhsCountryCompatible({ country_code: 'GB' }, nation)).toBe(true);
    }
    expect(isWhsCountryCompatible({ country_code: 'GB' }, 'Ireland')).toBe(false);
    expect(isWhsCountryCompatible({ country_code: 'GB' }, 'Minnesota')).toBe(false);
  });

  it('lets the United States match any state and no UK nation', () => {
    expect(US_STATES).toHaveLength(51);
    for (const state of US_STATES) {
      expect(isWhsCountryCompatible({ country_code: 'US' }, state)).toBe(true);
    }
    expect(isWhsCountryCompatible({ country_code: 'US' }, 'England')).toBe(false);
  });

  it('keeps the Ireland and Northern Ireland pair, one way only', () => {
    expect(isWhsCountryCompatible({ country_code: 'IE' }, 'Ireland')).toBe(true);
    expect(isWhsCountryCompatible({ country_code: 'IE' }, 'Northern Ireland')).toBe(true);
    expect(isWhsCountryCompatible({ country_name: 'Ireland' }, 'Northern Ireland')).toBe(true);
    expect(isWhsCountryCompatible({ country_code: 'GB-NIR' }, 'Ireland')).toBe(false);
  });

  it('accepts a country the catalogue files whole, as it does Canada', () => {
    expect(countryVerdict({ country_code: 'CA', country_name: 'Canada' }, 'Canada')).toBe('compatible');
    expect(countryVerdict({ country_code: 'CA' }, 'Ontario')).toBe('nations_disagree');
    expect(countryVerdict({ country_name: 'Canada' }, 'Washington')).toBe('nations_disagree');
    expect(isWhsCountryCompatible({ country_code: 'US' }, 'Canada')).toBe(false);
  });

  it('fails closed on an unknown country, a missing country and a missing catalogue value', () => {
    expect(countryVerdict({ country_code: 'ZZ' }, 'England')).toBe('not_in_vocabulary');
    expect(countryVerdict({}, 'England')).toBe('not_in_vocabulary');
    expect(countryVerdict({ country_code: null, country_name: null }, 'England')).toBe('not_in_vocabulary');
    expect(countryVerdict({ country_code: 'ENG' }, null)).toBe('catalogue_has_no_nation');
    expect(countryVerdict({ country_code: 'ENG' }, '  ')).toBe('catalogue_has_no_nation');
  });

  it('ignores case and surrounding space on every side', () => {
    expect(isWhsCountryCompatible({ country_code: ' eng ' }, ' england ')).toBe(true);
    expect(isWhsCountryCompatible({ country_name: ' WALES ' }, 'wales')).toBe(true);
  });

  it('uses the name when the code is unknown', () => {
    expect(countryVerdict({ country_code: 'ZZ', country_name: 'Scotland' }, 'Scotland')).toBe('compatible');
    expect(countryVerdict({ country_code: 'ZZ', country_name: 'Scotland' }, 'England')).toBe('nations_disagree');
  });

  it('requires both when the code and the name are both known', () => {
    expect(allowedSubCountriesFor({ country_code: 'GB', country_name: 'Wales' })).toEqual(['Wales']);
    expect(countryVerdict({ country_code: 'GB', country_name: 'Wales' }, 'England')).toBe('nations_disagree');
    expect(allowedSubCountriesFor({ country_code: 'ENG', country_name: 'Wales' })).toEqual([]);
    expect(countryVerdict({ country_code: 'ENG', country_name: 'Wales' }, 'Wales')).toBe('nations_disagree');
  });

  it('allows every pair the older name-only table allows', () => {
    for (const [name, subs] of Object.entries(WHS_COUNTRY_TO_SUB_COUNTRIES)) {
      for (const sub of subs) {
        expect(isWhsCountryCompatible({ country_name: name }, sub)).toBe(true);
      }
    }
  });
});
