/** Brief 215 §2 (mock group 1): "Pros at {course}" on the course About tab.
 * get_course_club_pros alone supplies the club, its verified pros and what the
 * viewer may do; the read is made only for a course whose club page is claimed.
 * Rows are TeamPersonRow, the same row the club page Team section draws.
 * Nothing renders, with no gap, when there is no club page, while the read is
 * loading, when the read fails,
 * or when there are no pros and no card for this viewer.
 */
import { useNavigate } from 'react-router-dom';
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { ClubLogoFallback } from '@/features/business/proClub/ClubLogoFallback';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { TeamPersonRow } from '@/components/business/club/TeamPersonRow';
import { clubProCardKind, type ClubProRow } from '@/features/business/proClub/api';
import { useCourseClubPros } from '@/features/business/proClub/hooks';
import { ClubProViewerCard } from '@/features/business/proClub/ClubProViewerCard';
import '@/features/business/proClub/proClub.css';
import { Head86, Section86 } from './about/lower86Bits';

export function proRowSub(pro: Pick<ClubProRow, 'job_title' | 'pro_kind' | 'pro_tour'>): string {
  const title = pro.job_title?.trim() ?? '';
  const tour = pro.pro_kind === 'tour_pro' ? pro.pro_tour?.trim() : '';
  return [title, tour].filter(Boolean).join(' · ');
}

export function CourseProsSection({ courseId, courseName, hasClubPage }: { courseId: string; courseName: string; hasClubPage: boolean }) {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const query = useCourseClubPros(courseId, hasClubPage);
  if (!hasClubPage) return null;
  const short = shareCourseName(courseName).short;
  const title = `Pros at ${short}`;
  /* Brief 215c (mock 1f): nothing while the read is in flight. Most viewers end
     with no section, so the section appears once, in its final shape, or not at all. */
  if (query.isPending) return null;
  const data = query.isError ? null : query.data;
  const business = data?.business;
  if (!data || !business) return null;
  const pros = data.pros;
  const card = clubProCardKind(data.viewer);
  if (!pros.length && !card) return null;
  const viewerCard = card ? <ClubProViewerCard viewer={data.viewer} businessId={business.id} businessName={business.name} courseShort={short} place="course" solo={!pros.length} /> : null;
  return <Section86 testId="pros">
    <div data-course-pros={pros.length ? 'list' : 'card'}>
      <Head86 kicker="The pros" title={title} meta={pros.length ? pros.length : undefined} />
      {pros.length > 0 && <>
        <p className="pc215-lead" data-course-pros-lead>Listed by {business.name}. Coaches show their golfers' average handicap change since they named them.</p>
        <div className="biz110-card club115-team-card">
          {pros.map(pro => <TeamPersonRow key={pro.user_id} userId={pro.user_id} displayName={pro.display_name} username={pro.username} photoUrl={pro.profile_photo_url}
            sub={proRowSub(pro)} teaching={pro.pro_kind === 'teaching_pro'} tour={pro.pro_kind !== 'teaching_pro'} viewerId={user?.id} surface="course-pros" />)}
          <button type="button" className="pc215-foot" data-course-pros-club onClick={() => navigate(`/business/${business.slug || business.id}`)}>
            {business.logo_url ? <span className="pc215-foot-mini"><img src={business.logo_url} alt="" /></span> : <ClubLogoFallback className="pc215-foot-mini" businessId={business.id} name={business.name} />}
            <span className="pc215-foot-name">{business.name}</span>
            <span className="pc215-foot-end">Club page ›</span>
          </button>
        </div>
      </>}
      {viewerCard}
    </div>
  </Section86>;
}

export default CourseProsSection;
