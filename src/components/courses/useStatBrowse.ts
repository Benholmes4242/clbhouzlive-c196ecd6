/**
 * useStatBrowse — data layer for the Courses explore stat browse.
 *
 * Reads two RPCs only (delivered separately):
 *   get_stat_browse_courses(p_lens, p_country, p_region, p_limit, p_offset)
 *   get_stat_browse_facets()
 *
 * Rows arrive already ordered for the active lens. Nothing is sorted,
 * averaged or ranked here — the hook only coerces PostgREST strings to
 * numbers, accumulates pages, and derives the per-lens chip / sample line.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const STAT_BROWSE_PAGE_SIZE = 10;

export const STAT_LENSES = [
  'toughest',
  'scoreable',
  'played',
  'longest',
  'rated',
  'chase',
  'lowest',
] as const;

/** The five boards exposed by the rebuilt Courses browse rail. */
export const COURSE_BROWSE_LENSES = ['rated', 'played', 'toughest', 'scoreable', 'lowest'] as const;

export type StatLens = (typeof STAT_LENSES)[number];

export function isStatLens(v: string | null | undefined): v is StatLens {
  return !!v && (STAT_LENSES as readonly string[]).includes(v);
}

export interface StatBrowseRow {
  course_id: string;
  name: string;
  region: string | null;
  sub_country: string | null;
  country: string;
  image_url: string | null;
  community_rating: number | null;
  review_count: number;
  global_rank: number | null;
  regional_rank: number | null;
  rounds: number;
  members: number;
  all_rounds: number;
  played_members: number;
  avg_to_par: number | null;
  total_yards: number | null;
  tee_label: string | null;
  course_record: number | null;
  open_crowns: number;
  total_count: number;
  design_score: number | null;
  condition_score: number | null;
  clubhouse_score: number | null;
  facilities_score: number | null;
  difficulty_percentile: number | null;
  memberships: Array<{ list_slug: string; rank: number }>;
}

/** Qualifying-course count per lens for one scope. */
export type LensCounts = Record<StatLens, number>;

export interface StatBrowseFacets {
  countries: Array<{
    /** Macro-region (golf_courses.country). '' when a cached payload predates it. */
    country: string;
    sub_country: string;
    courses: number;
    directory_total: number;
    /** null when a cached payload predates lens_counts — treat as all available. */
    lens_counts: LensCounts | null;
  }>;
  regions: Array<{
    sub_country: string;
    region: string;
    courses: number;
    lens_counts: LensCounts | null;
  }>;
  played_total: number;
  scored_total: number;
  /** Distinct mapped course ids in every round state; not browse eligibility. */
  all_played_total: number;
  /** Distinct courses carrying an aggregate community rating. */
  rated_total: number;
  directory_total: number;
  lens_counts_all: LensCounts | null;
}


const num = (v: unknown): number | null =>
  v === null || v === undefined || v === '' ? null : Number(v);

function normaliseRow(raw: Record<string, unknown>): StatBrowseRow {
  return {
    course_id: String(raw.course_id),
    name: String(raw.name ?? ''),
    region: (raw.region as string) ?? null,
    sub_country: (raw.sub_country as string) ?? null,
    country: String(raw.country ?? ''),
    image_url: (raw.image_url as string) ?? null,
    community_rating: num(raw.community_rating),
    review_count: num(raw.review_count) ?? 0,
    global_rank: num(raw.global_rank),
    regional_rank: num(raw.regional_rank),
    rounds: num(raw.rounds) ?? 0,
    members: num(raw.members) ?? 0,
    all_rounds: num(raw.all_rounds) ?? 0,
    played_members: num(raw.played_members) ?? 0,
    avg_to_par: num(raw.avg_to_par),
    total_yards: num(raw.total_yards),
    tee_label: (raw.tee_label as string) ?? null,
    course_record: num(raw.course_record),
    open_crowns: num(raw.open_crowns) ?? 0,
    total_count: num(raw.total_count) ?? 0,
    design_score: null,
    condition_score: null,
    clubhouse_score: null,
    facilities_score: null,
    difficulty_percentile: null,
    memberships: [],
  };
}

/** One region of played courses (BRIEF_COURSES_PAGE_REBUILD §4). */
export interface BrowseRegion {
  region: string;
  subCountry: string | null;
  courses: number;
  rounds: number;
  /** Round-weighted mean of the course averages; null when none. */
  avgToPar: number | null;
  /** image_url of the region's most-played course. */
  imageUrl: string | null;
  /** That course's id and name, for the deterministic image fallback. */
  imageCourseId: string;
  imageCourseName: string | null;
}

