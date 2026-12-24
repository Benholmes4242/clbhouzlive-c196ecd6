import type { FlatRow } from './championsFlatBits';

/** Brief 252 §3b: a row opens /profile/{username}, falling back to /profile/{userId}; neither = not tappable. */
export function boardRowProfile(row: Pick<FlatRow, 'username' | 'userId'>): string | null {
  const to = row.username || row.userId;
  return to ? `/profile/${to}` : null;
}
