/** Profile/status reads start together in ProfilePageV2. This visit-local
 * snapshot extends its existing ready gate, never the hero's geometry.
 * Once painted, neither a late result nor a refetch can change the line.
 * The deadline starts when the profile is ready, not when status starts. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MemberStatus, StatusTier } from './statusTypes';

export const STATUS_HERO_WAIT_MS = 800;
type HeldStatus = MemberStatus & { tier: StatusTier };
type Decision = { userId: string; generation: number; status: HeldStatus | null };

export function useStatusHeroReady({ userId, profileReady, eligibilityReady, eligible, statusSettled, status }: {
  userId: string | undefined;
  profileReady: boolean;
  eligibilityReady: boolean;
  eligible: boolean;
  statusSettled: boolean;
  status: HeldStatus | null;
}) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const target = useRef(userId);
  const visit = useRef(0);
  const started = useRef<{ userId: string; at: number } | null>(null);
  if (target.current !== userId) {
    target.current = userId;
    visit.current += 1;
    started.current = null;
  }
  const generation = visit.current;
  if (userId && profileReady && !started.current) started.current = { userId, at: performance.now() };
  const ready = !!userId && decision?.userId === userId && decision.generation === generation;

  useLayoutEffect(() => {
    if (!userId || !profileReady || ready || !eligibilityReady) return;
    if (!eligible || statusSettled) {
      const expired = performance.now() - started.current!.at >= STATUS_HERO_WAIT_MS;
      setDecision({ userId, generation, status: eligible && !expired ? status : null });
    }
  }, [userId, generation, profileReady, ready, eligibilityReady, eligible, statusSettled, status]);

  useEffect(() => {
    if (!userId || !profileReady || !started.current) return;
    const timer = setTimeout(() => {
      setDecision((previous) => previous?.userId === userId && previous.generation === generation ? previous : { userId, generation, status: null });
    }, Math.max(0, STATUS_HERO_WAIT_MS - (performance.now() - started.current.at)));
    return () => clearTimeout(timer);
  }, [userId, generation, profileReady]);

  return { ready, status: ready ? decision.status : null };
}