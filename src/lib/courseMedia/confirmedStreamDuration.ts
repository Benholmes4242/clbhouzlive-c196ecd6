/**
 * Brief 62 rulings §4: a tagged hole/place video copies a duration only when
 * the same Stream video already has a confirmed one on another row:
 * - post_media with that stream_id, processing_status not pending/processing/error
 *   and processing_error null; or
 * - course_hole_media / course_place_media with that stream_id and a non-null duration.
 * Otherwise null (§A.2). Never the phone's figure. Any read failure → null.
 */
import { supabase } from '@/integrations/supabase/client';

type Row = { duration_seconds?: number | null; processing_status?: string | null; processing_error?: string | null };
const UNREADY = ['pending', 'processing', 'error'];

export function pickConfirmedDuration(posts: readonly Row[], tags: readonly Row[]): number | null {
  const post = posts.find(r => r.duration_seconds != null && !UNREADY.includes(r.processing_status ?? '') && r.processing_error == null);
  if (post) return Number(post.duration_seconds);
  const tag = tags.find(r => r.duration_seconds != null);
  return tag ? Number(tag.duration_seconds) : null;
}

async function read(table: 'post_media' | 'course_hole_media' | 'course_place_media', cols: string, streamId: string): Promise<Row[]> {
  try {
    const { data, error } = await (supabase.from(table) as any).select(cols).eq('stream_id', streamId).limit(20);
    return error || !Array.isArray(data) ? [] : data as Row[];
  } catch { return []; }
}

export async function confirmedStreamDuration(streamId: string | null | undefined): Promise<number | null> {
  if (!streamId) return null;
  const [posts, holes, places] = await Promise.all([
    read('post_media', 'duration_seconds, processing_status, processing_error', streamId),
    read('course_hole_media', 'duration_seconds', streamId),
    read('course_place_media', 'duration_seconds', streamId),
  ]);
  return pickConfirmedDuration(posts, [...holes, ...places]);
}
