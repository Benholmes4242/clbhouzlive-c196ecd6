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
