/**
 * Every read that a finished England Golf sync can change. One list, used by
 * the manage screen's "Sync now" and by the refresh on opening the handicap
 * screen, so the two can never refresh different things.
 */
import type { QueryClient } from '@tanstack/react-query';
import { whsKeys } from './hooks';

export function invalidateAfterSync(queryClient: QueryClient, userId: string | undefined, connectionId: string | undefined): void {
  if (userId) {
    queryClient.invalidateQueries({ queryKey: whsKeys.connection(userId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.friendLeaderboard(userId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.friendWindowRankings(userId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.friendsActivity(userId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.friendCourseBests(userId) });
  }
  if (connectionId) {
    queryClient.invalidateQueries({ queryKey: whsKeys.trend(connectionId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.lastRound(connectionId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.counters(connectionId) });
    queryClient.invalidateQueries({ queryKey: whsKeys.allScores(connectionId) });
    queryClient.invalidateQueries({ queryKey: ['whs-imported-counts', connectionId] });
  }
  queryClient.invalidateQueries({ queryKey: ['whs-round-detail'] });
  queryClient.invalidateQueries({ queryKey: ['profile'] });
  queryClient.invalidateQueries({ queryKey: ['user-profile'] });
}
