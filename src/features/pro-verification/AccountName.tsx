/** Brief 53: actor-aware names keep business ids out of member caches.
 * Personal precedence belongs to ProMemberName; business reads share the
 * session-scoped batched verification cache and never yield PRO/AM. */
import type { ReactNode } from 'react';
import { ProMemberName } from './ProLabel';
import { BusinessName } from './BusinessName';
export { BusinessName } from './BusinessName';

export function AccountName({ actorType, actorId, verified, children }: { actorType?: string | null; actorId?: string | null; verified?: boolean | null; children: ReactNode }) {
  return actorType === 'business'
    ? <BusinessName businessId={actorId} verified={verified}>{children}</BusinessName>
    : <ProMemberName userId={actorId} verified={verified}>{children}</ProMemberName>;
}