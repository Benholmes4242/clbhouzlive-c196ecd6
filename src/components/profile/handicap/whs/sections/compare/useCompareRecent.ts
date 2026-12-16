/**
 * useCompareRecent - THE ONE definition of "who have I played with recently".
 *
 * Extracted so the Circle entry panel (three rows) and the compare sheet's
 * list state (six rows) cannot disagree about who "recent" is, or in what
 * order. Two implementations of this would drift, and this project has already
 * had two surfaces disagree about a leaderboard rank on device.
 *
 * SOURCE: useFriendLeaderboard - the same hook the deleted FriendsLeaderboardSection
 * calls with the same argument, so React Query serves it from cache.
 * Self excluded, clbhouz members only, sorted by last_round_played_at.
 *
 * IDENTITY: names and photos come from user_profiles via useCompareIdentities,
 * NEVER from the leaderboard's England Golf friend_name (surname-first). An
 * unresolved member holds a name of null - a shell, never furniture.
 *
 * STATE: the returned list carries `status` and `retry`, so a caller can tell a
 * read in flight ('loading') and a failed read ('failed') from a member who
 * genuinely has nobody here ('empty'). It stays an array so existing callers
 * and their mocks keep working; a list without a status counts as settled.
 */
import React from 'react';
import { useFriendLeaderboard } from '@/lib/whs/hooks';
import { formatRelativeAgo } from '@/i18n/format';
import { useCompareIdentities } from './useCompareIdentities';
import type { ComparePerson } from './ComparePersonRow';
import type { CompareRecentList, CompareRecentStatus } from './compareRecentStatus';

export interface CompareRecentEntry extends ComparePerson {
  /** ISO date of the most recent round, for callers rendering recency alone. */
  lastPlayedAt: string | null;
  lastCourseName: string | null;
}

export function useCompareRecent(
  viewerUserId: string | undefined,
  limit: number,
  enabled = true,
): CompareRecentList {
  const { data: leaderboard, isPending, isError, refetch } = useFriendLeaderboard(viewerUserId);

  const rows = React.useMemo(
    () =>
      (leaderboard ?? [])
        .filter((e) => !e.is_self && !!e.friend_user_id && e.is_clbhouz_user)
        .sort((a, b) =>
          (b.last_round_played_at ?? '').localeCompare(a.last_round_played_at ?? ''),
        )
        .slice(0, limit),
    [leaderboard, limit],
  );

  const { data: identities } = useCompareIdentities(
    rows.map((e) => e.friend_user_id as string),
    enabled,
  );

  // Rows already read stay on screen through a failed refresh; with nothing
  // read, a failure is 'failed' and a read in flight is 'loading' - never 'empty'.
  const status: CompareRecentStatus =
    leaderboard === undefined
      ? isError || !isPending ? 'failed' : 'loading'
      : rows.length > 0 ? 'ready' : 'empty';

  return React.useMemo<CompareRecentList>(
    () => {
      const list: CompareRecentList = rows.map((e) => {
        const id = identities?.[e.friend_user_id as string];
        return {
          userId: e.friend_user_id as string,
          name: id?.name ?? null,
          avatarUrl: id?.avatarUrl ?? e.friend_profile_photo_url ?? null,
          index: e.friend_handicap_index,
          lastPlayedAt: e.last_round_played_at ?? null,
          lastCourseName: e.last_round_course_name ?? null,
          contextLine:
            [
              e.last_round_played_at
                ? formatRelativeAgo(e.last_round_played_at, { yesterday: true })
                : '',
              e.last_round_course_name ?? '',
            ]
              .filter(Boolean)
              .join(' . ') || null,
        };
      });
      list.status = status;
      list.retry = () => { void refetch(); };
      return list;
    },
    [rows, identities, status, refetch],
  );
}
