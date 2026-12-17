import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useCourseClaim, useCourseClaimStatus } from '@/hooks/useCourseClaim';
import { supabase } from '@/integrations/supabase/client';
import NearbySection from './NearbySection';
import { useCourseCoordinates } from '@/hooks/useCourseCoordinates';
import { useNearbyBusinesses } from '@/hooks/useNearbyBusinesses';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { toast } from '@/lib/toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
// CourseLocationPills is intentionally no longer rendered on this tab (untouched file).
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';
import { analyticsEvents } from '@/utils/analyticsEvents';

import { placeText } from './about/lower86Rules';
import CourseFactsAndTees from './about/CourseFactsAndTees';
import AboutThisPlace from './about/AboutThisPlace';
import TheVerdict from './about/TheVerdict';
import CourseLatelySection from './about/CourseLatelySection';
import CourseHonoursSection from './about/CourseHonoursSection';
import DefendsPar from './about/DefendsPar';
import RecordBook from './about/RecordBook';
import { CourseProsSection } from './CourseProsSection';
import WhatPeopleSay from './about/WhatPeopleSay';
import Photos from './about/Photos';
import WhereItIs from './about/WhereItIs';
import KeepExploring from './about/KeepExploring';
import ClaimFooterRow from './about/ClaimFooterRow';


// Brief 86 D3: the website row opens the site directly; CourseWebsiteSheet.tsx stays on disk.
import ClaimCourseSheet from './ClaimCourseSheet';
import ClaimUnderReviewNotice from './ClaimUnderReviewNotice';
import ClaimedCourseProfileLink from './ClaimedCourseProfileLink';

/**
 * BRIEF_COURSE_TAB_REBUILD §3.10 — THE LADDER HAS MOVED, NOT GONE.
 *
 * The SI ladder (with its explainer paragraph), the par-type bars and the
 * hole-by-hole rows now render in the All 18 holes analytical sheet.
 * SiLadder, buildSiLadder and CourseAnalyticsPanels are all untouched; only the
 * surface that calls them changed, so this tab no longer imports them.
 */

interface Course {
  id: string;
  name: string;
  country: string;
  region?: string;
  sub_country?: string;
  local_area?: string;
  continent?: string;
  global_rank?: number | null;
  regional_rank?: number | null;
  usa_rank?: number | null;
  country_rank?: number | null;
  description?: string;
  thumbnail_image?: string;
  latitude?: number | null;
  longitude?: number | null;
  website_url?: string | null;
  club_id?: string | null;
  course_top100_memberships?: Array<{ list_id?: string; rank?: number | null; top100_lists: { slug?: string | null; name?: string | null; is_active?: boolean | null } | null }>;
}

interface CourseAboutTabProps {
  course: Course;
  onTabChange?: (tab: string) => void;
}

