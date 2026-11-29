/** Business ids never enter personal identity caches; sibling rows share the
 * session batch and failed reads settle to no tick. Explicit server flags win. */
import type { ReactNode } from 'react';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { useVerifiedBusinesses } from './useVerifiedBusinesses';
import './pro-label.css';

export function BusinessName({ businessId, verified, children, flow }: { businessId?: string | null; verified?: boolean | null; children: ReactNode; flow?: 'text' }) {
  const { members } = useVerifiedBusinesses(verified == null ? [businessId] : []);
  return <span className={flow ? 'pro-inline-name' : 'pro-member-name'} data-flow={flow}>{children}{(verified ?? (!!businessId && members.has(businessId))) && <VerifiedBadge size="sm" />}</span>;
}