/** One `stat_browse_base` row exactly as the Courses truth read fetches it. */
export interface StatBrowseBaseRow {
  course_id: string;
  avg_to_par: number | string | null;
  region: string | null;
  sub_country: string | null;
  rounds: number | string | null;
  all_rounds: number;
  played_members: number;
  image_url: string | null;
  name: string | null;
}

/**
 * The list head's three figures for one scope, from the SAME rows
 * `groupBrowseRegions` groups into the By region tiles, with the SAME
 * arithmetic: every played course, all 18-hole rounds (scored or unscored),
 * and average to par weighted only by scored rounds. Region tiles retain
 * their scored-round measures; the list head counts all logged rounds.
 * Scope precedence matches the header's caption: a region wins over an area,
 * an area wins over everything.
 */
export function browseFiguresForScope(
  rows: readonly StatBrowseBaseRow[],
  scope: { country?: string | null; region?: string | null },
): { courses: number; rounds: number; holes: number; avgToPar: number | null } {
  const matches = (row: StatBrowseBaseRow) =>
    scope.region
      ? row.region === scope.region
      : scope.country
        ? row.sub_country === scope.country
        : true;
  let courses = 0;
  let rounds = 0;
  let parSum = 0;
  let parN = 0;
  for (const row of rows) {
    if (!matches(row)) continue;
    const r = Number(row.rounds ?? 0) || 0;
    courses += 1;
    rounds += Number(row.all_rounds) || 0;
    if (row.avg_to_par != null && Number.isFinite(Number(row.avg_to_par))) {
      parSum += Number(row.avg_to_par) * r;
      parN += r;
    }
  }
  // Holes are exact, not estimated: stat_browse_base counts only 18-hole
  // rounds (COALESCE(holes_played, 18) = 18), so every round here is 18 holes.
  return { courses, rounds, holes: rounds * 18, avgToPar: parN > 0 ? parSum / parN : null };
}

/** Group stat_browse_base rows by region, null regions dropped, courses descending. */
export function groupBrowseRegions(
  rows: Array<{
    course_id: string;
    avg_to_par: number | string | null;
    region: string | null;
    sub_country: string | null;
    rounds: number | string | null;
    image_url: string | null;
    name: string | null;
  }>,
): BrowseRegion[] {
  const groups = new Map<string, { out: BrowseRegion; parSum: number; parN: number; topRounds: number }>();
  for (const row of rows) {
    if (!row.region) continue;
    const rounds = Number(row.rounds ?? 0) || 0;
    let g = groups.get(row.region);
    if (!g) {
      g = {
        out: {
          region: row.region,
          subCountry: row.sub_country,
          courses: 0,
          rounds: 0,
          avgToPar: null,
          imageUrl: row.image_url,
          imageCourseId: row.course_id,
          imageCourseName: row.name,
        },
        parSum: 0,
        parN: 0,
        topRounds: rounds,
      };
      groups.set(row.region, g);
    } else if (rounds > g.topRounds) {
      g.topRounds = rounds;
      g.out.imageUrl = row.image_url;
      g.out.imageCourseId = row.course_id;
      g.out.imageCourseName = row.name;
    }
    g.out.courses += 1;
    g.out.rounds += rounds;
    if (row.avg_to_par != null && Number.isFinite(Number(row.avg_to_par))) {
      g.parSum += Number(row.avg_to_par) * rounds;
      g.parN += rounds;
    }
  }
  return Array.from(groups.values())
    .map((g) => ({ ...g.out, avgToPar: g.parN > 0 ? g.parSum / g.parN : null }))
    .sort((a, b) => b.courses - a.courses);
}

/**
 * COUNT CONTRACT — these are deliberately different populations.
 * ratedTotal: courses carrying a non-mock aggregate community rating.
 * allPlayedTotal: distinct mapped course ids appearing in gam_round_stats,
 * regardless of score/par/hole completeness.
 * stat_browse_facets.played_total: every course played by rating, any round or tick.
 * stat_browse_facets.scored_total: courses with scored 18-hole rounds.
 * directoryTotal / playedCount / roundsTotal / holesPlayed: the Courses page
 * list head reads these four figures from here and relies on the 10-minute
 * staleTime for freshness; no interval, subscription or refetch loop.
 * holesPlayed is a real head-only count of played whs_score_holes, null when
 * the read fails or is refused (never 0, never rounds x 18).
 */
