/** Brief 235 — the yearly-title reads, beside useHonours.ts. Each returns
 *  nothing on error, so a failed read hides the titles surfaces and never
 *  breaks the page. */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { MemberTitles, TitleCourse, TitleDetail, UnseenTitle } from './titleTypes';

export const titlesKeys = {
  member: (userId: string) => ['member-titles', userId] as const,
  detail: (kind: string, scope: string, year: number) => ['title-detail', kind, scope, year] as const,
  courses: (kind: string, scope: string) => ['title-courses-to-review', kind, scope] as const,
  unseen: ['titles-unseen'] as const,
};

export const TITLE_COURSES_LIMIT = 30;

const asObject = <T,>(value: unknown): T | null => (value && typeof value === 'object' && !Array.isArray(value) ? (value as T) : null);
const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export function useMemberTitles(userId: string | null | undefined) {
  return useQuery({
    queryKey: titlesKeys.member(userId ?? ''),
    enabled: !!userId,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<MemberTitles | null> => {
      try {
        const { data, error } = await supabase.rpc('get_member_titles', { p_user_id: userId as string });
        if (error) return null;
        const out = asObject<MemberTitles>(data);
        if (!out) return null;
        return { ...out, held: list(out.held), races: list(out.races), top100_progress: list(out.top100_progress) };
      } catch { return null; }
    },
  });
}

export function useTitleDetail(kind: string | null | undefined, scope: string | null | undefined, year: number | null | undefined) {
  return useQuery({
    queryKey: titlesKeys.detail(kind ?? '', scope ?? '', year ?? 0),
    enabled: !!kind && !!scope && !!year,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<TitleDetail | null> => {
      try {
        const { data, error } = await supabase.rpc('get_title_detail', { p_kind: kind as string, p_scope_key: scope as string, p_year: year as number });
        if (error) return null;
        const out = asObject<TitleDetail>(data);
        return out ? { ...out, standings: list(out.standings), you: asObject(out.you) } : null;
      } catch { return null; }
    },
  });
}

export function useTitleCoursesToReview(kind: string, scope: string, enabled: boolean) {
  return useQuery({
    queryKey: titlesKeys.courses(kind, scope),
    enabled: enabled && !!kind && !!scope,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<TitleCourse[] | null> => {
      try {
        const { data, error } = await supabase.rpc('get_title_courses_to_review', { p_kind: kind, p_scope_key: scope, p_limit: TITLE_COURSES_LIMIT });
        if (error || !Array.isArray(data)) return null;
        return data as unknown as TitleCourse[];
      } catch { return null; }
    },
  });
}

export function useUnseenTitles(enabled = true) {
  return useQuery({
    queryKey: titlesKeys.unseen,
    enabled,
    staleTime: 0,
    retry: false,
    queryFn: async (): Promise<UnseenTitle[]> => {
      try {
        const { data, error } = await supabase.rpc('get_unseen_titles');
        if (error || !Array.isArray(data)) return [];
        return (data as unknown as UnseenTitle[]).filter((row) => !!row && typeof row === 'object' && typeof row.label === 'string' && Number.isFinite(Number(row.id)));
      } catch { return []; }
    },
  });
}

export async function markTitlesSeen(ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  try { await supabase.rpc('mark_titles_seen', { p_ids: ids }); } catch { /* shown once on this device either way */ }
}
