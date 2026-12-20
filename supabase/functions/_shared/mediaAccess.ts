// Brief 228 5b/5e. Who may see a member's media, decided from the database,
// never from the request. One rule for the club media list and for video
// details, so the two cannot drift.
// No imports on purpose: the decision is unit-tested under vitest.

type Client = { from: (table: string) => any };

export interface PostAudience {
  user_id: string;
  status: string | null;
  visibility: string | null;
  moderation_hidden?: boolean | null;
}
export interface Relation { friends: Set<string>; following: Set<string>; friendsOnly: Set<string> }

/** A post's media: the owner always; otherwise only a published post that is
 * not hidden, open to everyone, or to followers when the caller follows the
 * owner, or to friends when they are accepted friends. A friends-only member
 * (user_profiles.is_public = false) is seen only by accepted friends. */
export function postVisibleTo(post: PostAudience, callerId: string, rel: Relation): boolean {
  if (post.user_id === callerId) return true;
  if (post.status !== 'published' || post.moderation_hidden === true) return false;
  const friend = rel.friends.has(post.user_id);
  if (rel.friendsOnly.has(post.user_id) && !friend) return false;
  if (post.visibility === 'anyone') return true;
  if (friend) return true;
  if (post.visibility === 'followers') return rel.following.has(post.user_id);
  return false;
}

/** A review's media: the owner always; otherwise hidden when the owner is a
 * friends-only member the caller is not an accepted friend of. */
export function ownerVisibleTo(ownerId: string, callerId: string, rel: Relation): boolean {
  if (ownerId === callerId) return true;
  return !rel.friendsOnly.has(ownerId) || rel.friends.has(ownerId);
}

/** Reads, for the given owners: which are friends-only, which are the
 * caller's accepted friends (either direction), and which the caller follows.
 * Any failed read fails closed: the owner is treated as friends-only and
 * unrelated. */
export async function loadRelation(svc: Client, callerId: string, ownerIds: string[]): Promise<Relation> {
  const owners = [...new Set(ownerIds.filter((id) => id && id !== callerId))];
  const rel: Relation = { friends: new Set(), following: new Set(), friendsOnly: new Set() };
  if (owners.length === 0) return rel;
  const [profiles, mine, theirs, follows] = await Promise.all([
    svc.from('user_profiles').select('id, is_public').in('id', owners),
    svc.from('user_friends').select('friend_id').eq('user_id', callerId).eq('status', 'accepted').in('friend_id', owners),
    svc.from('user_friends').select('user_id').eq('friend_id', callerId).eq('status', 'accepted').in('user_id', owners),
    svc.from('user_follows').select('following_id').eq('follower_id', callerId).in('following_id', owners),
  ]);
  if (profiles.error) owners.forEach((id) => rel.friendsOnly.add(id));
  else {
    const known = new Map<string, boolean | null>((profiles.data ?? []).map((p: any) => [p.id, p.is_public]));
    for (const id of owners) if (known.get(id) !== true) rel.friendsOnly.add(id);
  }
  if (!mine.error) for (const r of mine.data ?? []) rel.friends.add(r.friend_id);
  if (!theirs.error) for (const r of theirs.data ?? []) rel.friends.add(r.user_id);
  if (!follows.error) for (const r of follows.data ?? []) rel.following.add(r.following_id);
  return rel;
}

/** May this caller read the details of this video? Yes when they uploaded it
 * (the creator Cloudflare stamped at upload), or when it sits on something
 * they can see: their own draft, a post they may see, a review, or the public
 * course and editorial libraries. Anything else, an arbitrary id included, no. */
export async function canAccessStream(
  svc: Client,
  callerId: string,
  uid: string,
  stampedCreator: string | null | undefined,
): Promise<boolean> {
  if (stampedCreator && stampedCreator === callerId) return true;

  const posts = await svc.from('post_media')
    .select('posts!inner(user_id, status, visibility, moderation_hidden)')
    .eq('stream_id', uid).limit(20);
  const postRows: PostAudience[] = posts.error ? [] : (posts.data ?? []).map((r: any) => r.posts).filter(Boolean);
  const reviews = await svc.from('course_review_media').select('owner_user_id').eq('stream_id', uid).limit(20);
  const reviewOwners: string[] = reviews.error ? [] : (reviews.data ?? []).map((r: any) => r.owner_user_id).filter(Boolean);

  if (postRows.length || reviewOwners.length) {
    const rel = await loadRelation(svc, callerId, [...postRows.map((p) => p.user_id), ...reviewOwners]);
    if (postRows.some((p) => postVisibleTo(p, callerId, rel))) return true;
    if (reviewOwners.some((id) => ownerVisibleTo(id, callerId, rel))) return true;
  }

  const draft = await svc.from('post_draft_media').select('post_drafts!inner(user_id)').eq('stream_id', uid).limit(5);
  if (!draft.error && (draft.data ?? []).some((r: any) => r.post_drafts?.user_id === callerId)) return true;

  // Public by design: the course hole and place libraries and editorial moments.
  for (const table of ['course_hole_media', 'course_place_media', 'tour_hub_dispatch_moments', 'explore_moments']) {
    const row = await svc.from(table).select('stream_id').eq('stream_id', uid).limit(1);
    if (!row.error && (row.data ?? []).length > 0) return true;
  }
  return false;
}

export const STREAM_UID = /^[a-f0-9]{32}$/i;
