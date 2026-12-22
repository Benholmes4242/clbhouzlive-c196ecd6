/** Brief 245 ruling — the Top coach line shares the golfers' hero slot and
 *  Ben's first-paint rule: the choice is taken once, when the hero is first
 *  ready for this member, and neither a late answer nor a refetch changes it
 *  on that visit. The page holds the hero for the read inside the existing
 *  800ms allowance; this only freezes what was known at that moment. */
import { useRef } from 'react';
import type { CoachStatus } from './coachStatusTypes';

export function useCoachHeroLine(userId: string | undefined, heroReady: boolean, held: CoachStatus | null): CoachStatus | null {
  const choice = useRef<{ userId: string; status: CoachStatus | null } | null>(null);
  if (!userId || !heroReady) {
    if (choice.current && choice.current.userId !== userId) choice.current = null;
    return null;
  }
  if (choice.current?.userId !== userId) choice.current = { userId, status: held };
  return choice.current.status;
}
