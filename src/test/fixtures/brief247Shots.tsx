/** Browser-only screenshot fixture for Brief 247; not imported by the app or
 * registered as a route. The runner (src/test/brief247Shots.browser.py) serves
 * its entry document locally and answers every data read with fixture data.
 * The club profile line (part s5) sits in the real club hero, and part s15 is
 * a Picked for you card with its plate (rulings of 22 Dec). */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/i18n';
import { CourseTitleOverlay } from '@/components/golf-club/GolfClubView';
import { CourseRow } from '@/features/search-v2/components/CourseRow';
import { CourseListRow } from '@/components/courses/CourseListRow';
import type { StatBrowseRow } from '@/components/courses/useStatBrowse';
import { CourseStatusCard } from '@/features/course-status/CourseStatusCard';
import { ClubHeroStatus } from '@/features/course-status/CourseHeroStatus';
import { BusinessProfileHero } from '@/components/business/hero/BusinessProfileHero';
import { PlayedCard } from '@/components/courses/browse/RegionRails';
import { groupActivity } from '@/components/courses/browse/WhoPlayingSection';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';
import { CourseStatusTeam } from '@/features/course-status/CourseStatusTeam';
import { CourseStatusMoment } from '@/features/course-status/CourseStatusMoment';
import { LedgerRow } from '@/features/activity-v2/components/LedgerRow';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import '@/index.css';

const part = new URLSearchParams(window.location.search).get('part') ?? 's1';
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const noop = () => {};

const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const notif = (id: string, type: string, title: string, message: string, data: Record<string, unknown>, hours: number): ActivityFeedRowV2 => ({
  notif_id: id, notif_type: type, created_at: ago(hours), is_read: true, message, title, entity_id: null, entity_type: null, data,
  actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null, actor_kind: 'business', actor_route_id: null,
  liker_avatar_urls: null, target_course_name: null, target_course_image: null, target_poster_url: null, target_review_rating: null,
} as ActivityFeedRowV2);
const ROWS = [
  notif('a', 'course_status_earned', "Royal St George's is Top 5%", '14th of 285 courses on clbhouz', { tier: 'top5', pct: '5%', business_id: 'b-rsg', course_id: 'c-rsg', place: 14, pool: 285 }, 2),
  notif('b', 'course_status_risk', "Worplesdon's Top 10% is at risk", '0.01 above the line', { tier: 'top10', pct: '10%', business_id: 'b-w', course_id: 'c-w', score: 8.64, line: 8.63 }, 24),
  notif('c', 'course_status_earned', 'Royal Porthcawl is Top 10%', '26th of 285 courses on clbhouz', { tier: 'top10', pct: '10%', business_id: 'b-rp', course_id: 'c-rp', place: 26, pool: 285 }, 96),
];
const SEARCH = [
  { id: 'c-yas', name: 'Yas Links Abu Dhabi', sub_country: 'Abu Dhabi', country: 'UAE', avg_rating: 10 },
  { id: 'c-rcd', name: 'Royal County Down (Championship)', sub_country: 'Newcastle', country: 'Northern Ireland', avg_rating: 9.36 },
  { id: 'c-tralee', name: 'Tralee Golf Club', sub_country: 'Kerry', country: 'Ireland', avg_rating: 9.77 },
  { id: 'c-morf', name: 'Morfontaine (Grand Parcours)', sub_country: 'Oise', country: 'France', avg_rating: 10 },
  { id: 'c-pennard', name: 'Pennard Golf Club', sub_country: 'Swansea', country: 'Wales', avg_rating: 9.2 },
];
const LONG = 'Royal County Down Golf Club and Championship Links of Newcastle (Championship)';
const listRow = { course_id: 'c-rcd', name: LONG, region: 'County Down', sub_country: 'Northern Ireland', country: 'United Kingdom', image_url: null, rounds: 9, all_rounds: 9, avg_rating: 9.36, rating_count: 9 } as unknown as StatBrowseRow;

