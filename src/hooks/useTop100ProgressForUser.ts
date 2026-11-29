import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTop100Debug } from '@/context/Top100DebugContext';
import { applyMyJourneyDebug } from '@/lib/top100DebugHelpers';
import { getTop100Club, getNextTop100Club } from '@/lib/top100Club';
import type { Top100TierId } from '@/lib/top100Club';

export const TOP100_PROGRESS_STALE_TIME = 5 * 60 * 1000;

/**
 * ============================================================================
 * DATE FIELD USAGE (Canonical Reference)
 * ============================================================================
 * 
 * played_at = COALESCE(review_date, created_at)
 *   Used for ALL user-facing features:
 *   - Year Summary tiles (courses/regions/new/avg rating)
 *   - Year Progress chart (monthly buckets)
 *   - 3-month logging streak
 *   - Recent Top 100 Rounds ordering
 * 
 * edited_at = updated_at
 *   Used for: NOTHING user-facing (admin/debug only)
 *   Editing a rating should NEVER affect progress, recents, or stats.
 * 
 * ============================================================================
 */

export type Top100ListProgress = {
  listId: string;
  listSlug: string;
  listName: string;
  played: number;
  /** courses_rated_in_list from user_top100_progress_view. */
  rated: number;
  total: number;
  course_ids: string[];
};

export type Top100RecentRound = {
  course_id: string;
  course_name: string;
  country: string | null;
  sub_country: string | null;
  list_slugs: string[];
  played_at: string;      // Canonical: COALESCE(review_date, created_at) - used for all ordering/filtering
  first_activity_at?: string; // created_at - for stable tie-breaking
  rating: number | null;
  image_url?: string | null;
  global_rank: number | null;
  regional_rank: number | null;
  usa_rank: number | null;
};

export type Top100NextMilestone = {
  threshold: number;
  tierName: string;
  shortLabel: string;
  remaining: number;
  tierId: string;
};

export type Top100ProgressResponse = {
  total_played_top100: number;
  total_top100_rated?: number;
  totalTop100Played: number;
  regions_count: number;
  lists: Top100ListProgress[];
  recent_rounds: Top100RecentRound[];        // Ordered by played_at DESC, first_activity_at DESC, course_id ASC - limit 25
  year_rounds: Top100RecentRound[];          // All rounds for current calendar year (uses played_at)
  all_rounds_for_streak: Top100RecentRound[]; // Last 18 months for streak (uses played_at)
  next_milestone: Top100NextMilestone | null;
  club_label?: string | null;
  club_tier_name?: string | null;
  club_ring?: Top100TierId;
};

/** Brief 50: a ticked-only course has played_at NULL (no play date), so it is
 * never a "recent" round. Year and streak reads already exclude it through
 * their played_at range filters (gte/lt never match NULL). Limit 25. */
export function datedRecentTop100<T extends { course_id: string; played_at?: string | null }>(rows: T[], top100: Set<string>): T[] {
  return rows.filter(a => top100.has(a.course_id) && a.played_at != null).slice(0, 25);
}

function compareDatesDesc(a: string | null | undefined, b: string | null | undefined): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return Date.parse(b) - Date.parse(a);
}

