// Brief 238 (Ben, 21 Dec 2026). Account deletion removes only the member's
// own files. The addresses in a member's rows are member-written, so a row can
// point at another member's file or Stream video; this decides, between
// enumeration and the manifest, which collected refs may be deleted.
//
// (a) A storage ref is considered only in MEMBER_MEDIA_BUCKETS; any other
//     bucket is never deleted by this path.
// (b) A Stream id or storage ref is deleted only when no OTHER member's row in
//     the same seven sources refers to it (Stream: a stream_id column or any
//     address containing the id; storage: any address containing bucket/key).
//     The deleting member's own rows do not count.
// (c) A check that cannot be read deletes nothing (fail closed).
//
// The database filter only narrows the read; the match itself is made here on
// the returned rows, so a wide filter can never cause a deletion.
// No imports on purpose: unit-tested under vitest.

/** Buckets the seven sources' own uploads were written to (see the Brief 238
 * report for where each is written). Nothing outside this list is deleted. */
export const MEMBER_MEDIA_BUCKETS: readonly string[] = [
  'avatars',
  'profile-images',
  'profile-media',
  'profile-backgrounds',
  'post-media',
  'course-media',
  'course-review-media',
  'comment-images',
];

export const OWNERSHIP_CHUNK = 10;
export const OWNERSHIP_ROW_CAP = 1000;

type Row = Record<string, unknown>;
type Answer = { data: Row[] | null; error: { message?: string } | null };
// deno-lint-ignore no-explicit-any
type Db = { from: (table: string) => any };

interface Source {
  /** The table read (named `from`: the Brief 173 guard reserves `table:` for realtime). */
  from: string;
  streamCol: string | null;
  urlCols: string[];
  /** Column on the row itself that names the member, when there is one. */
  ownerCol: string | null;
  /** Parent row that names the member, when the row itself does not. */
  parent: { fk: string; from: string; ownerCol: string } | null;
}

/** The seven sources delete-account enumerates, with how each names its member. */
export const OWNERSHIP_SOURCES: readonly Source[] = [
  { from: 'post_media', streamCol: 'stream_id', urlCols: ['media_url', 'poster_url'], ownerCol: null, parent: { fk: 'post_id', from: 'posts', ownerCol: 'user_id' } },
  { from: 'course_review_media', streamCol: 'stream_id', urlCols: ['media_url', 'poster_url'], ownerCol: 'owner_user_id', parent: { fk: 'review_id', from: 'course_ratings', ownerCol: 'user_id' } },
  { from: 'course_media', streamCol: null, urlCols: ['media_url'], ownerCol: 'user_id', parent: null },
  { from: 'profile_media', streamCol: null, urlCols: ['media_url', 'thumbnail_url', 'header_extended_url', 'header_strip_url'], ownerCol: 'user_id', parent: null },
  { from: 'post_draft_media', streamCol: 'stream_id', urlCols: ['media_url', 'poster_url'], ownerCol: null, parent: { fk: 'draft_id', from: 'post_drafts', ownerCol: 'user_id' } },
  { from: 'comments_v2', streamCol: null, urlCols: ['media_url'], ownerCol: 'user_id', parent: null },
  { from: 'user_profiles', streamCol: null, urlCols: ['profile_photo_url', 'cover_photo_url', 'header_photo_url', 'background_image_url', 'profile_video_url', 'profile_video_thumbnail_url', 'logo_url'], ownerCol: 'id', parent: null },
];

export interface OwnedAssets {
  streamIds: string[];
  storageKeys: string[];
  skipped: number;
  skipped_shared: number;
  skipped_bucket: number;
  skipped_check_failed: number;
}

interface Ref { kind: 'stream' | 'storage'; ref: string; needles: string[] }

export function bucketOf(storageRef: string): string {
  const slash = storageRef.indexOf('/');
  return slash <= 0 ? '' : storageRef.slice(0, slash);
}

/** Every way an address may spell this ref: as collected, and with each path
 * part percent-encoded (the collected key is decoded). Lower-cased. */
export function needlesFor(kind: 'stream' | 'storage', ref: string): string[] {
  if (kind === 'stream') return [ref.toLowerCase()];
  let encoded = ref;
  try { encoded = ref.split('/').map((p) => encodeURIComponent(p)).join('/'); } catch (_) { /* keep as collected */ }
  return [...new Set([ref.toLowerCase(), encoded.toLowerCase()])];
}

function decoded(text: string): string {
  try { return decodeURIComponent(text); } catch (_) { return text; }
}

/** True when this row refers to the ref: its stream id, or any address
 * holding the id or bucket/key (as written or percent-decoded). */
export function rowRefersTo(row: Row, source: Source, ref: Ref): boolean {
  if (ref.kind === 'stream' && source.streamCol) {
    const sid = row[source.streamCol];
    if (typeof sid === 'string' && sid.toLowerCase() === ref.needles[0]) return true;
  }
  for (const col of source.urlCols) {
    const value = row[col];
    if (typeof value !== 'string' || !value) continue;
    const forms = [value.toLowerCase(), decoded(value).toLowerCase()];
    if (ref.needles.some((n) => forms.some((f) => f.includes(n)))) return true;
  }
  return false;
}

