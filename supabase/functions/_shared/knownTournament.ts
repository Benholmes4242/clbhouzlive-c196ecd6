// Brief 236. A caller's tournament id is looked up in sr_tournaments before
// any Sportradar request is made for the leaderboard, summary, scorecards,
// tee times or hole statistics (Brief 237). The backfill actions are unchanged.
// No imports on purpose: the module is unit-tested under vitest.
export const TOURNAMENT_CHECKED_ACTIONS: readonly string[] = ['leaderboard', 'summary', 'scorecards', 'tee_times', 'hole_stats'];

/** True when the action carries a tournament id that is not one of ours. */
export async function unknownTournament(db: any, action: unknown, tournamentId: unknown): Promise<boolean> {
  if (typeof action !== 'string' || !TOURNAMENT_CHECKED_ACTIONS.includes(action)) return false;
  if (tournamentId === undefined || tournamentId === null || tournamentId === '') return false;
  if (typeof tournamentId !== 'string') return true;
  const { data, error } = await db.from('sr_tournaments').select('id').eq('sr_id', tournamentId).maybeSingle();
  return Boolean(error) || !data;
}
