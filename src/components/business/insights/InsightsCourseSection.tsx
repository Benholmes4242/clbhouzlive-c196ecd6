/** CB99 / Brief 194 §7: server-authoritative course pulse; availability and
 * regional privacy are never inferred here. Shared change/name/date helpers
 * preserve existing Insights conventions. One split bar says who played;
 * courses and visitor regions are bar rows. */
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { titleCountWords } from '@/features/tourhub/components/overview-v3/overviewTokens';
import { courseNameWithinClub, courseActivityClubName } from '@/features/courses/_shared/courseLabel';
import { useBusinessCourseActivity } from '@/hooks/useBusinessCourseActivity';
import { postDate } from './InsightsPostsSection';
import { BarRow, ChangeMark, Kicker, SplitBar, SubHead, bolded } from './insightsUi';

export { courseActivityClubName } from '@/features/courses/_shared/courseLabel';

export function InsightsCourseSection({ businessId, businessName, days, onNavigate }: {
  businessId: string; businessName: string; days: number; onNavigate: (path: string) => void;
}) {
  const { t } = useTranslation('common');
  const q = useBusinessCourseActivity(businessId, days);
  if (q.isError || !q.data || !q.data.available) return null;
  const d = q.data;
  const k = (key: string, options: Record<string, unknown> = {}) => t(`business.insights.courseCard.${key}`, { ...options, defaultValue: '' });
  const club = courseActivityClubName(businessName);
  const period = d.period_days;
  // Members and visitors always have a row; no-home-club only above 0. Tone is
  // by position, so a row keeps its colour whichever segments are drawn.
  const splits = [
    { id: 'member', label: k('members'), count: d.member_rounds },
    { id: 'visitor', label: k('visitors'), count: d.visitor_rounds },
    ...(d.unknown_rounds > 0 ? [{ id: 'unknown', label: k('unknown'), count: d.unknown_rounds }] : []),
  ];
  const regions = d.regions === null ? null : [
    ...d.regions.map(r => ({ ...r, elsewhere: false })),
    ...(d.elsewhere != null && d.elsewhere > 0 ? [{ region: k('elsewhere'), count: d.elsewhere, elsewhere: true }] : []),
  ];
  const maxRegion = Math.max(0, ...(regions ?? []).map(r => r.count));
  const maxCourse = Math.max(0, ...d.courses.map(c => c.rounds));
  const link = (
    <button type="button" className="ins-linkr" data-course-link onClick={() => onNavigate(`/business/${businessId}/course`)}>
      <span>{k('link')}</span><span aria-hidden="true">›</span>
    </button>
  );
  return (
    <section className="ins-card" data-card="course" data-state={d.rounds > 0 ? 'ready' : 'empty'}>
      <Kicker left={k('kicker')} />
      <h3 className="ins-title" data-title={d.rounds > 0 ? 'rounds' : 'empty'}>
        {d.rounds > 0
          ? k('title', { count: d.rounds, n: formatNumber(d.rounds), words: titleCountWords(d.rounds, (key, o) => t(key, { ...o, ns: 'tourhub' }), formatNumber(d.rounds)), days: period })
          : k('emptyTitle', { count: d.rounds, n: formatNumber(d.rounds), club, days: period })}
        {d.rounds > 0 && <ChangeMark value={d.rounds} prev={d.prev_rounds} />}
      </h3>
      {d.rounds > 0 ? <>
        <p className="ins-line2" data-golfers={d.golfers}>{bolded(k('golfers', { count: d.golfers, n: formatNumber(d.golfers) }))}</p>
        <SplitBar attr="data-legend" valueAttr="data-rounds" items={splits} />
        {d.courses.length >= 2 && <>
          <SubHead>{k('coursesKicker')}</SubHead>
          <div data-courses>{d.courses.map(c => <BarRow key={c.course_id} label={courseNameWithinClub(c.name)} count={c.rounds} max={maxCourse} attrs={{ 'data-course': c.course_id }} />)}</div>
        </>}
        {regions !== null && <div data-regions>
          <SubHead>{k('regionsKicker')}</SubHead>
          {regions.map(r => <BarRow key={r.region} label={r.region} count={r.count} max={maxRegion} elsewhere={r.elsewhere} attrs={{ 'data-region': r.region }} />)}
        </div>}
        {d.visitors > 0 && !(d.visitors === d.visitor_rounds && d.repeat_visitors === 0) && <p className="ins-line" data-visitors={d.visitors}>{bolded(k('visitorNote', { count: d.visitors, n: formatNumber(d.visitors) }))}{d.repeat_visitors > 0 && <span data-repeat={d.repeat_visitors}>{k('repeat', { n: formatNumber(d.repeat_visitors) })}</span>}</p>}
      </> : d.last_round && <p className="ins-line2" data-last-round={d.last_round}>{bolded(k('lastRound', { date: postDate(d.last_round) }))}</p>}
      {link}
      <p className="ins-fine" data-fine={d.rounds > 0 ? 'ready' : 'empty'}>{k(d.rounds > 0 ? 'fine' : 'emptyFine')}</p>
    </section>
  );
}