const railCourse = (id: string, name: string): PlayedCourse => ({ id, name, imageUrl: null as unknown as string, region: 'Surrey', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null });
const RAIL = [railCourse('c-morf', 'Worplesdon Golf Club'), railCourse('c-pennard', 'Pennard Golf Club')];
const ROUND: PlayedRoundRow = { whs_score_id: 'r', course_id: 'c', course_name: null, play_date: '2026-12-20', user_id: 'ben', display_name: 'Benjamin Holmes', profile_photo_url: null, gross_score: 82, course_par: 71, total_count: 1 };

const shell: React.CSSProperties = { background: '#0A0A0C', color: '#F8FAFC', padding: '18px 0' };
const heroBand: React.CSSProperties = { position: 'relative', padding: '120px 0 18px', background: 'linear-gradient(160deg,#3d5a4a 0%,#24382f 45%,#0f1714 100%)' };

function Hero({ id, name }: { id: string; name: string }) {
  return <div style={heroBand} data-shot-hero><CourseTitleOverlay course={{ id, name }} courseStats={null} reviewCount={0} onOpenStats={noop} recordHolders={[]} /></div>;
}

function Body() {
  if (part === 's1') return <Hero id="c-yas" name="Yas Links Abu Dhabi" />;
  if (part === 's2') return <Hero id="c-pennard" name="Pennard Golf Club" />;
  if (part === 's3') return <div data-shot-list>{SEARCH.map((course) => <CourseRow key={course.id} course={course} query="" onSelect={noop} />)}</div>;
  if (part === 's4') return <CourseStatusCard courseId="c-yas" name="Yas Links Abu Dhabi" onClose={noop} />;
  if (part === 's5') return <div data-shot-club>
    <BusinessProfileHero name="St George's Hill" logoUrl={null} coverUrl={null} verified placeLine="Golf club · Surrey" onAvatarTap={noop}
      followers={412} posts={0} onFollowers={noop} onPosts={noop} isFollowing={false} onFollowToggle={noop} onMessage={noop}
      renderMore={(trigger) => trigger} onOpenCoaching={noop} soonAction={{ label: 'Tee times', onTap: noop }}
      courseLine={<ClubHeroStatus businessId="b-sgh" enabled />} />
  </div>;
  if (part === 's15') return <div data-shot-rail style={{ padding: '0 16px', display: 'flex', gap: 12 }}>
    {RAIL.map((course) => <PlayedCard key={course.id} group={groupActivity([{ ...ROUND, whs_score_id: `r-${course.id}`, course_id: course.id }], [], [], new Map())[0]} course={course} homeCountry="England" autoplayGroup="brief247" onOpen={noop} />)}
  </div>;
  if (part === 's10') return <CourseStatusMoment event={{ event_id: 'ev-1', course_id: 'c-rsg', course_name: "Royal St George's Golf Club", business_id: 'b-rsg', club_name: "Royal St George's", tier: 'top5', pct: '5%', place: 14, pool: 285, window_months: 12 }} onClose={noop} onSee={noop} />;
  if (part === 's11') return <div data-shot-activity>{ROWS.map((row) => <LedgerRow key={row.notif_id} row={row} onMarkRead={noop} onLongPress={noop} />)}</div>;
  if (part === 's12') return <div data-shot-long>
    <CourseRow course={{ id: 'c-rcd', name: LONG, sub_country: 'Newcastle', country: 'Northern Ireland', avg_rating: 9.36 }} query="" onSelect={noop} />
    <div style={{ padding: '0 16px' }}><CourseListRow row={listRow} lens="rated" rank={2} onClick={noop} /></div>
  </div>;
  /* s6 chasing, s7 at risk, s8 not in yet, s9 loading, s13 Top 1%, s14 no ratings. */
  return <CourseStatusTeam businessId="b-team" />;
}

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><MemoryRouter><div style={shell} data-shot={part}><Body /></div></MemoryRouter></QueryClientProvider>,
);
