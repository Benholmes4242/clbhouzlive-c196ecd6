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

/** Every type an EDGE function writes to the admin list, plus the database
 * guard's own. One list, so a typo cannot quietly open a category nobody reads.
 * This is NOT the whole set of stored types: database functions write more
 * (below). No check constraint is built from this list alone. */
export const ALERT_TYPES = [
  'verification_request', 'bulk_verification_complete', 'bulk_invites_revoked',
  'whs_sync_failing', 'whs_sync_parked', 'vault_delete_failed',
  'whs_connect_failed', 'whs_consent_failed',
  'security_guard_finding', 'definer_exposure_rose', 'tour_rankings_failed',
] as const;

/** Types written by database functions, as Ben listed them on 20 Dec 2026 from
 * the writer listing. INFERRED from quoted strings, not yet read from the nine
 * function bodies: no constraint goes on until each literal is confirmed from
 * source. All are routine (list plus email) until Ben says otherwise. */
export const DATABASE_ALERT_TYPES_INFERRED = [
  'invite_accepted', 'expiring_access', 'post_upload_failed', 'scheduled_post_failed',
  'scheduled_post_live', 'content_report', 'user_block', 'spatial_ref_sys_changed',
] as const;

/** The three audiences the writers use. The System notices list shows all of
 * them; a filter that left one out would hide content reports, post reports
 * and user blocks. */
export const ALERT_AUDIENCES = ['full', 'all', 'moderators'] as const;
