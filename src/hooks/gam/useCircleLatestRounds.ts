import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { withProfilePrivate } from '@/lib/profiles/profileReads';
import { fillMissingFaces } from '@/lib/members/readMemberFaces';
import { deriveRoundFeats, type RoundFeat } from '@/lib/gam/roundFeats';
import { fetchCircleIds } from '@/lib/social/circle';
import { useIsGuest } from '@/features/guest/useIsGuest';

/**
 * useCircleLatestRounds
 * ---------------------
 * Powers "Who's been playing" on Discover AND its View-all sheet.
 *
 * THE CIRCLE (BRIEF_WHOS_BEEN_PLAYING) = accepted friendships UNION the people
 * the member FOLLOWS (outbound only). When the circle supplies fewer than
 * `limit` rounds the shortfall is filled with SUGGESTED rounds from outside it,
 * one per member, feats first — so the section is never empty for a new member.
 * Circle rounds always come first and are never displaced.
 * A single hook, one round-trip per data source, grouped client-side. Read
 * the former usePulseFriends.ts (deleted 10 Sep 2026) for the friend-resolution reference — this hook does
 * not modify or share cache with it.
 *
 * NET DECISION (10 Sep ruling, BRIEF_CIRCLE_RAIL_NET_SOURCE)
 *   net is gam_round_net.net_score — the DATABASE'S number, the same view
 *   useRoundNetScores reads. NO course-handicap arithmetic in this file: a
 *   second client copy of the WHS formula is how the two drift (and
 *   whs_scores.course_handicap is null on every row). A round with no
 *   net_score has net null — never defaulted, never gross. We do
 *   NOT approximate net from hcp_at_time (that is the handicap INDEX, not the
 *   course-specific playing handicap).
 *
 * FEAT CHIPS
 *   Derived from gam_round_stats columns (deterministic, always present) —
 *   NOT from the retired badge table. Badges were a milestone mechanism and are sparse
 *   by design, so a notable round (e.g. four birdies) often has no badge.
 *   The badge path (trigger_whs_score_id) remains the right foundation for a
 *   future "recent unlocks" surface (streaks, Founder, Course Legend), which
 *   deliberately do NOT belong on round rows. Follow-up, not built here.
 */

// Feat derivation lives in src/lib/gam/roundFeats.ts and is shared with
// "The record book" chips. Re-exported here for existing consumers.
export type { RoundFeatKey, RoundFeat } from '@/lib/gam/roundFeats';
export { BIRDIE_HAUL_THRESHOLD } from '@/lib/gam/roundFeats';

export interface CircleRoundRow {
  round_id: string;
  score_id: string | null;
  connection_id: string | null;
  user_id: string;
  display_name: string;
  profile_photo_url: string | null;
  /**
   * The ROUND OWNER'S home club (user_profiles.primary_club_id) — canonical id,
   * never the free-text `home_club` name, so two members who typed their club
   * differently still match. Powers the HOME CLUB scope and its availability
   * gate off ONE source (BRIEF_HOME_CLUB_LENS §S2, option A).
   */
  player_club_id: string | null;
  play_date: string; // ISO date (YYYY-MM-DD)
  course_name: string | null;
  /** Catalogue course id when the round is matched — drives course-led routing. */
  course_id: string | null;

  gross: number | null;
  /** Course par for THIS round — the reference point for the gross. */
  course_par: number | null;
  /** How many 18-hole rounds this friend has at this course (incl. this one). */
  rounds_here: number | null;
  /** Their lowest gross at this course. */
  best_here: number | null;
  /** Their average gross at this course. */
  avg_gross_here: number | null;
  net: number | null;
  /** current handicap index minus hcp_at_time. Negative = handicap dropped (good). */
  hcp_delta: number | null;
  /**
   * The player's handicap INDEX at the time of the round (never the
   * course-specific playing handicap). Already selected for hcp_delta; surfaced
   * for the "Near your handicap" band (BRIEF_GOLF_THIS_WEEK_P4 §S2.2). NULL when
   * absent OR when can_view_handicap() withheld it — either way, not comparable.
   */
  hcp_at_time: number | null;
  /** Current federation index, disclosed only after the explicit Circle gate. */
  current_handicap_index: number | null;
  /** Explicit profile privacy inputs; never infer these from a readable row. */
  handicap_visibility: string | null;
  eg_visible: boolean;
  /** An undeleted WHS connection exists for this member. */
  has_active_whs_connection: boolean;
  /** Up to two feats, rarest first. */
  feats: RoundFeat[];
  /* THE FROZEN RARITY FIGURES ARE NOT READ HERE. They arrive through
     get_round_feat_lines, batched once per page, so every path renders the same
     lines. Do not re-embed them in this select: two sources for one fact is the
     bug this replaced. */