export function useCourseBrowseTruth() {
  return useQuery({
    queryKey: ['course-browse-truth'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const [facetsResult, difficultyResult, holesResult] = await Promise.all([
        supabase.rpc('get_stat_browse_facets' as never),
        supabase.from('stat_browse_base' as never).select('course_id, avg_to_par, region, sub_country, rounds, all_rounds, played_members, image_url, name').range(0, 9999),
        Promise.resolve(
          supabase.from('whs_score_holes' as never).select('*', { count: 'exact', head: true }).eq('played' as never, true as never),
        ).catch(() => null),
      ]);
      if (facetsResult.error) throw facetsResult.error;
      if (difficultyResult.error) throw difficultyResult.error;

      const facetData = (facetsResult.data ?? {}) as Record<string, unknown>;
      const allPlayedTotal = Number(facetData.all_played_total ?? 0);
      const ratedTotal = Number(facetData.rated_total ?? 0);
      const baseRows = (difficultyResult.data ?? []) as unknown as StatBrowseBaseRow[];
      // The read used to filter avg_to_par NOT NULL server-side; it now reads every
      // row for the region grouping, so the percentile map filters nulls itself
      // (Number(null) is 0, which would silently rank a course as level par).
      const difficultyRows = baseRows.filter((row) => row.avg_to_par != null);
      const sorted = difficultyRows
        .map((row) => Number(row.avg_to_par))
        .filter(Number.isFinite)
        .sort((a, b) => a - b);
      const difficultyPercentiles = new Map<string, number>();
      difficultyRows.forEach((row) => {
        const value = Number(row.avg_to_par);
        if (!Number.isFinite(value) || sorted.length === 0) return;
        const easier = sorted.filter((candidate) => candidate < value).length;
        difficultyPercentiles.set(row.course_id, Math.round((easier / sorted.length) * 100));
      });
      const regions = groupBrowseRegions(baseRows);
      const dirRaw = facetData.directory_total;
      const directoryTotal = dirRaw == null || !Number.isFinite(Number(dirRaw)) ? null : Number(dirRaw);
      const playedCount = baseRows.length;
      const roundsTotal = baseRows.reduce((sum, r) => sum + (Number(r.all_rounds) || 0), 0);
      const holesPlayed =
        holesResult && !holesResult.error && typeof holesResult.count === 'number' ? holesResult.count : null;
      return { allPlayedTotal, ratedTotal, difficultyPercentiles, regions, directoryTotal, playedCount, roundsTotal, holesPlayed, baseRows };
    },
  });
}

/**
 * DRIFT TRAP — per-lens eligibility now lives in TWO server functions:
 * as CASE arms inside get_stat_browse_courses (which rows a lens returns) and
 * as FILTER clauses inside get_stat_browse_facets (the lens_counts consumed
 * below, which decides whether a lens is offered at all). If one changes
 * without the other, the dropdown promises rows the list cannot deliver, or
 * greys out a lens that works. Change them together. Do NOT re-derive
 * eligibility here to "check" the server — that would make three copies.
 */
function normaliseLensCounts(raw: unknown): LensCounts | null {
  // Absent on payloads cached before lens_counts shipped. Returning null means
  // "unknown", and every consumer must FAIL OPEN (all lenses available): a
  // lens shown as empty is recoverable, a working lens greyed out is not.
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const out = {} as LensCounts;
  for (const l of STAT_LENSES) out[l] = Number(r[l] ?? 0);
  return out;
}

/** Facet vocabulary — fetched once per mount, cached for the session. */
export function useStatBrowseFacets() {
  return useQuery<StatBrowseFacets>({
    queryKey: ['stat-browse-facets'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_stat_browse_facets' as never);
      if (error) throw error;
      const d = (data ?? {}) as Record<string, unknown>;
      return {
        countries: ((d.countries as Record<string, unknown>[]) ?? []).map((c) => ({
          country: String(c.country ?? ''),
          sub_country: String(c.sub_country),
          courses: Number(c.courses),
          directory_total: Number(c.directory_total),
          lens_counts: normaliseLensCounts(c.lens_counts),
        })),
        regions: ((d.regions as Record<string, unknown>[]) ?? []).map((r) => ({
          sub_country: String(r.sub_country),
          region: String(r.region),
          courses: Number(r.courses),
          lens_counts: normaliseLensCounts(r.lens_counts),
        })),
        played_total: Number(d.played_total ?? 0),
        scored_total: Number(d.scored_total ?? 0),
        all_played_total: Number(d.all_played_total ?? 0),
        rated_total: Number(d.rated_total ?? 0),
        directory_total: Number(d.directory_total ?? 0),
        lens_counts_all: normaliseLensCounts(d.lens_counts_all),
      };
    },
  });
}


interface UseStatBrowseListArgs {
  lens: StatLens;
  country: string | null;
  region: string | null;
  /** Page size. Defaults to STAT_BROWSE_PAGE_SIZE; the Courses page sections pass a fixed small count. */
  limit?: number;
}

/**
 * Paged list for the active lens + filters. Pages append; a filter change
 * resets to offset 0.
 */