// A value inside a PostgREST or() filter: quoted, with " and \ escaped.
function quoted(pattern: string): string {
  return `"${pattern.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** The or() filter that narrows one source to rows that may mention the refs. */
export function sourceFilter(source: Source, refs: Ref[]): string {
  const parts: string[] = [];
  for (const r of refs) {
    if (r.kind === 'stream' && source.streamCol) parts.push(`${source.streamCol}.eq.${r.ref}`);
    for (const col of source.urlCols) {
      for (const n of r.needles) parts.push(`${col}.ilike.${quoted(`*${n}*`)}`);
    }
  }
  return parts.join(',');
}

/** Refs in this chunk another member's row refers to. Throws when any read
 * fails or may be cut short, so the caller skips the whole chunk. */
async function sharedInChunk(db: Db, targetId: string, refs: Ref[]): Promise<Set<string>> {
  const shared = new Set<string>();
  for (const source of OWNERSHIP_SOURCES) {
    const cols = [...new Set([
      ...(source.streamCol ? [source.streamCol] : []), ...source.urlCols,
      ...(source.ownerCol ? [source.ownerCol] : []), ...(source.parent ? [source.parent.fk] : []),
    ])].join(',');
    const { data, error } = await db.from(source.from).select(cols)
      .or(sourceFilter(source, refs)).limit(OWNERSHIP_ROW_CAP) as Answer;
    if (error || !Array.isArray(data)) throw new Error(`${source.from}: ${error?.message ?? 'no rows returned'}`);
    if (data.length >= OWNERSHIP_ROW_CAP) throw new Error(`${source.from}: too many rows to check`);
    if (!data.length) continue;

    // Members named by a parent row (the post, review or draft).
    const parentOwner = new Map<string, string | null>();
    if (source.parent) {
      const ids = [...new Set(data.map((r) => r[source.parent!.fk]).filter((v): v is string => typeof v === 'string' && !!v))];
      for (let i = 0; i < ids.length; i += 200) {
        const { data: parents, error: pErr } = await db.from(source.parent.from)
          .select(`id,${source.parent.ownerCol}`).in('id', ids.slice(i, i + 200)) as Answer;
        if (pErr || !Array.isArray(parents)) throw new Error(`${source.parent.from}: ${pErr?.message ?? 'no rows returned'}`);
        for (const p of parents) parentOwner.set(String(p.id), (p[source.parent.ownerCol] as string | null) ?? null);
      }
    }

    for (const row of data) {
      const owners: string[] = [];
      const direct = source.ownerCol ? row[source.ownerCol] : null;
      if (typeof direct === 'string' && direct) owners.push(direct);
      const fk = source.parent ? row[source.parent.fk] : null;
      if (typeof fk === 'string' && fk) {
        const viaParent = parentOwner.get(fk);
        if (viaParent) owners.push(viaParent);
      }
      // A row that names no member, or only the deleting member, does not count.
      if (!owners.some((o) => o !== targetId)) continue;
      for (const r of refs) if (!shared.has(r.ref) && rowRefersTo(row, source, r)) shared.add(r.ref);
    }
  }
  return shared;
}

/** Which of the collected refs may be deleted. Never throws. */
export async function filterOwnedAssets(
  db: Db,
  targetId: string,
  found: { streamIds: Iterable<string>; storageKeys: Iterable<string> },
  buckets: readonly string[] = MEMBER_MEDIA_BUCKETS,
): Promise<OwnedAssets> {
  const out: OwnedAssets = { streamIds: [], storageKeys: [], skipped: 0, skipped_shared: 0, skipped_bucket: 0, skipped_check_failed: 0 };
  const refs: Ref[] = [];
  for (const id of new Set(found.streamIds)) {
    if (typeof id === 'string' && id) refs.push({ kind: 'stream', ref: id, needles: needlesFor('stream', id) });
  }
  for (const key of new Set(found.storageKeys)) {
    if (typeof key !== 'string' || !key) continue;
    if (!buckets.includes(bucketOf(key))) { out.skipped_bucket++; continue; }
    refs.push({ kind: 'storage', ref: key, needles: needlesFor('storage', key) });
  }
  for (let i = 0; i < refs.length; i += OWNERSHIP_CHUNK) {
    const chunk = refs.slice(i, i + OWNERSHIP_CHUNK);
    let shared: Set<string>;
    try {
      if (!targetId) throw new Error('no member');
      shared = await sharedInChunk(db, targetId, chunk);
    } catch (e) {
      console.error(JSON.stringify({ event: 'deletion_ownership_check_failed', user_id: targetId, refs: chunk.length, detail: String((e as Error)?.message ?? e).slice(0, 200) }));
      out.skipped_check_failed += chunk.length;
      continue;
    }
    for (const r of chunk) {
      if (shared.has(r.ref)) { out.skipped_shared++; continue; }
      (r.kind === 'stream' ? out.streamIds : out.storageKeys).push(r.ref);
    }
  }
  out.skipped = out.skipped_shared + out.skipped_bucket + out.skipped_check_failed;
  return out;
}
