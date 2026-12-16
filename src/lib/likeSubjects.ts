/* BRIEF 208 §1 — THE POST PATH'S MISSING KEY (its own module, so a surface
   or test that only needs the pairing never pulls in the engagement cache).
   A round card in Clubhouse (and on a profile's Posts tab) likes through the
   POST path (useLikeMutation -> toggle_post_like), which holds only the post
   id, while that card's "celebrated" line reads its roster under
   ['post-likes', SCORE_ID, 'round']. The first like enabled that read while
   the write was still in flight, it cached an empty list, and nothing on the
   post path ever refreshed it: "1 celebrated this round" until restart.
   The surface that mounts the reader knows both ids, so it records the pair
   here and the post path seeds and invalidates that exact key. Never guessed:
   a post with no recorded subject seeds nothing extra. */
export interface LikeSubject { id: string; source: 'round' | 'review' }
const likeSubjects = new Map<string, Map<string, LikeSubject>>();

export function registerLikeSubject(postId: string | null | undefined, subjectId: string | null | undefined, source: LikeSubject['source']): void {
  if (!postId || !subjectId) return;
  let forPost = likeSubjects.get(postId);
  if (!forPost) { forPost = new Map(); likeSubjects.set(postId, forPost); }
  forPost.set(`${source}:${subjectId}`, { id: subjectId, source });
}

export function likeSubjectsOf(postId: string | null | undefined): LikeSubject[] {
  if (!postId) return [];
  return [...(likeSubjects.get(postId)?.values() ?? [])];
}

/** Tests only. */
export function __resetLikeSubjects(): void { likeSubjects.clear(); }