  // ---- INSIGHT SET (BRIEF_FRIENDS_INSIGHT_SET, part 1) -------------------
  /** Raw stats the insight states read; nulls simply fail their state. */
  birdies: number | null;
  eagles: number | null;
  albatrosses: number | null;
  holes_in_one: number | null;
  clean_card: boolean | null;
  longest_birdie_run: number | null;
  longest_par_or_better_run: number | null;
  sub_80: boolean | null;
  /** Hole numbers, from the hole rows only. Null = we do not know where. */
  ace_hole: number | null;
  albatross_hole: number | null;
  /** To-par on each nine, from the hole rows. Null = no hole data. */
  front_nine_to_par: number | null;
  back_nine_to_par: number | null;
  /** A current live record attained by strictly beating an earlier course mark. */
  is_course_record: boolean;
  /** Upstream fact for the pure round-moment selector; null for first rounds/ties/non-records. */
  course_record_fact: {
    gross: number;
    beatenGross: number;
    heldBy: string | null;
  } | null;
  /** Their first ever sub-80 round. */
  is_first_sub_80: boolean;
  /**
   * TRUE when the round comes from OUTSIDE the member's circle, filling a
   * shortfall so the rail is never empty (BRIEF_WHOS_BEEN_PLAYING §3). The
   * tile marks it; the tap behaves identically.
   */
  suggested: boolean;
  /** TRUE when the round belongs to the viewing member. */
  is_self: boolean;
  /**
   * THE HANDICAP MOVEMENT THIS ROUND PRODUCED (BRIEF_GOLF_THIS_WEEK §1.3).
   * gam_round_stats.delta_index, written by gam-evaluator: the index carried by
   * the NEXT score minus the index carried by THIS one. Negative = improved.
   * Distinct from `hcp_delta`, which is "current index vs the index at the
   * time" and is a drift figure, not this round's consequence.
   */
  delta_index: number | null;
  /**
   * gam_round_stats.stableford_points (BRIEF_GOLF_THIS_WEEK_BAND §1.2). NET, so
   * a 15-handicap playing well outscores a 3-handicap playing badly. NULL IS
   * COMMON AND IS NOT A ZERO — a round with no Stableford recorded must fail a
   * filter rather than contribute 0, same discipline as delta_index.
   */
  stableford_points: number | null;
}




interface Options {
  /** Max number of friends surfaced. */
  limit?: number;
  /** When true (sheet mode), if there are few friends allow up to 3 rounds per friend. */
  allowMultiplePerFriend?: boolean;
  /**
   * THE SEE-ALL SHEET SHOWS THE CIRCLE ONLY
   * (CORRECTION_WHOS_BEEN_PLAYING_RATIO §2.3) — a member tapping through is
   * asking about their own people, not for more suggestions.
   */
  includeSuggested?: boolean;
  /**
   * 'circle'    — the friends rail: circle rounds, suggested interleaved at a
   *               fixed ratio. UNCHANGED, and the default.
   * 'everyone'  — EVERY visible round in the window, no per-member cap, no feat
   *               threshold, newest first. RLS still decides what is visible.
   * 'suggested' — ONLY rounds from OUTSIDE the circle (the suggested pool the
   *               'circle' scope interleaves), one per member.
   */
  scope?: 'circle' | 'everyone' | 'suggested';
  /** Lookback in days. Golf this week passes 7; the rail keeps 60. */
  windowDays?: number;
  /**
   * BRIEF_MERGE_CIRCLE_AND_GOLF_THIS_WEEK §S2.2 — QUERY-LEVEL COURSE FILTER.
   * The Top 100 and Played scopes are answered by the DATABASE (`.in('course_id',
   * …)`) rather than by discarding rows the client already paid to enrich.
   * `undefined`/`null` = no filter. An EMPTY ARRAY is an honest empty answer and
   * short-circuits to zero rows.
   */
  courseIds?: string[] | null;
  /**
   * The friends rail shows the NEWEST round per member so twelve tiles are
   * twelve faces. A rounds section counting "16 rounds" must show all sixteen,
   * so it passes false.
   */
  oneRoundPerMember?: boolean;
  /**
   * ADMIT THE VIEWING MEMBER'S OWN ROUNDS to the 'circle' scope
   * (BRIEF_EXPLORE_MAGAZINE §3c). The circle is the people you follow and never
   * yourself, which is correct for a friends rail and wrong for a page that
   * reports consequences: another member's round can only ever move you DOWN a
   * board (§3b), so a stream without your own rounds delivers nothing but bad
   * news.
   *
   * DEFAULT false — every existing caller behaves byte-identically.
   */
  includeSelf?: boolean;
}


