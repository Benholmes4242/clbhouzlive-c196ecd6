import { useTranslation } from 'react-i18next';
import { useCourseStatsDetail } from '@/hooks/feed/useCourseStatsDetail';
import { formatNumber } from '@/i18n/format';
import { ordinal } from '@/lib/text/numbers';
import { courseStatsVisible, type WelcomeCourse } from './welcomeRules';
/** Brief 167 §11 (frames 32, 33). A course linked to a club shows its figures
 * and names the club it sets as the home club; a course with no club shows
 * neither, and says it cannot be a home club. The caller supplies the club
 * name (read from golf_clubs); the course name is the fallback. */
export function WelcomeCourseCard({ course, clubName }: { course: WelcomeCourse; clubName?: string | null }) {
  const { t } = useTranslation('auth'); const linked = !!course.club_id; const stats = useCourseStatsDetail(course.id, linked);
  return <div className="welcome-course-card" data-no-club={!linked}>
    <div className="welcome-course-image" data-empty={!course.thumbnail_image}>{course.thumbnail_image && <img src={course.thumbnail_image} alt="" />}<b>{course.name}</b></div>
    {linked ? <>
      {stats.isPending ? <p role="status" className="welcome-course-note">{t('welcome.loading', { defaultValue: 'Loading…' })}</p> : stats.isError ? <p className="welcome-course-note">{t('welcome.statsUnavailable', { defaultValue: 'Course figures are unavailable right now.' })}</p> : courseStatsVisible(stats.data) ? <div className="welcome-stats"><div><b>{stats.data?.avg_over_par != null ? `${stats.data.avg_over_par >= 0 ? '+' : ''}${stats.data.avg_over_par.toFixed(1)}` : '—'}</b><span>{t('welcome.howPlays', { defaultValue: 'How it plays' })}</span></div><div><b>{stats.data?.hardest_hole_no != null ? ordinal(stats.data.hardest_hole_no) : '—'}</b><span>{t('welcome.hardest', { defaultValue: 'Hardest hole' })}</span></div><div><b>{formatNumber(stats.data?.rounds_tracked ?? 0)}</b><span>{t('welcome.rounds', { defaultValue: 'Rounds' })}</span></div></div> : <p className="welcome-course-note welcome-course-empty">{t('welcome.noRounds', { defaultValue: 'No rounds tracked here yet.' })}</p>}
      <p className="welcome-course-line" data-welcome-home-club>Your home club: <b>{clubName?.trim() || course.name}</b>. It shows on your profile.</p>
    </> : <p className="welcome-course-line" data-welcome-no-club>This course isn't linked to a club yet, so it can't be your home club. You can set your home club from Edit profile any time.</p>}
  </div>;
}
