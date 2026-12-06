/** The query-provider boundary stays outside ProfileHero; only a verified teaching pro mounts this reader. */
import { cloneElement, type ReactElement, type ComponentProps } from 'react';
import { ProfileHero } from '@/components/profile/hero/ProfileHero';
import { useCoachResults } from './hooks';
type HeroProps = ComponentProps<typeof ProfileHero>;
function SettledTeachingHero({ userId, viewerId, children }: { userId: string; viewerId: string; children: ReactElement<HeroProps> }) {
  const q = useCoachResults({ coachUserId: userId }, viewerId);
  return cloneElement(children, { coachingResults: q.isSuccess && !q.isError ? q.data : null });
}
export function TeachingProHero({ enabled, userId, viewerId, children }: { enabled: boolean; userId: string; viewerId?: string; children: ReactElement<HeroProps> }) {
  return enabled && viewerId ? <SettledTeachingHero userId={userId} viewerId={viewerId}>{children}</SettledTeachingHero> : children;
}