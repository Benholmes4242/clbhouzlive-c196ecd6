/**
 * The Wire — data access for tour stories.
 *
 * A DRAFT IS INVISIBLE: every query filters `published_at` to non-null AND in
 * the past, mirroring the RLS policy so a draft is never rendered, counted or
 * routable even if the policy were relaxed.
 *
 * Stories are read-only from the client. Publishing happens server-side.
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseStoryBlocks, type StoryBlock } from './blocks';
import { isRetiredTour } from '../constants/tourMap';

export interface TourStory {
  id: string;
  slug: string;
  kicker: string | null;
  headline: string;
  standfirst: string | null;
  body_blocks: StoryBlock[];
  image_url: string | null;
  image_credit: string | null;
  tour_slug: string | null;
  tournament_id: string | null;
  published_at: string | null;
}

/** Exported as STORY_COLS for the News page's search read — one column list,
 * never a second version. */
export const STORY_COLS =
  'id, slug, kicker, headline, standfirst, body_blocks, image_url, image_credit, tour_slug, tournament_id, published_at';
const COLS = STORY_COLS;

/** Rows arrive with body_blocks as raw jsonb; narrow it once, here. */
export function toStory(row: any): TourStory {
  return { ...row, body_blocks: parseStoryBlocks(row?.body_blocks) } as TourStory;
}

function nowIso() {
  return new Date().toISOString();
}

/**
 * The list. Newest first, always.
 *
 * The tour lens is applied CLIENT-SIDE on purpose: a story with a null
 * tour_slug is cross-tour and must appear on every tour, and filtering in SQL
 * would make the "all tours" and "null slug" cases two different queries over
 * the same 30 rows.
 */
export function useTourStories(tourSlug: string | null, enabled = true) {
  const q = useQuery({
    queryKey: ['tour-stories', 'list'],
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<TourStory[]> => {
      const { data, error } = await supabase
        .from('tour_stories')
        .select(COLS)
        .not('published_at', 'is', null)
        .lte('published_at', nowIso())
        .order('published_at', { ascending: false })
        .limit(40);
      if (error) throw error;
      return (data ?? []).map(toStory);
    },
  });

  const all = (q.data ?? []).filter(story => !isRetiredTour(story.tour_slug));
  const stories =
    !tourSlug || tourSlug === 'all'
      ? all
      : all.filter((s) => s.tour_slug == null || s.tour_slug === tourSlug);

  return { ...q, stories, latestAt: stories[0]?.published_at ?? null };
}

/** One story by its public slug. Drafts resolve as not found. */
export function useTourStory(slug: string | undefined) {
  return useQuery({
    queryKey: ['tour-stories', 'story', slug],
    enabled: !!slug,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<TourStory | null> => {
      const { data, error } = await supabase
        .from('tour_stories')
        .select(COLS)
        .eq('slug', slug as string)
        .not('published_at', 'is', null)
        .lte('published_at', nowIso())
        .maybeSingle();
      if (error) throw error;
      // Brief 212: a retired tour's story is not found by direct link.
      const story = data ? toStory(data) : null;
      return story && isRetiredTour(story.tour_slug) ? null : story;
    },
  });
}

/** MORE FROM THE WIRE — three rows, newest first, excluding the current story. */
export function useMoreFromTheWire(excludeId: string | undefined) {
  return useQuery({
    queryKey: ['tour-stories', 'more', excludeId],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<TourStory[]> => {
      let query = supabase
        .from('tour_stories')
        .select(COLS)
        .not('published_at', 'is', null)
        .lte('published_at', nowIso())
        .order('published_at', { ascending: false })
        .limit(4);
      if (excludeId) query = query.neq('id', excludeId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []).map(toStory).filter(story => !isRetiredTour(story.tour_slug)).slice(0, 3);
    },
  });
}

