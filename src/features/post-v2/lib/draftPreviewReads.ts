/** One post_draft_media read per listed-draft snapshot, never one per row.
 * Lowest display_order owns the thumb; count includes all media in that read.
 * Existing restore/upload helpers remain independent and unchanged. */
import { supabase } from '@/integrations/supabase/client';
import { getThumbnailUrl } from '@/utils/thumbnail';
export interface DraftPreviewRow { draft_id: string; media_type: string; media_url: string; poster_url: string | null; stream_id: string | null; display_order: number | null }
export interface DraftPreview { count: number; first: DraftPreviewRow; url: string | null }
export function groupDraftPreviews(rows: readonly DraftPreviewRow[]): Record<string, DraftPreview> {
  const grouped: Record<string, DraftPreview> = {};
  for (const row of [...rows].sort((a,b) => (a.display_order ?? 0) - (b.display_order ?? 0))) {
    const found = grouped[row.draft_id];
    if (found) { found.count++; continue; }
    grouped[row.draft_id] = { first: row, count: 1, url: row.media_type === 'video' ? row.poster_url ?? (row.stream_id ? getThumbnailUrl({ streamId: row.stream_id, size: 'medium' }) : null) : row.media_url };
  }
  return grouped;
}
export async function readDraftPreviews(ids: readonly string[]) {
  if (!ids.length) return {};
  const { data, error } = await supabase.from('post_draft_media').select('draft_id,media_type,media_url,poster_url,stream_id,display_order').in('draft_id', [...ids]).order('display_order', { ascending: true });
  if (error) throw error;
  return groupDraftPreviews((data ?? []) as DraftPreviewRow[]);
}