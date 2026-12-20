import { describe, expect, it } from 'vitest';
import { alertChannels, alertSeverity } from '../../supabase/functions/_shared/adminAlertRules';
describe('admin alert delivery severity', () => {
  for (const type of ['security_guard_finding', 'whs_sync_failing', 'whs_sync_parked', 'whs_connect_failed', 'whs_consent_failed', 'vault_delete_failed']) {
    it(`${type} needs same-day action and all three channels`, () => {
      expect(alertSeverity(type)).toBe('urgent');
      expect(alertChannels(type)).toEqual(['list', 'email', 'push']);
    });
  }
  it('routine alerts never push', () => { expect(alertChannels('verification_complete')).toEqual(['list', 'email']); });
  it('unknown types never silently gain push', () => { expect(alertSeverity('new_type')).toBe('routine'); expect(alertChannels('new_type')).not.toContain('push'); });
});
