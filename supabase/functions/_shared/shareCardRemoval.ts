/** The one owner of a round share card's address and of its removal.
 *
 * A card is the public picture of a posted round: the member's name, the
 * course and the score, at share-cards/round/{post id}.png. The post is the
 * only thing that points at it, so it goes when the post goes.
 *
 * Rules (Ben, 17 Dec 2026):
 *  - only round/{post id}.png is ever removed, never a listing or a folder;
 *  - only once the post no longer exists, re-read here with the service role,
 *    so a caller's word is never taken for it. A post that cannot be read is
 *    treated as still there and its card is kept;
 *  - every removal writes one log line.
 * A card removed in error is redrawn by generate-round-share-card. */
export const SHARE_CARD_BUCKET = 'share-cards';
export const shareCardPath = (postId: string) => 'round/' + postId + '.png';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHUNK = 100;

export interface ShareCardRemoval {
  asked: number;
  /** Paths that were in the store and are now gone. */
  removed: string[];
  /** Post ids whose post still exists (or could not be read): card kept. */
  kept: string[];
  /** Post ids whose removal the store refused. */
  failed: string[];
  errors: string[];
}

// deno-lint-ignore no-explicit-any
type Admin = any;

export async function removeShareCardsForDeletedPosts(
  admin: Admin,
  postIds: readonly string[],
  source: string,
): Promise<ShareCardRemoval> {
  const ids = [...new Set(postIds.filter((id) => typeof id === 'string' && UUID.test(id)).map((id) => id.toLowerCase()))];
  const out: ShareCardRemoval = { asked: ids.length, removed: [], kept: [], failed: [], errors: [] };

  for (let i = 0; i < ids.length; i += CHUNK) {
    const part = ids.slice(i, i + CHUNK);
    const { data: alive, error: readError } = await admin.from('posts').select('id').in('id', part);
    if (readError || !Array.isArray(alive)) {
      // Not proven gone: keep every card in this part.
      out.kept.push(...part);
      out.errors.push('posts unreadable: ' + (readError?.message ?? 'no rows returned'));
      continue;
    }
    const stillThere = new Set(alive.map((r: { id: string }) => String(r.id).toLowerCase()));
    const gone = part.filter((id) => !stillThere.has(id));
    out.kept.push(...part.filter((id) => stillThere.has(id)));
    if (!gone.length) continue;

    const { data: removed, error: removeError } = await admin.storage.from(SHARE_CARD_BUCKET).remove(gone.map(shareCardPath));
    if (removeError) {
      out.failed.push(...gone);
      out.errors.push('remove refused: ' + removeError.message);
      continue;
    }
    for (const file of (removed ?? []) as Array<{ name?: string }>) {
      if (!file?.name) continue;
      out.removed.push(file.name);
      console.log('[share-card-removal] removed ' + SHARE_CARD_BUCKET + '/' + file.name + ' (' + source + ')');
    }
  }

  console.log('[share-card-removal] ' + source + ': asked ' + out.asked + ', removed ' + out.removed.length +
    ', kept ' + out.kept.length + ', failed ' + out.failed.length);
  for (const e of out.errors) console.error('[share-card-removal] ' + source + ': ' + e);
  return out;
}
