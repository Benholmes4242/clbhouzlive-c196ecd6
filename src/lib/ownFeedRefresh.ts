/** Brief 131 — dependency-free signal that the viewer's own feed posts may have
 * changed (composer completed, staged post/review published). useOwnFeedPosts listens. */
export const OWN_FEED_REFRESH_EVENT = 'clbhouz-own-feed-refresh';
export function requestOwnFeedRefresh(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(OWN_FEED_REFRESH_EVENT));
}
