// Alert severity is derived from type, never a new database enum. Unknown
// types remain routine: list + email, never accidental push noise.
export type AlertSeverity = 'urgent' | 'routine';
const URGENT = new Set(['whs_sync_failing', 'whs_sync_parked', 'vault_delete_failed', 'whs_connect_failed', 'whs_consent_failed', 'security_guard_finding']);
export function alertSeverity(type: string): AlertSeverity {
  return URGENT.has(type) ? 'urgent' : 'routine';
}
export function alertChannels(type: string): readonly string[] {
  return alertSeverity(type) === 'urgent' ? ['list', 'email', 'push'] : ['list', 'email'];
}

/** Every type an edge function writes to the admin list, plus the database
 * guard's own. One list, so a typo cannot quietly open a category nobody reads;
 * the database check constraint Ben adds must name exactly these. */
export const ALERT_TYPES = [
  'verification_request', 'bulk_verification_complete', 'bulk_invites_revoked',
  'whs_sync_failing', 'whs_sync_parked', 'vault_delete_failed',
  'whs_connect_failed', 'whs_consent_failed',
  'security_guard_finding', 'definer_exposure_rose', 'tour_rankings_failed',
] as const;