export function useStatBrowseList({ lens, country, region, limit = STAT_BROWSE_PAGE_SIZE }: UseStatBrowseListArgs) {
  const [rows, setRows] = useState<StatBrowseRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaging, setIsPaging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const fetchPage = useCallback(
    async (offset: number) => {
      const id = ++requestId.current;
      if (offset === 0) setIsLoading(true);
      else setIsPaging(true);
      const { data, error: rpcError } = await supabase.rpc('get_stat_browse_courses' as never, {
        p_lens: lens,
        p_country: country,
        p_region: region,
        p_limit: limit,
        p_offset: offset,
      } as never);
      if (id !== requestId.current) return;
      if (rpcError) {
        setError(rpcError.message);
        if (offset === 0) setRows([]);
      } else {
        const baseRows = ((data ?? []) as Record<string, unknown>[]).map(normaliseRow);
        const ids = baseRows.map((row) => row.course_id);
        const [ratingsResult, membershipsResult] = ids.length
          ? await Promise.all([
              supabase
                .from('course_rating_aggregates')
                .select('course_id, avg_design_score, avg_condition_score, avg_clubhouse_score, avg_facilities_score')
                .in('course_id', ids),
              supabase
                .from('course_top100_memberships')
                .select('course_id, rank, top100_lists!inner(slug, is_active)')
                .in('course_id', ids),
            ])
          : [{ data: [], error: null }, { data: [], error: null }];
        if (ratingsResult.error) throw ratingsResult.error;
        if (membershipsResult.error) throw membershipsResult.error;

        const ratingByCourse = new Map(
          ((ratingsResult.data ?? []) as Array<Record<string, unknown>>).map((rating) => [
            String(rating.course_id),
            rating,
          ]),
        );
        const membershipsByCourse = new Map<string, Array<{ list_slug: string; rank: number }>>();
        ((membershipsResult.data ?? []) as unknown as Array<{
          course_id: string;
          rank: number;
          top100_lists: { slug?: string; is_active?: boolean } | Array<{ slug?: string; is_active?: boolean }> | null;
        }>).forEach((membership) => {
          const list = Array.isArray(membership.top100_lists)
            ? membership.top100_lists[0]
            : membership.top100_lists;
          const slug = list?.slug;
          if (!slug || list?.is_active === false) return;
          const current = membershipsByCourse.get(membership.course_id) ?? [];
          current.push({ list_slug: slug, rank: Number(membership.rank) });
          membershipsByCourse.set(membership.course_id, current);
        });
        const next = baseRows.map((row) => {
          const rating = ratingByCourse.get(row.course_id);
          return {
            ...row,
            design_score: num(rating?.avg_design_score),
            condition_score: num(rating?.avg_condition_score),
            clubhouse_score: num(rating?.avg_clubhouse_score),
            facilities_score: num(rating?.avg_facilities_score),
            memberships: membershipsByCourse.get(row.course_id) ?? [],
          };
        });
        setError(null);
        setTotalCount(next[0]?.total_count ?? (offset === 0 ? 0 : totalCount));
        setRows((prev) => (offset === 0 ? next : [...prev, ...next]));
      }
      setIsLoading(false);
      setIsPaging(false);
    },
    [lens, country, region, limit, totalCount],
  );

  useEffect(() => {
    void fetchPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lens, country, region, limit]);

  const loadMore = useCallback(() => {
    if (isPaging || rows.length >= totalCount) return;
    void fetchPage(rows.length);
  }, [fetchPage, isPaging, rows.length, totalCount]);

  return { rows, totalCount, isLoading, isPaging, error, loadMore };
}

/* ── Per-lens presentation derivations ──────────────────────────── */

const fmt = (n: number) => n.toLocaleString('en-GB');

export function chipForLens(
  lens: StatLens,
  row: StatBrowseRow,
  unitLabel: (key: string) => string,
): { value: string; unit: string } | null {
  switch (lens) {
    case 'toughest':
    case 'scoreable': {
      if (row.avg_to_par == null) return null;
      const v = Math.round(row.avg_to_par * 10) / 10;
      const value = v > 0 ? `+${v.toFixed(1)}` : v < 0 ? `-${Math.abs(v).toFixed(1)}` : 'E';
      return { value, unit: unitLabel('avgToPar') };
    }
    case 'played':
      return row.rounds == null ? null : { value: fmt(row.rounds), unit: unitLabel('rounds') };
    case 'longest':
      return row.total_yards == null
        ? null
        : { value: fmt(row.total_yards), unit: unitLabel('yards') };
    case 'rated':
      return row.community_rating == null
        ? null
        : { value: row.community_rating.toFixed(1), unit: unitLabel('outOfTen') };
    case 'chase':
      return row.open_crowns == null
        ? null
        : { value: String(row.open_crowns), unit: unitLabel('crownsOpen') };
    default:
      return null;
  }
}