const DAY_MS = 86_400_000;
const WINDOW_DAYS = 60;

export function useCircleLatestRounds(
  userId: string | undefined,
  {
    limit = 4,
    allowMultiplePerFriend = false,
    includeSuggested = true,
    scope = 'circle',
    windowDays = WINDOW_DAYS,
    courseIds = null,
    oneRoundPerMember = true,
    includeSelf = false,
  }: Options = {},
) {
  const courseFilter = courseIds == null ? null : Array.from(new Set(courseIds)).sort();
  const isGuest = useIsGuest();
  return useQuery({
    queryKey: [
      'circle-latest-rounds',
      userId,
      isGuest,
      limit,
      allowMultiplePerFriend,
      includeSuggested,
      scope,
      windowDays,
      courseFilter == null ? 'all-courses' : courseFilter.join('|'),
      oneRoundPerMember,
      /* APPENDED ONLY WHEN ASKED FOR, so every existing caller's cache key is
         unchanged to the byte and nothing refetches on deploy. */
      ...(includeSelf ? (['with-self'] as const) : []),
    ],



    queryFn: async (): Promise<CircleRoundRow[]> => {
      if (!userId) return [];
      // An empty allow-list is a real answer, not a missing one.
      if (courseFilter != null && courseFilter.length === 0) return [];



      // 1. THE CIRCLE = the personal profiles this member FOLLOWS, from the one
      //    definition in src/lib/social/circle.ts. Outbound only: following is a
      //    choice the member made, being followed is somebody else's choice and
      //    must never put a stranger's rounds here (BRIEF_WHOS_BEEN_PLAYING 1.2).
      //
      //    IT USED TO READ user_friends UNION user_follows
      //    (BRIEF_CIRCLE_DEFINITION §6). That was the safe one of the four
      //    definitions - it did filter status='accepted' - but it was still a
      //    second definition, and accepted friendships already carry a follow
      //    edge (auto_follow_on_friend_accept), so the friendship read added
      //    nothing except a way to drift.
      //
      //    NO EXTRA VISIBILITY PREDICATE (1.3). gam_round_stats RLS already
      //    grants through can_view_handicap(), which requires an accepted
      //    friendship for anyone on handicap_visibility 'friends'. A followed
      //    member who restricted themselves drops out on their own terms.
      const circleIds = await fetchCircleIds(userId);
      /* Membership test for the everyone scope's "suggested" flag - same set. */
      const circleSet = new Set<string>(circleIds);

      type Round = {
        user_id: string;
        whs_score_id: string | null;
        play_date: string;
        gross_score: number | null;
        course_par: number | null;
        course_name: string | null;
        course_id: string | null;
        hcp_at_time: number | null;
        birdies: number | null;
        eagles: number | null;
        albatrosses: number | null;
        holes_in_one: number | null;
        beat_par: boolean | null;
        clean_card: boolean | null;
        longest_birdie_run: number | null;
        longest_par_or_better_run: number | null;
        sub_80: boolean | null;
        delta_index: number | string | null;
        stableford_points: number | string | null;
      };

      const ROUND_COLS =
        'user_id, whs_score_id, play_date, gross_score, course_par, course_name, course_id, hcp_at_time, holes_played, birdies, eagles, albatrosses, holes_in_one, beat_par, clean_card, longest_birdie_run, longest_par_or_better_run, sub_80, delta_index, stableford_points';

      // 2. Circle rounds — windowDays lookback, ordered newest first.
      const windowStartIso = new Date(Date.now() - windowDays * DAY_MS).toISOString().slice(0, 10);

      /** The scope's course allow-list, applied IN SQL (§S2.2) or not at all. */
      type Filterable = { in: (column: string, values: string[]) => Filterable };
      const scoped = (q: unknown): unknown =>
        courseFilter == null ? q : (q as Filterable).in('course_id', courseFilter);

      let circleRounds: Round[] = [];
      /* THE VIEWER IS ADMITTED HERE AND NOWHERE ELSE, so the one circle
         definition in src/lib/social/circle.ts stays untouched: the circle is
         still the people you follow, and "the circle plus me" is a reading this
         caller asks for rather than a second definition. */
      const readIds = includeSelf ? Array.from(new Set([...circleIds, userId])) : circleIds;
      if (scope === 'circle' && readIds.length > 0) {
        /* SLICED, NOT ONE URL (BRIEF_CIRCLE_ROUNDS_UNBOUNDED_URL). readIds is the
           whole circle and grows with the follow set; one `in.(...)` list 400s
           on a large account — the bug COUNT_CHUNK in CircleShelf.tsx already
           fixed for the count. NO PER-SLICE CAP: every slice returns all of its
           rows in the window, so the merged set is the full circle set and the
           single sort below makes it newest-first across the whole circle.
           Per-slice ordering is never relied on. */
        const MEMBER_CHUNK = 20;
        const slices: string[][] = [];
        for (let i = 0; i < readIds.length; i += MEMBER_CHUNK) {
          slices.push(readIds.slice(i, i + MEMBER_CHUNK));
        }
        const results = await Promise.all(
          slices.map(
            (slice) =>
              scoped(
                supabase
                  .from('gam_round_stats' as never)
                  .select(ROUND_COLS)
                  .in('user_id', slice)
                  .gte('play_date', windowStartIso)
                  .eq('holes_played', 18)
                  .order('play_date', { ascending: false }),
              ) as unknown as Promise<{ data: unknown; error: unknown }>,
          ),
        );
        const merged: Round[] = [];
        for (const { data: rounds, error: roundsError } of results) {
          if (roundsError) throw roundsError;
          merged.push(...(((rounds ?? []) as unknown) as Round[]));
        }
        merged.sort((a, b) => b.play_date.localeCompare(a.play_date));
        circleRounds = merged;
      }



      // 3. Pick rounds per circle member. Default: newest round each.
      // Sheet-mode fallback: if fewer than `limit` members have any rounds,
      // allow up to 3 rounds per member to fill the sheet.
      const byMember = new Map<string, Round[]>();
      for (const r of circleRounds) {
        const arr = byMember.get(r.user_id) ?? [];
        arr.push(r);
        byMember.set(r.user_id, arr);
      }

      const pickedRounds: Round[] = [];
      const membersWithRounds = Array.from(byMember.keys());
      if (!oneRoundPerMember) {
        /* EVERY ROUND (§S1.4): the count in the heading and the tiles in the
           rail must be the same set, so no per-member cap applies. */
        pickedRounds.push(...circleRounds);
      } else if (allowMultiplePerFriend && membersWithRounds.length > 0 && membersWithRounds.length < limit) {
        for (const fid of membersWithRounds) {
          const list = byMember.get(fid) ?? [];
          pickedRounds.push(...list.slice(0, 3));
        }
      } else {
        for (const fid of membersWithRounds) {
          const list = byMember.get(fid) ?? [];
          if (list[0]) pickedRounds.push(list[0]);
        }
      }
      pickedRounds.sort((a, b) => b.play_date.localeCompare(a.play_date));

      /**
       * SCOPE 'EVERYONE' (BRIEF_GOLF_THIS_WEEK §1, move 1): EVERY round anyone
       * played in the window, newest first — no circle predicate, no per-member
       * cap and NO FEAT THRESHOLD. One read replaces the two above; the whole
       * enrichment pipeline below is shared, which is why this lives here rather
       * than in a second hook that would have to re-derive nines, records,
       * histories and index movement.
       */
      if (scope === 'everyone') {
        const { data: all, error: allError } = (await scoped(
          supabase
            .from('gam_round_stats' as never)
            .select(ROUND_COLS)
            .gte('play_date', windowStartIso)
            .eq('holes_played', 18)
            .order('play_date', { ascending: false })
            .limit(limit),
        )) as { data: unknown; error: unknown };
        if (allError) throw allError;

        pickedRounds.length = 0;
        pickedRounds.push(...(((all ?? []) as unknown) as Round[]));
      }



      /**
       * SUGGESTED ROUNDS ARE INTERLEAVED AT A FIXED RATIO
       * (CORRECTION_WHOS_BEEN_PLAYING_RATIO §1): ONE SUGGESTED ROUND AFTER
       * EVERY FIVE CIRCLE ROUNDS — so positions 6 and 12 are suggested — and
       * then any remaining slots are topped up with suggested as before.
       *
       * THIS REPLACES the old shortfall-only rule, under which a member with a
       * deep circle saw none and discovery switched off for the members who use
       * the app most. It DISPLACES rather than extends: `limit` is unchanged.
       *
       * ONE ROUND PER MEMBER, feats first then most recent. Same window, same
       * holes_played, no `.in('user_id', …)` — RLS decides visibility.
       */
      const RATIO = 5;
      const suggestedWindow: Round[] = [];
      /* Scope 'suggested' IS this pool and nothing else — the same code path, so
         the two scopes can never disagree about who is outside the circle. */
      if ((includeSuggested && scope === 'circle') || scope === 'suggested') {
        const { data: pool, error: poolError } = (await scoped(
          supabase
            .from('gam_round_stats' as never)
            .select(ROUND_COLS)
            .gte('play_date', windowStartIso)
            .eq('holes_played', 18)
            .order('play_date', { ascending: false })
            .limit(400),
        )) as { data: unknown; error: unknown };
        if (poolError) throw poolError;


        const excluded = new Set<string>([userId, ...circleIds]);
        const bestByMember = new Map<string, Round>();
        for (const r of ((pool ?? []) as unknown) as Round[]) {
          if (excluded.has(r.user_id)) continue;
          const cur = bestByMember.get(r.user_id);
          if (!cur) {
            bestByMember.set(r.user_id, r);
            continue;
          }
          // A stranger's round needs a reason to be interesting: prefer the
          // one carrying feats, and only then the more recent.
          const curFeats = deriveRoundFeats(cur).length;
          const nextFeats = deriveRoundFeats(r).length;
          if (nextFeats > curFeats) bestByMember.set(r.user_id, r);
        }
        const ranked = Array.from(bestByMember.values()).sort((a, b) => {
          const fa = deriveRoundFeats(a).length > 0 ? 1 : 0;
          const fb = deriveRoundFeats(b).length > 0 ? 1 : 0;
          if (fa !== fb) return fb - fa;
          return b.play_date.localeCompare(a.play_date);
        });
        suggestedWindow.push(...ranked.slice(0, limit));
      }

      // ONE PASS: interleave first, then top up. Circle rounds keep their own
      // order (§2.1) — the interleave only inserts between them.
      const rowsWindow: Round[] = [];
      const usedSuggested: Round[] = [];
      let ci = 0;
      let si = 0;
      let sinceSuggested = 0;
      while (rowsWindow.length < limit) {
        if (sinceSuggested >= RATIO && suggestedWindow[si]) {
          const s = suggestedWindow[si++];
          rowsWindow.push(s);
          usedSuggested.push(s);
          sinceSuggested = 0;
          continue;
        }
        if (pickedRounds[ci]) {
          rowsWindow.push(pickedRounds[ci++]);
          sinceSuggested += 1;
          continue;
        }
        if (suggestedWindow[si]) {
          const s = suggestedWindow[si++];
          rowsWindow.push(s);
          usedSuggested.push(s);
          continue;
        }
        break;
      }

      if (rowsWindow.length === 0) return [];
      const suggestedIds = new Set(usedSuggested.map((r) => r.whs_score_id ?? `${r.user_id}-${r.play_date}`));


      // 5. Profiles (name + avatar) — ONE read covering circle AND suggested.
      const surfacedUserIds = Array.from(new Set(rowsWindow.map((r) => r.user_id)));
      const { data: safeProfiles, error: profilesError } = await supabase
        .from('user_profiles')
        .select('id, display_name, profile_photo_url, handicap_visibility, eg_visible')
        .in('id', surfacedUserIds);
      if (profilesError) throw profilesError;
      // Brief 173: each member's club comes from get_profile_private, merged by id.
      // Brief 174: a failed lookup leaves the club not available; the rounds still show.
      const visibleProfiles = await withProfilePrivate(safeProfiles, ['primary_club_id'], { lenient: true });
      // Unconnected public members come from public_profiles (see readMemberFaces).
      const profiles = await fillMissingFaces(visibleProfiles, surfacedUserIds, ['primary_club_id']);
      const profileById = new Map<
        string,
        {
          display_name: string | null;
          profile_photo_url: string | null;
          primary_club_id: string | null;
          handicap_visibility: string | null;
          eg_visible: boolean | null;
        }
      >();
      for (const p of profiles ?? []) {
        profileById.set(p.id, {
          display_name: p.display_name,
          profile_photo_url: p.profile_photo_url,
          primary_club_id: p.primary_club_id ?? null,
          handicap_visibility: p.handicap_visibility ?? null,
          eg_visible: p.eg_visible ?? null,
        });
      }


      // 5. NET from gam_round_net (the database's number; 10 Sep ruling) +
      //    connection_id from whs_scores for the round opener. Chunked: a
      //    single in.(...) over SHEET_LIMIT ids grows past what PostgREST
      //    accepts (see COUNT_CHUNK in CircleShelf.tsx).
      const scoreIds = rowsWindow.map((r) => r.whs_score_id).filter((v): v is string => !!v);
      const connectionByScore = new Map<string, string | null>();
      const netByScore = new Map<string, number>();
      const ID_CHUNK = 20;
      for (let i = 0; i < scoreIds.length; i += ID_CHUNK) {
        const slice = scoreIds.slice(i, i + ID_CHUNK);
        const [scoresRes, netsRes] = await Promise.all([
          supabase.from('whs_scores' as never).select('id, connection_id').in('id', slice),
          supabase.from('gam_round_net' as never).select('whs_score_id, net_score').in('whs_score_id', slice),
        ]);
        if (scoresRes.error) throw scoresRes.error;
        if (netsRes.error) throw netsRes.error;
        for (const s of ((scoresRes.data ?? []) as unknown) as Array<{ id: string; connection_id: string | null }>) {
          connectionByScore.set(s.id, s.connection_id);
        }
        for (const n of ((netsRes.data ?? []) as unknown) as Array<{ whs_score_id: string; net_score: number | null }>) {
          if (n.whs_score_id && n.net_score != null && Number.isFinite(Number(n.net_score))) {
            netByScore.set(n.whs_score_id, Number(n.net_score));
          }
        }
      }

      // 6. Current handicap index per friend (latest snapshot per connection).
      const surfacedFriendIds = Array.from(new Set(rowsWindow.map((r) => r.user_id)));
      const currentHcpByUser = new Map<string, number>();
      const activeConnectionUsers = new Set<string>();
      if (surfacedFriendIds.length > 0) {
        const { data: connections, error: connectionsError } = await supabase
          .from('whs_connections')
          .select('id, user_id')
          .in('user_id', surfacedFriendIds)
          .is('deleted_at', null);
        if (connectionsError) throw connectionsError;
        const connToUser = new Map<string, string>();
        const connectionIds: string[] = [];
        for (const c of ((connections ?? []) as unknown) as Array<{ id: string; user_id: string }>) {
          connToUser.set(c.id, c.user_id);
          activeConnectionUsers.add(c.user_id);
          connectionIds.push(c.id);
        }
        if (connectionIds.length > 0) {
          const { data: snaps, error: snapsError } = await supabase
            .from('whs_handicap_snapshots' as never)
            .select('connection_id, handicap_index, observed_at')
            .in('connection_id', connectionIds)
            .order('observed_at', { ascending: false });
          if (snapsError) throw snapsError;
          for (const s of ((snaps ?? []) as unknown) as Array<{
            connection_id: string;
            handicap_index: number | string | null;
            observed_at: string;
          }>) {
            const uid = connToUser.get(s.connection_id);
            if (!uid || currentHcpByUser.has(uid)) continue;
            if (s.handicap_index != null) currentHcpByUser.set(uid, Number(s.handicap_index));
          }
        }
      }

      // 7. Feats — derived from the round stats already selected above.
      //    Priority order is rarest first; capped at two per row.
      const featsForRound = (r: Round): RoundFeat[] => deriveRoundFeats(r);

      // 7b. PERSONAL REFERENCE (BRIEF_UNDER_PAR_RED, part 2) — each surfaced
      //     friend's history at the course they played. One extra round-trip,
      //     scoped to the (user, course) pairs actually on screen.
      const surfacedCourseIds = Array.from(
        new Set(rowsWindow.map((r) => r.course_id).filter((v): v is string => !!v)),
      );
      type Hist = { rounds: number; best: number; sum: number };
      const histKey = (u: string, c: string) => `${u}|${c}`;
      const histBy = new Map<string, Hist>();
      if (surfacedCourseIds.length > 0) {
        const { data: hist, error: histError } = await supabase
          .from('gam_round_stats' as never)
          .select('user_id, course_id, gross_score')
          .in('user_id', surfacedFriendIds)
          .in('course_id', surfacedCourseIds)
          .eq('holes_played', 18);
        if (histError) throw histError;
        for (const h of ((hist ?? []) as unknown) as Array<{
          user_id: string;
          course_id: string | null;
          gross_score: number | null;
        }>) {
          if (!h.course_id || h.gross_score == null) continue;
          const k = histKey(h.user_id, h.course_id);
          const cur = histBy.get(k);
          if (!cur) histBy.set(k, { rounds: 1, best: h.gross_score, sum: h.gross_score });
          else {
            cur.rounds += 1;
            cur.sum += h.gross_score;
            if (h.gross_score < cur.best) cur.best = h.gross_score;
          }
        }
      }

      // 7c. INSIGHT SET (BRIEF_FRIENDS_INSIGHT_SET) — three cheap reads.
      //
      //  i.  HOLE ROWS. State 6 (the nine-by-nine split) and the hole numbers
      //      on the ace / albatross lines need them. MEASURED: index scan on
      //      whs_score_holes_score_idx, ~18 rows per score, 3.3ms total for ten
      //      scores. Affordable, so state 6 is IN and no line guesses where a
      //      feat fell.
      const nineByScore = new Map<string, { front: number; back: number }>();
      const aceHoleByScore = new Map<string, number>();
      const albatrossHoleByScore = new Map<string, number>();
      if (scoreIds.length > 0) {
        const { data: holes, error: holesError } = await supabase
          .from('whs_score_holes' as never)
          .select('score_id, hole_no, par, actual_gross')
          .in('score_id', scoreIds);
        if (holesError) throw holesError;
        type Hole = {
          score_id: string;
          hole_no: number | null;
          par: number | null;
          actual_gross: number | null;
        };
        const acc = new Map<string, { fp: number; fg: number; bp: number; bg: number; fn: number; bn: number }>();
        for (const h of ((holes ?? []) as unknown) as Hole[]) {
          if (h.hole_no == null || h.par == null || h.actual_gross == null) continue;
          if (h.actual_gross === 1) aceHoleByScore.set(h.score_id, h.hole_no);
          else if (h.par - h.actual_gross === 3) albatrossHoleByScore.set(h.score_id, h.hole_no);
          const a = acc.get(h.score_id) ?? { fp: 0, fg: 0, bp: 0, bg: 0, fn: 0, bn: 0 };
          if (h.hole_no <= 9) {
            a.fp += h.par;
            a.fg += h.actual_gross;
            a.fn += 1;
          } else {
            a.bp += h.par;
            a.bg += h.actual_gross;
            a.bn += 1;
          }
          acc.set(h.score_id, a);
        }
        acc.forEach((a, sid) => {
          // Both nines must be complete, or the split says nothing true.
          if (a.fn !== 9 || a.bn !== 9) return;
          nineByScore.set(sid, { front: a.fg - a.fp, back: a.bg - a.bp });
        });
      }

      //  ii. COURSE RECORDS. ONE RPC FOR THE WHOLE SURFACED SET — its windowed
      //      query compares each requested round with the lowest earlier gross
      //      on the exact course_id. It returns only the live holder, only after
      //      a strict beat; first rounds and equals return nothing. No N+1.
      type CourseRecordFact = { gross: number; beatenGross: number; heldBy: string | null };
      const recordFactByScore = new Map<string, CourseRecordFact>();
      if (scoreIds.length > 0) {
        const { data: recordFacts, error: recordFactsError } = await supabase.rpc(
          'get_live_course_record_facts',
          { p_score_ids: scoreIds },
        );
        if (recordFactsError) throw recordFactsError;
        for (const fact of recordFacts ?? []) {
          const round = rowsWindow.find((r) => r.whs_score_id === fact.score_id);
          if (!round || round.gross_score == null) continue;
          recordFactByScore.set(fact.score_id, {
            gross: round.gross_score,
            beatenGross: fact.beaten_gross,
            heldBy: fact.held_by,
          });
        }
      }

      //  iii. FIRST SUB-80. Earliest sub-80 play_date per surfaced friend.
      const firstSub80ByUser = new Map<string, string>();
      if (surfacedFriendIds.length > 0) {
        const { data: sub80, error: sub80Error } = await supabase
          .from('gam_round_stats' as never)
          .select('user_id, play_date')
          .in('user_id', surfacedFriendIds)
          .eq('holes_played', 18)
          .eq('sub_80', true);
        if (sub80Error) throw sub80Error;
        for (const s of ((sub80 ?? []) as unknown) as Array<{ user_id: string; play_date: string }>) {
          const cur = firstSub80ByUser.get(s.user_id);
          if (!cur || s.play_date < cur) firstSub80ByUser.set(s.user_id, s.play_date);
        }
      }


      // 8. Assemble rows.
      const out: CircleRoundRow[] = rowsWindow.map((r): CircleRoundRow => {
        const profile = profileById.get(r.user_id);
        /* ABSENT STAYS ABSENT: no net_score, no net. Never gross, never hcp_at_time. */
        const net = r.whs_score_id ? netByScore.get(r.whs_score_id) ?? null : null;
        const current = currentHcpByUser.get(r.user_id) ?? null;
        const hist = r.course_id ? histBy.get(histKey(r.user_id, r.course_id)) : undefined;
        const hcpDelta =
          current != null && r.hcp_at_time != null
            ? Math.round((current - Number(r.hcp_at_time)) * 10) / 10
            : null;
        return {
          round_id: r.whs_score_id ?? `${r.user_id}-${r.play_date}`,
          score_id: r.whs_score_id,
          connection_id: r.whs_score_id ? connectionByScore.get(r.whs_score_id) ?? null : null,
          user_id: r.user_id,
          display_name: profile?.display_name ?? 'Player',
          profile_photo_url: profile?.profile_photo_url ?? null,
          player_club_id: profile?.primary_club_id ?? null,
          play_date: r.play_date,
          course_name: r.course_name,
          course_id: r.course_id ?? null,
          gross: r.gross_score,
          course_par: r.course_par ?? null,
          rounds_here: hist?.rounds ?? null,
          best_here: hist?.best ?? null,
          avg_gross_here: hist ? Math.round((hist.sum / hist.rounds) * 10) / 10 : null,

          net,
          hcp_delta: hcpDelta,
          hcp_at_time: r.hcp_at_time == null ? null : Number(r.hcp_at_time),
          current_handicap_index: current,
          handicap_visibility: profile?.handicap_visibility ?? null,
          eg_visible: profile?.eg_visible === true,
          has_active_whs_connection: activeConnectionUsers.has(r.user_id),
          feats: featsForRound(r),

          birdies: r.birdies,
          eagles: r.eagles,
          albatrosses: r.albatrosses,
          holes_in_one: r.holes_in_one,
          clean_card: r.clean_card,
          longest_birdie_run: r.longest_birdie_run,
          longest_par_or_better_run: r.longest_par_or_better_run,
          sub_80: r.sub_80,
          ace_hole: r.whs_score_id ? aceHoleByScore.get(r.whs_score_id) ?? null : null,
          albatross_hole: r.whs_score_id ? albatrossHoleByScore.get(r.whs_score_id) ?? null : null,
          front_nine_to_par: r.whs_score_id ? nineByScore.get(r.whs_score_id)?.front ?? null : null,
          back_nine_to_par: r.whs_score_id ? nineByScore.get(r.whs_score_id)?.back ?? null : null,
          is_course_record: !!r.whs_score_id && recordFactByScore.has(r.whs_score_id),
          course_record_fact: r.whs_score_id ? recordFactByScore.get(r.whs_score_id) ?? null : null,
          is_first_sub_80:
            r.sub_80 === true && firstSub80ByUser.get(r.user_id) === r.play_date,
          suggested:
            scope === 'everyone'
              ? r.user_id !== userId && !circleSet.has(r.user_id)
              : suggestedIds.has(r.whs_score_id ?? `${r.user_id}-${r.play_date}`),
          is_self: r.user_id === userId,
          delta_index: r.delta_index == null ? null : Number(r.delta_index),
          stableford_points:
            r.stableford_points == null ? null : Number(r.stableford_points),

        };

      });

      return out;
    },
    // Guests: the circle reads (incl. whs_score_holes) are member-only and
    // 401 for anonymous sessions — never fire them.
    enabled: !!userId && !isGuest,
    // The source is the England Golf sync, which lands roughly DAILY. A
    // one-minute threshold checked ~1,400 times for something that arrives
    // once, on a mobile WebView. No polling here, then or now.
    staleTime: 30 * 60 * 1000,

  });
}
