import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CONSENT_VALID_YEARS,
  consentExpiresAt,
  isConsentExpired,
} from '../../supabase/functions/_shared/whsConsentRules';

// Ben's ruling, 16 Dec 2026: a consent record is valid for two years from consented_at.
describe('handicap consent expiry', () => {
  it('is valid for two years', () => {
    expect(CONSENT_VALID_YEARS).toBe(2);
  });

  it('expires on the same date and time two years after consented_at', () => {
    expect(consentExpiresAt('2026-12-16T17:54:00.000Z')).toBe('2028-12-16T17:54:00.000Z');
  });

  it('puts the earliest legacy record, 14 May 2026, due on 14 May 2028', () => {
    expect(consentExpiresAt('2026-05-14T09:30:00+00:00')).toBe('2028-05-14T09:30:00.000Z');
  });

  it('works in UTC whatever offset the date was written with', () => {
    expect(consentExpiresAt('2026-07-01T00:30:00+01:00')).toBe('2028-06-30T23:30:00.000Z');
  });

  it('lands a 29 February on 28 February, as the database does', () => {
    expect(consentExpiresAt('2028-02-29T12:00:00.000Z')).toBe('2030-02-28T12:00:00.000Z');
  });

  it('is still valid the instant before two years and expired at two years exactly', () => {
    const at = '2026-05-14T09:30:00.000Z';
    const due = Date.parse('2028-05-14T09:30:00.000Z');
    expect(isConsentExpired(at, due - 1)).toBe(false);
    expect(isConsentExpired(at, due)).toBe(true);
    expect(isConsentExpired(at, Date.parse('2026-12-16T00:00:00.000Z'))).toBe(false);
  });

  it('treats an unreadable date as expired, never as valid', () => {
    expect(consentExpiresAt('not a date')).toBeNull();
    expect(isConsentExpired('not a date', Date.now())).toBe(true);
  });

  it("the statement for Ben stores the same two years, worked out by the database", () => {
    const sql = readFileSync(
      resolve(__dirname, '../../.lovable/reports/consent-expiry/sql/01-consent-expires-at.sql'),
      'utf8',
    );
    expect(sql).toMatch(/add column expires_at timestamptz\s+generated always as/);
    expect(sql).toContain(`interval '${CONSENT_VALID_YEARS} years'`);
    expect(sql).toContain('whs_connection_consents_expires');
    expect(sql).toMatch(/UNDO/);
  });
});