export function useTop100ProgressForUser(userId: string | undefined | null) {
  const { state: debugState } = useTop100Debug();
  
  const query = useQuery({
    queryKey: ['top100-progress-user', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Top100ProgressResponse> => {
      if (!userId) {
        return {
          total_played_top100: 0,
          totalTop100Played: 0,
          regions_count: 0,
          lists: [],
          recent_rounds: [],
          year_rounds: [],
          all_rounds_for_streak: [],
          next_milestone: null,
          club_label: null,
          club_tier_name: null,
          club_ring: 'none',
        };
      }

      // Round 1 starts all three independent reads together. The one activity
      // result supplies played ids plus recent, year and streak derivations.
      const [listsResult, viewResult, activityResult] = await Promise.all([
        supabase.from('top100_lists').select('id, slug, name').eq('is_active', true).order('sort_order'),
        supabase.from('user_top100_progress_view' as any)
          .select('list_id, list_slug, list_name, total_courses_in_list, courses_rated_in_list, courses_played_in_list')
          .eq('user_id', userId),
        supabase.from('user_course_activity' as any)
          .select('course_id, played_at, first_activity_at, rating_value')
          .eq('user_id', userId),
      ]);
      const { data: lists, error: listsError } = listsResult;
      const { data: viewRows, error: viewError } = viewResult;
      const { data: userActivity, error: activityError } = activityResult;
      if (listsError) throw listsError;
      if (viewError) throw viewError;
      if (activityError) throw activityError;

      // CANONICAL COUNT SOURCE: user_top100_progress_view. Every active list
      // returns a row, zeros included; never re-derive counts client-side.
      const viewByListId = new Map<string, any>(
        (viewRows || []).map((r: any) => [r.list_id, r]),
      );
      const viewBySlug = new Map<string, any>(
        (viewRows || []).map((r: any) => [r.list_slug, r]),
      );

      const playedCourseIds = new Set((userActivity || []).map((a: any) => a.course_id));

      // Memberships for played courses — used to build recent/year/streak round metadata
      // (list_slugs, ranks). Counts do NOT come from this join anymore.
      const { data: memberships, error: membershipsError } = await supabase
        .from('course_top100_memberships')
        .select(`
          course_id,
          list_id,
          rank,
          top100_lists!inner (
            id,
            slug,
            name
          ),
          golf_courses!inner (
            id,
            name,
            country,
            sub_country
          )
        `)
        .in('course_id', Array.from(playedCourseIds));

      if (membershipsError) throw membershipsError;

      // Set of played course ids that appear on ANY Top 100 list — used to filter
      // rounds surfaced to Top-100 timelines/streaks. This is display-only; counts
      // come from the view.
      const playedTop100Courses = new Set<string>(
        (memberships || []).map((m: any) => m.course_id),
      );

      // Build per-list progress from the view.
      const listProgress: Top100ListProgress[] = [];
      const regionsWithProgress = new Set<string>();

      for (const list of lists || []) {
        const row = viewByListId.get(list.id);
        const played = Number(row?.courses_played_in_list ?? 0);
        const rated = Number(row?.courses_rated_in_list ?? 0);
        const total = Number(row?.total_courses_in_list ?? 0);

        // course_ids are still useful for downstream consumers; derive from memberships.
        const courseIdsInList = Array.from(
          new Set(
            (memberships || [])
              .filter((m: any) => m.top100_lists.id === list.id)
              .map((m: any) => m.course_id as string),
          ),
        );

        if (played > 0) regionsWithProgress.add(list.slug);

        listProgress.push({
          listId: list.id,
          listSlug: list.slug,
          listName: list.name,
          played,
          rated,
          total,
          course_ids: courseIdsInList,
        });
      }


      // Match the former three queries exactly: played_at DESC nulls last,
      // first_activity_at DESC nulls last, course_id ASC. The recent 100-row
      // limit still applies BEFORE the Top 100 filter and final 25-row cap.
      const orderedActivity = [...((userActivity || []) as any[])].sort((a, b) => {
        const played = compareDatesDesc(a.played_at, b.played_at);
        if (played) return played;
        const first = compareDatesDesc(a.first_activity_at, b.first_activity_at);
        if (first) return first;
        return a.course_id < b.course_id ? -1 : a.course_id > b.course_id ? 1 : 0;
      });
      const recentTop100Activity = datedRecentTop100(orderedActivity.slice(0, 100), playedTop100Courses);

      const currentYear = new Date().getFullYear();
      const yearStart = `${currentYear}-01-01T00:00:00.000Z`;
      const yearEnd = `${currentYear + 1}-01-01T00:00:00.000Z`;
      const yearTop100Activity = orderedActivity.filter((a: any) =>
        playedTop100Courses.has(a.course_id)
        && a.played_at != null
        && Date.parse(a.played_at) >= Date.parse(yearStart)
        && Date.parse(a.played_at) < Date.parse(yearEnd));

      const eighteenMonthsAgo = new Date();
      eighteenMonthsAgo.setMonth(eighteenMonthsAgo.getMonth() - 18);
      const streakStart = eighteenMonthsAgo.toISOString();
      const streakTop100Activity = orderedActivity.filter((a: any) =>
        playedTop100Courses.has(a.course_id)
        && a.played_at != null
        && Date.parse(a.played_at) >= Date.parse(streakStart));

      // === FETCH COURSE DETAILS ===
      // Collect all unique course IDs we need details for
      const allCourseIds = new Set([
        ...recentTop100Activity.map((a: any) => a.course_id),
        ...yearTop100Activity.map((a: any) => a.course_id),
        ...streakTop100Activity.map((a: any) => a.course_id),
      ]);

      const { data: allCourses, error: coursesError } = await supabase
        .from('golf_courses')
        .select('id, name, country, sub_country, thumbnail_image')
        .in('id', Array.from(allCourseIds));

      if (coursesError) throw coursesError;

      const courseMap = new Map((allCourses || []).map(c => [c.id, c]));

      // Helper to build round objects
      const buildRound = (activity: any): Top100RecentRound | null => {
        const course = courseMap.get(activity.course_id);
        if (!course) return null;
        
        const courseMemberships = (memberships || [])
          .filter((m: any) => m.course_id === activity.course_id);
        
        const courseListSlugs = courseMemberships.map((m: any) => m.top100_lists.slug);
        
        const globalMembership = courseMemberships.find((m: any) => m.top100_lists.slug === 'global');
        const gbMembership = courseMemberships.find((m: any) => m.top100_lists.slug === 'gb-i');
        const usaMembership = courseMemberships.find((m: any) => m.top100_lists.slug === 'usa');
        const europeMembership = courseMemberships.find((m: any) => m.top100_lists.slug === 'europe');

        return {
          course_id: activity.course_id,
          course_name: course.name,
          country: course.country,
          sub_country: course.sub_country,
          list_slugs: courseListSlugs,
          played_at: activity.played_at || new Date().toISOString(),
          first_activity_at: activity.first_activity_at,
          rating: activity.rating_value,
          image_url: course.thumbnail_image ?? null,
          global_rank: globalMembership?.rank ?? null,
          regional_rank: gbMembership?.rank ?? europeMembership?.rank ?? null,
          usa_rank: usaMembership?.rank ?? null,
        };
      };

      // Build all round arrays
      const recentRounds = recentTop100Activity
        .map(buildRound)
        .filter((r): r is Top100RecentRound => r !== null);

      const yearRounds = yearTop100Activity
        .map(buildRound)
        .filter((r): r is Top100RecentRound => r !== null);

      const allRoundsForStreak = streakTop100Activity
        .map(buildRound)
        .filter((r): r is Top100RecentRound => r !== null);

      // Hero/tier count = Worldwide (global) list's played count from the view.
      // Falls back to the max per-list played if the global row is missing.
      const globalRow = viewBySlug.get('global');
      const totalTop100Played = globalRow
        ? Number(globalRow.courses_played_in_list ?? 0)
        : listProgress.reduce((max, l) => Math.max(max, l.played), 0);

      
      // Use new tier helpers
      const club = getTop100Club(totalTop100Played);
      const nextClub = getNextTop100Club(totalTop100Played);

      return {
        total_played_top100: totalTop100Played,
        total_top100_rated: listProgress.reduce((sum, l) => sum + l.rated, 0),
        totalTop100Played,
        regions_count: regionsWithProgress.size,
        lists: listProgress,
        recent_rounds: recentRounds,
        year_rounds: yearRounds,
        all_rounds_for_streak: allRoundsForStreak,
        next_milestone: nextClub
          ? {
              threshold: nextClub.threshold,
              tierName: nextClub.tierName,
              shortLabel: nextClub.shortLabel,
              remaining: Math.max(0, nextClub.threshold - totalTop100Played),
              tierId: nextClub.tierId,
            }
          : null,
        club_label: club.shortLabel,
        club_tier_name: club.tierName,
        club_ring: club.tierId,
      };
    },
    staleTime: TOP100_PROGRESS_STALE_TIME,
    gcTime: 10 * 60 * 1000,
  });
  
  // Apply debug override if enabled
  if (debugState.enabled && debugState.myPreset !== 'real') {
    return {
      ...query,
      data: applyMyJourneyDebug(query.data, debugState.myPreset),
    };
  }
  
  return query;
}
