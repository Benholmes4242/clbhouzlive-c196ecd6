/** Sibling mark placed straight after a caller's untouched name element, in the
 * parent that holds the Verified badge. A verified pro shows PRO only (PRO
 * already means verified); otherwise verified WAGR identity shows AM before
 * falling back to the existing verified tick. Neither mark uses results visibility. */
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { useProMembers } from './useProMembers';
import { ProLabel } from './ProLabel';
import { useVerifiedMembers } from './useVerifiedMembers';
import { useAmateurMembers } from '@/features/amateur-ranking/useAmateurMembers';
import { MemberStatusMark } from './StatusMark';

export function ProOrVerifiedMark({ userId, verified, name, tickClassName }: { userId?: string | null; verified?: boolean | null; name?: string; /** Class for the fallback tick only, so a caller keeps its tick layout. */ tickClassName?: string }) {
  const { members } = useProMembers([userId]);
  const { members: amateurs } = useAmateurMembers([userId]);
  const { members: cachedVerified } = useVerifiedMembers([userId]);
  if (userId && members.has(userId)) return <ProLabel userId={userId} name={name} surface="mark" />;
  if (userId && amateurs.has(userId)) return <ProLabel kind="am" userId={userId} name={name} surface="mark" />;
  /* Brief 241: the tick as before, then the member's status plate if they hold one. */
  return <>{verified || (userId && cachedVerified.has(userId)) ? <VerifiedBadge size="sm" className={tickClassName} /> : null}<MemberStatusMark userId={userId} name={name} /></>;
}
