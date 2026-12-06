import { useProTourCourses } from '@/hooks/useProTourCourses';
import { courseTiles114 } from '@/features/pro-profile/tourPro114Rules';
import React, { useMemo } from 'react';
import { useUserCourseSummary } from '@/hooks/useUserCourseSummary';
import { Courses100Head, Courses100Scoring, Courses100StillToRate, Courses100Extreme } from './courses/Courses100Bits';
import { headTitle, highestLowest, inCommonCount, scoringRows } from './courses/coursesTab100Rules';
import { Button } from '@/components/ui/button';
import { AddCourseModal } from './courses/AddCourseModal';
import { usePlayedUnratedCourses } from '@/hooks/usePlayedUnratedCourses';
import { useNavigate } from 'react-router-dom';
import { scrollElementIntoView } from '@/lib/getScrollParent';
import type { Archive100Course } from './courses/Archive100';
import './courses/profileCourses100.css';
import { AllCoursesList } from './courses/AllCoursesList';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

import { useUserAnalyticsCourses, type UserAnalyticsCourse } from '@/hooks/gam/useUserAnalyticsCourses';
import { useTop100ProgressForUser } from '@/hooks/useTop100ProgressForUser';
import { useUserCourseActivity } from '@/hooks/useUserCourseActivity';
import { countTop100Played } from '@/hooks/countTop100Played';
import { useTop100Distribution } from '@/hooks/gam/useTop100Distribution';
import { useGamRecordConfig } from '@/hooks/gam/useGamRecordConfig';
import { top100Standing } from '@/lib/gam/top100Standing';
import { CoursesMapSection, type MapPoint } from './courses/CoursesMapSection';
import { TheChaseSection } from './courses/TheChaseSection';
import { YourSignatureSection } from './courses/YourSignatureSection';
import { CourseLegacyCard } from './courses/CourseLegacyCard';
import type { ProfileRatingRow } from './courses/AllCoursesList';
import { handicapOwnerFirstName } from './handicap/ProfileHandicapTab';

interface ProfileCoursesTabProps {
  userId: string;
  isOwnProfile: boolean;
  displayName?: string;
  viewerId?: string;
  isTourPro?: boolean;
}

/** Golfer Courses: page-level reads own metadata, ratings and analytics. Visitor
 * comparisons use the two existing viewer hooks; no independent cache keys.
 * Shared children opt in to pf100, preserving default/pro consumers. */