const CourseAboutTab = ({ course, onTabChange }: CourseAboutTabProps) => {
  const { t } = useTranslation('courses');
  const [showClaimSheet, setShowClaimSheet] = useState(false);
  const { user } = useSupabaseSession();
  const [searchParams] = useSearchParams();
  const legendCategoryParam = searchParams.get('cat');
  
  
  const navigate = useNavigate();
  const { data: courseClaim } = useCourseClaim(course.id);
  const { data: claimStatus } = useCourseClaimStatus(course.id);

  const { coords, loading: coordsLoading } = useCourseCoordinates({
    courseId: course.id,
    clubId: course.club_id ?? null,
    latitude: course.latitude,
    longitude: course.longitude,
    name: course.name,
    country: course.country,
    subCountry: course.sub_country,
    region: course.region,
  });

  // Shared cached query — NearbySection uses the same params, so no extra fetch.
  const nearbyLat = coords?.lat ?? course.latitude;
  const nearbyLng = coords?.lng ?? course.longitude;
  const { data: nearbyBusinesses } = useNearbyBusinesses(nearbyLat, nearbyLng);
  const nearbyPins = React.useMemo(
    () =>
      (nearbyBusinesses ?? [])
        .filter((b) => Number.isFinite(b.lat) && Number.isFinite(b.lng))
        .map((b) => ({
          id: b.id,
          name: b.name,
          slug: b.slug,
          lat: b.lat,
          lng: b.lng,
          category: b.category,
        })),
    [nearbyBusinesses],
  );


  /* §3.6 — the rating reads now live inside WhatPeopleSay, and the friends
     average is not a figure on this tab at all: the friends strip below names
     the people, which is the more useful form of the same fact. */


  const handleRateClick = () => {
    if (!user) {
      toast("Sign in required", { description: "Please sign in to rate courses" });
      navigate('/auth');
      return;
    }
    navigate(`/courses/${course.id}/rate`);
  };

  return (
    <div
      className="animate-in fade-in duration-200"
      style={{ paddingBottom: 8 }}
    >
      {/* ══ BLOCK 1 — THE CARD (what the course is) ══
          The location pills are NOT rendered here: the mock puts the place in
          the hero, and a second row of light pills above the facts was the
          foreign block on this tab. CourseLocationPills.tsx is untouched. */}

      {/* ONE OWNER FOR THE SEAMS: AboutSection's own 34px lead-in. The grid
          gap that used to sit here added to it, so every seam measured 58. */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0 }}>
        {/* BRIEF_COURSE_TAB_1A — the verdict is the first thing under the tabs,
            then the place, the tees as a finding, and how it defends par. */}
        <TheVerdict courseId={course.id} courseName={course.name} />
        {/* CS1 — Lately here, between the verdict and About this course. */}
        <CourseLatelySection courseId={course.id} userId={user?.id} />
        {/* The honours board, directly after Lately here. */}
        <CourseHonoursSection courseId={course.id} userId={user?.id} />
        <AboutThisPlace courseId={course.id} description={course.description} />
        <CourseFactsAndTees courseId={course.id} courseName={course.name} clubName={(course as { club_name?: string | null }).club_name ?? null} />
        <DefendsPar courseId={course.id} courseName={course.name} />

        {/* §3.6 — WHAT PEOPLE SAY, flat. The score and the viewer's own score
            only; the five-bar histogram and the four category scores render on
            the Reviews tab instead (nothing deleted). */}
        <WhatPeopleSay
          courseId={course.id}
          courseName={course.name}
          onRateClick={handleRateClick}
          onSeeAllReviews={() => onTabChange?.('reviews')}
        />

        {/* §3.5 — THE RECORD BOOK, flat. Same read as the Panel version
            (useCourseRecordSummary over get_course_legends); CourseRecordBook.tsx
            itself is untouched. It owns its own 20px gutter, so it sits OUTSIDE
            the padded block below. */}
        <RecordBook
          courseId={course.id}
          courseName={course.name}
          onSeeAll={() => onTabChange?.('legends')}
        />

        {/* Brief 215 — the club's pros, between the record book and Photos. Read
            only for a course whose club page is claimed; otherwise nothing. */}
        <CourseProsSection courseId={course.id} courseName={course.name} hasClubPage={!!course.club_id && claimStatus?.state === 'claimed'} />

        {/* BRIEF_COURSE_TAB_1A P3.2 — Who plays here is OFF this tab: it counted
            reviewers (course_ratings), never players. WhoPlaysHere.tsx stays on disk. */}

        {/* §3.8 — PHOTOS. The mosaic is unchanged; only its heading is now the
            shared section heading with localised counts. */}
        <Photos courseId={course.id} onSeeAll={() => onTabChange?.('media')} />

        {/* §3.9 — WHERE IT IS. Same map card, same cached nearby pins, now
            under a heading with the place named beside it. */}
        <WhereItIs
          courseId={course.id}
          courseName={course.name}
          locationText={placeText(course)}
          coords={coords ?? null}
          coordsLoading={coordsLoading}
          nearby={nearbyPins}
          osmAttribution={!(course.latitude && course.longitude)}
        />

        {/* §3.11 — KEEP EXPLORING, flat. Nearby, the Top 100 list and the
            official website; the same rows and the same routing, no Panel.
            CourseActionRows.tsx is untouched and was deleted 10 Sep 2026. */}
        <KeepExploring
          course={course}
          onClaimClick={
            course.club_id && claimStatus?.state === 'unclaimed'
              ? () => setShowClaimSheet(true)
              : undefined
          }
        >
          {/* Brief 87 S15 — a pending claim shows the existing notice in the claim tile's place. */}
          {course.club_id && claimStatus?.state === 'pending' ? (
            <div style={{ padding: '0 20px', marginTop: 8 }} data-claim-pending87><ClaimUnderReviewNotice /></div>
          ) : null}
        </KeepExploring>

        {/* RULED: only CLAIMED stays in the flow — "managed by X" is a fact
            about the course, useful to every reader, and it sits with the
            course's own information. Under review moved to the footer. */}
        {course.club_id && claimStatus?.state === 'claimed' && claimStatus.business && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, padding: '0 20px' }}>
            <ClaimedCourseProfileLink business={claimStatus.business} />
          </div>
        )}
      </div>

      <div style={{ height: 20 }} />
      <NearbySection lat={coords?.lat ?? course.latitude} lng={coords?.lng ?? course.longitude} />



      {course.club_id && (
        <ClaimCourseSheet
          open={showClaimSheet}
          onClose={() => setShowClaimSheet(false)}
          clubId={course.club_id}
          sourceCourseId={course.id}
        />
      )}

      <ScrollToTopGlass />
    </div>
  );
};

export default CourseAboutTab;
