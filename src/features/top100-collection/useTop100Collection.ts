/** Brief 259 — the collection read and its two seen-marking paths. The member
 * id is supplied by the profile's verified route/read; this hook never accepts
 * a subject from a request body or infers one from another member. */
import { useQuery, type QueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { GB_I_SLUG, type CollectionCourse, type CollectionHow, type CollectionNation, type CollectionPayload } from './collectionRules';

const object = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
const text = (value: unknown): string => typeof value === 'string' ? value : '';
const nullableText = (value: unknown): string | null => typeof value === 'string' && value.length > 0 ? value : null;
const number = (value: unknown): number => typeof value === 'number' && Number.isFinite(value) ? value : 0;
const nullableNumber = (value: unknown): number | null => typeof value === 'number' && Number.isFinite(value) ? value : null;
const bool = (value: unknown): boolean => value === true;

function course(value: unknown): CollectionCourse {
  const row = object(value);
  const how = text(row.how);
  return {
    course_id: text(row.course_id),
    rank: number(row.rank),
    name: text(row.name),
    short_name: text(row.short_name),
    logo_url: nullableText(row.logo_url),
    lat: nullableNumber(row.lat),
    lng: nullableNumber(row.lng),
    nation: nullableText(row.nation),
    collected: bool(row.collected),
    date: nullableText(row.date),
    how: how === 'played' || how === 'rated' || how === 'ticked' ? how as CollectionHow : null,
  };
}

function nation(value: unknown): CollectionNation {
  const row = object(value);
  return { nation: text(row.nation), total: number(row.total), collected: number(row.collected) };
}

function payload(value: unknown): CollectionPayload {
  const row = object(value);
  const list = object(row.list);
  const holder = object(row.holder);
  const latest = object(row.latest);
  const courses = Array.isArray(row.courses) ? row.courses.map(course).filter((item) => item.course_id) : [];
  return {
    visible: bool(row.visible),
    own: bool(row.own),
    list: { slug: text(list.slug), name: text(list.name) },
    holder: { name: text(holder.name), avatar_url: nullableText(holder.avatar_url) },
    total: number(row.total),
    collected: number(row.collected),
    since: nullableText(row.since),
    latest: latest.course_id ? { course_id: text(latest.course_id), short_name: text(latest.short_name), date: nullableText(latest.date) } : null,
    tier: nullableText(row.tier),
    bronze: number(row.bronze),
    silver: number(row.silver),
    gold: number(row.gold),
    nations: Array.isArray(row.nations) ? row.nations.map(nation) : [],
    courses,
    intro_seen: bool(row.intro_seen),
    new_course_ids: Array.isArray(row.new_course_ids) ? row.new_course_ids.filter((id): id is string => typeof id === 'string') : [],
  };
}

export function top100CollectionKey(userId: string, slug = GB_I_SLUG) {
  return ['top100-collection', userId, slug] as const;
}

export function useTop100Collection(userId: string | null, slug = GB_I_SLUG) {
  return useQuery({
    queryKey: top100CollectionKey(userId ?? '', slug),
    enabled: Boolean(userId),
    staleTime: 0,
    refetchOnMount: 'always',
    retry: false,
    queryFn: async (): Promise<CollectionPayload> => {
      if (!userId) throw new Error('A member is required for the collection');
      const { data, error } = await supabase.rpc('get_top100_collection', { p_user_id: userId, p_list_slug: slug });
      if (error) throw error;
      return payload(data);
    },
  });
}

/** Marking is deliberately separate from the read: visitors never call this. */
export async function markTop100Seen(
  queryClient: QueryClient,
  userId: string,
  slug: string,
  courseIds: string[],
  intro: boolean,
): Promise<void> {
  try {
    await supabase.rpc('mark_top100_seen', { p_list_slug: slug, p_course_ids: courseIds, p_intro: intro });
  } finally {
    await queryClient.refetchQueries({ queryKey: top100CollectionKey(userId, slug), exact: true, type: 'all' });
  }
}