export const ProfileCoursesTab: React.FC<ProfileCoursesTabProps> = ({
  userId,
  isOwnProfile,
  displayName,
  viewerId,
  isTourPro = false,
}) => {
  const proCourses = useProTourCourses(isTourPro ? userId : undefined);
  const navigate = useNavigate();
  const stillRef = React.useRef<HTMLElement>(null);
  const [addOpen, setAddOpen] = React.useState(false);
  const rate = (id: string) => navigate(`/courses/${id}/rate`);
  const viewerActivity = useUserCourseActivity(!isOwnProfile ? viewerId : undefined);
  const viewerProgress = useTop100ProgressForUser(!isOwnProfile ? viewerId : undefined);
  const unrated = usePlayedUnratedCourses(isOwnProfile ? userId : undefined);
  const ownerFirstName = handicapOwnerFirstName(displayName, null)?.trim() || null;
  const { totalCoursesPlayed, countriesPlayed, countryTallies, coursePoints, unmappedCount, courseNames, isLoading, ...summaryStatus } = useUserCourseSummary(userId);
  const activityQuery = useUserCourseActivity(userId);
  const { data: userActivity } = activityQuery;
  const { data: distribution } = useTop100Distribution();
  const { data: recordConfig } = useGamRecordConfig();

  // One count, two consumers. The record tile and the filter chip must never disagree. This is distinct courses in ANY Top 100 list, which is NOT total_played_top100 (that is the global list alone).
  const top100Ids = useMemo(
    () => (userActivity ? new Set(userActivity.filter((a) => a.is_top100).map((a) => a.course_id)) : null),
    [userActivity],
  );
  const top100Count = userActivity ? countTop100Played(userActivity) : null;

  const mapPoints = useMemo<MapPoint[]>(
    () => (coursePoints ?? []).map((p) => ({ ...p, isTop100: !!top100Ids?.has(p.id) })),
    [coursePoints, top100Ids],
  );

  // PAGE-LEVEL scoring source. The RPC resolves auth.uid() server-side, so it
  // is own-profile only - rows never re-subscribe per card.
  const analyticsQuery = useUserAnalyticsCourses({ enabled: isOwnProfile });
  const { data: analyticsCourses } = analyticsQuery;
  const scoringByCourseId = useMemo(() => {
    const m = new Map<string, UserAnalyticsCourse>();
    if (!isOwnProfile) return m;
    for (const row of analyticsCourses ?? []) {
      if (row?.course_id) m.set(row.course_id, row);
    }
    return m;
  }, [isOwnProfile, analyticsCourses]);

  const progressQuery = useTop100ProgressForUser(userId);
  const { data: top100Progress } = progressQuery;
  const metadataQuery = useQuery({
    queryKey: ['user-played-courses-full', userId, userActivity?.length ?? 0],
    enabled: !!userId && (userActivity?.length ?? 0) > 0,
    queryFn: async (): Promise<Archive100Course[]> => {
      const { data, error } = await supabase.from('golf_courses').select('id, name, country, sub_country, thumbnail_image, global_rank').in('id', (userActivity ?? []).map(a => a.course_id));
      if (error) throw error;
      return data ?? [];
    }, staleTime: 60_000,
  });

  // ONE course_ratings select for this member, read by both the course list
  // and Your Signature. Do not add a second fetch.
  const ratingsQuery = useQuery({
    queryKey: ['profile-course-rating-rows', userId],
    enabled: !!userId,
    queryFn: async (): Promise<ProfileRatingRow[]> => {
      const { data, error } = await supabase
        .from('course_ratings')
        .select('id, course_id, rating, review, design_score, condition_score, clubhouse_score, facilities_score, review_date, created_at')
        .eq('user_id', userId)
        .eq('is_mock', false);
      if (error) throw error;
      return (data ?? []) as ProfileRatingRow[];
    },
    staleTime: 60_000,
  });

  const { data: ratingRows } = ratingsQuery;

  /**
   * THE RATING FIGURE AND WHAT IT AVERAGES OVER.
   *
   * The mean of this member's own `course_ratings` rows, mock rows excluded and
   * zero ratings excluded. The COUNT travels with the mean because the strip's
   * label had to shorten to "RATING" to fit its column, and "RATING 8.4" alone
   * reads as one course's rating rather than the mean of however many. The basis
   * line beneath the strip names the count; without it the figure is ambiguous.
   *
   * It is NOT the 49 played courses and NOT the 35 with imported rounds - a
   * member can play a course without rating it. Three populations, three
   * definitions, all three now stated where they render.
   */
  const ratingSummaryQuery = useQuery({
    queryKey: ['user-avg-rating', userId],
    enabled: !!userId,
    queryFn: async (): Promise<{ avg: number; n: number } | null> => {
      const { data: ratings, error } = await supabase
        .from('course_ratings')
        .select('rating')
        .eq('user_id', userId)
        .eq('is_mock', false)
        .gt('rating', 0);

      if (error) throw error;
      if (!ratings || ratings.length === 0) return null;
      return {
        avg: ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length,
        n: ratings.length,
      };
    },
    staleTime: 60_000,
  });
  const { data: ratingSummary } = ratingSummaryQuery;
  const avgRating = ratingSummary?.avg ?? null;

  // World Top 100 standing - the GLOBAL list's count only, matched to the
  // trophy-room caller's floor/crossover/minDenominator. Never quoted against
  // the all-lists tile figure.
  const globalPlayed = top100Progress?.total_played_top100 ?? null;
  let standingLine: string | null = null;
  if (isOwnProfile && globalPlayed != null && distribution && recordConfig) {
    const st = top100Standing(
      distribution, 'global', globalPlayed,
      recordConfig.top100ShareFloor, recordConfig.top100RankCrossover, recordConfig.shareMinDenominator,
    );
    if (st.kind === 'share') {
      standingLine = `You have played ${globalPlayed} of the World Top 100, more than ${st.pct}% of members.`;
    } else if (st.kind === 'ordinal') {
      standingLine = `You have played ${globalPlayed} of the World Top 100, among the top ${st.members} of any member.`;
    }
  }

  const pending = isLoading || activityQuery.isLoading || metadataQuery.isLoading || ratingsQuery.isLoading || ratingSummaryQuery.isLoading || progressQuery.isLoading || (!isOwnProfile && !!viewerId && (viewerActivity.isLoading || viewerProgress.isLoading)) || (isOwnProfile && (unrated.loading || analyticsQuery.isLoading));
  const errors = [activityQuery, metadataQuery, ratingsQuery, ratingSummaryQuery, progressQuery, ...(!isOwnProfile && viewerId ? [viewerActivity, viewerProgress] : []), ...(isOwnProfile ? [analyticsQuery] : [])].filter(q => q.isError);
  if (pending) return <div className="pc100" aria-busy="true"><div className="pc100-head"><i className="pc100-bone pc100-bone-kicker"/><i className="pc100-bone pc100-bone-title"/></div><div className="pc100-tiles ov48-tiles">{[1,2,3].map(n=><i key={n} className="pc100-bone pc100-bone-tile"/>)}</div><section className="pc100-section"><div className="pc100-head"><i className="pc100-bone pc100-bone-kicker"/><i className="pc100-bone pc100-bone-title"/></div><div className="pc100-map-layout"><i className="pc100-bone pc100-bone-map"/><div>{[1,2,3,4,5].map(n=><i key={n} className="pc100-bone pc100-bone-bar"/>)}</div></div></section></div>;
  if (errors.length || summaryStatus.isCoursesError || summaryStatus.isCountriesError) return <div className="pc100"><div className="pc100-head"><span className="ov48-kicker">Courses</span></div><div className="pc100-error"><b>Couldn't load courses</b><p>Check your connection and try again.</p><Button variant="ghost" className="pc100-action pc100-white" onClick={() => { errors.forEach(q => void q.refetch()); if (summaryStatus.isCoursesError) void summaryStatus.refetchCourses(); if (summaryStatus.isCountriesError) void summaryStatus.refetchCountries(); }}>Retry</Button></div></div>;
  if (totalCoursesPlayed === 0) return <div className="pc100"><Courses100Head kicker="Courses" title={isOwnProfile ? 'Your course record starts here' : ownerFirstName ? `${ownerFirstName} hasn't added a course yet` : "They haven't added a course yet"}/>{isOwnProfile ? <div className="pc100-empty"><b>Every course you play, in one place</b><p>Add the courses you have played. Connect your handicap and every round you play adds its course here on its own.</p><Button variant="ghost" className="pc100-empty-button" onClick={()=>setAddOpen(true)}>+ Add courses</Button></div> : <p className="pc100-visitor-empty">When {ownerFirstName ? `${ownerFirstName} plays or rates` : 'they play or rate'} a course, it shows here.</p>}{addOpen && <AddCourseModal userId={userId} existingCourseIds={[]} initialTab="add" onClose={()=>setAddOpen(false)}/>}</div>;
  const extremes = highestLowest(ratingRows ?? []);
  const metadata = metadataQuery.data ?? [];
  const extremesNode = extremes ? <div className="pc100-extremes">{[ ['Highest', extremes.high], ['Lowest', extremes.low] ].map(([label, r]) => {
    if (typeof r === 'string') return null;
    const c = metadata.find(c=>c.id===r.course_id);
    if (!c) return null;
    return <Courses100Extreme key={String(label)} label={String(label)} name={c.name} score={r.rating ?? 0} src={c.thumbnail_image} onClick={()=>navigate(`/courses/${c.id}`)}/>;
  })}</div> : null;
  const proTiles = isTourPro && proCourses.isSuccess && !proCourses.isError && proCourses.data instanceof Map && proCourses.data.size > 0 ? courseTiles114(proCourses.data, metadata) : null;
  const tiles = [
    proTiles?.[0] ?? { label: 'Top 100', value: top100Count == null ? '—' : String(top100Count), caption: 'In any list' },
    proTiles?.[1] ?? { label: 'Average', value: avgRating == null ? '—' : avgRating.toFixed(1), caption: ratingSummary ? `Of ${ratingSummary.n} rated` : 'None rated yet' },
    isOwnProfile ? { label: 'To rate', value: String(unrated.count), caption: 'Played, not rated' } : viewerId ? { label: 'In common', value: String(inCommonCount(userActivity ?? [], viewerActivity.data ?? [])), caption: "You've both played" } : { label: 'Rated', value: String(ratingSummary?.n ?? 0), caption: 'Courses' },
  ];
  return <div className="pc100">
    <Courses100Head kicker="Courses" title={headTitle(totalCoursesPlayed, countriesPlayed, countryTallies ?? [])}/>
    <div className="pc100-tiles ov48-tiles">{tiles.map((tile,i)=>{ const content=<><b>{tile.value}{'suffix' in tile && <em className="tp114-courses-suffix">{tile.suffix}</em>}</b><span>{tile.label}</span><small>{tile.caption}</small></>; return isOwnProfile && i===2 && unrated.count>0 ? <button type="button" key={tile.label} className="pc100-tile ov48-tile pf98-tile" onClick={()=>{if(stillRef.current)scrollElementIntoView(stillRef.current,{offset:80,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}>{content}</button> : <div key={tile.label} className="pc100-tile ov48-tile pf98-tile">{content}</div>; })}</div>
    {standingLine && <p className="pc100-standing">{standingLine.split(/(\d+(?:\.\d+)?%?)/g).map((part,i)=>/^[\d.]+%?$/.test(part)?<b key={i}>{part}</b>:part)}</p>}
    {countryTallies && <CoursesMapSection variant="pf100" tallies={countryTallies} points={mapPoints} unmapped={unmappedCount} isOwnProfile={isOwnProfile} ownerFirstName={ownerFirstName}/>}
    <TheChaseSection variant="pf100" userId={userId} isOwnProfile={isOwnProfile} ownerFirstName={ownerFirstName} viewerLists={viewerProgress.data?.lists}/>
    <YourSignatureSection variant="pf100" rows={ratingRows ?? []} isOwnProfile={isOwnProfile} ownerFirstName={ownerFirstName} extremes={extremesNode}/>
    {isOwnProfile && <Courses100Scoring rows={scoringRows(analyticsCourses ?? [])} onCourse={id=>navigate(`/courses/${id}`)}/>}
    {isOwnProfile && <Courses100StillToRate courses={unrated.courses} onRate={rate} sectionRef={stillRef}/>}
    <AllCoursesList variant="pf100" userId={userId} isOwnProfile={isOwnProfile} displayName={displayName} scoringByCourseId={scoringByCourseId} top100Count={top100Count ?? undefined} ratingRows={ratingRows} courseRows={metadata} activity={userActivity}/>
    {isOwnProfile && <CourseLegacyCard variant="pf100" userId={userId} isOwnProfile={isOwnProfile} coursesPlayed={totalCoursesPlayed} countriesPlayed={countriesPlayed} top100Played={top100Count} points={coursePoints ?? []} names={courseNames} ratings={ratingRows ?? []} displayName={displayName}/>}
  </div>;
};
