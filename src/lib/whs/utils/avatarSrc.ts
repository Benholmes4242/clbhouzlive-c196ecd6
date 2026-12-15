/**
 * Pick the avatar source for a friend-shaped record.
 *
 * England Golf's image link is never used (ruling, 15 Dec 2026): rendering it
 * loads the picture from England Golf's servers on every open. The first
 * argument is kept so call sites stay as they are, and is ignored.
 * Tier 1: clbhouz profile photo (user_profiles.profile_photo_url)
 * Tier 2: null (caller renders the app's own fallback)
 */
export function pickAvatarSrc(
  _whsThumb: string | null | undefined,
  clbhouzPhoto: string | null | undefined,
): string | null {
  return clbhouzPhoto || null;
}
