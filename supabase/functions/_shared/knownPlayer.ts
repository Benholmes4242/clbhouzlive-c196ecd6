// Brief 240. A caller's player id is looked up in sr_players before any
// Sportradar request or database write is made for a player profile. An id
// that is not text, is empty, is longer than 100 characters or is not one of
// ours is refused, and so is a read that fails. Other actions are untouched.
// No imports on purpose: the module is unit-tested under vitest.
export const PLAYER_CHECKED_ACTIONS: readonly string[] = ['player_profile'];
export const PLAYER_ID_MAX_CHARS = 100;

/** True when the action needs a player id and the one given is not one of ours. */
export async function unknownPlayer(db: any, action: unknown, playerId: unknown): Promise<boolean> {
  if (typeof action !== 'string' || !PLAYER_CHECKED_ACTIONS.includes(action)) return false;
  if (typeof playerId !== 'string' || playerId.trim().length === 0 || playerId.length > PLAYER_ID_MAX_CHARS) return true;
  const { data, error } = await db.from('sr_players').select('id').eq('sr_id', playerId).maybeSingle();
  return Boolean(error) || !data;
}
