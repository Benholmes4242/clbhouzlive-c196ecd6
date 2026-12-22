/** Brief 247 §5 — Rating status, at the top of a club's Insights, for its team
 *  only. One card per claimed course in the server's order, on the
 *  YourNextLine card's build, with every figure in white. A refused or failed
 *  read, or no courses, draws no section and moves nothing else on the page. */
import React from 'react';
import Pressable from '@/components/ui/Pressable';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { StatusPlate } from '@/features/honours/StatusPlate';
import type { StatusTier } from '@/features/honours/statusTypes';
import { SCALE_LEFT, SCALE_RIGHT, statusEdge, statusPct } from '@/features/status/statusRules';
import { useCourseStatusTeam } from './useCourseStatus';
import {
  LINES_MOVE, RISK_BODY, TEAM_EYEBROW, TOP_BODY, neededText, nextPctOf, rateCourseLink, scoreScalePosition, shortName, teamCopy, teamState, two, unratedBody,
  type TeamState,
} from './courseStatusRules';
import type { TeamCourseStatus } from './courseStatusTypes';
import '@/features/honours/honours.css';
import '@/features/status/status.css';
import './courseStatus.css';

const Label: React.FC<{ at: number; text: string; under: string; you?: boolean; end?: 'right' }> = ({ at, text, under, you, end }) => (
  <span className="st-sl" data-course-team-scale-label={you ? 'you' : under} data-you={you ? 'true' : undefined} data-end={end} style={{ left: `${at}%` }}>{text}<em>{under}</em></span>
);

async function shareRatingLink(course: TeamCourseStatus) {
  void analyticsEvents.track('course_status_share_rating_link', { course_id: course.course_id });
  const url = `${window.location.origin}${rateCourseLink(course.course_id)}`;
  const title = `Rate ${shortName(course.course_name)} on clbhouz`;
  if (navigator.share) {
    try { await navigator.share({ title, text: title, url }); } catch { /* cancelled */ }
  } else {
    try { await navigator.clipboard.writeText(url); toast.success('Copied to clipboard'); } catch { /* nothing to copy to */ }
  }
}

function plateFor(course: TeamCourseStatus, state: TeamState): React.ReactNode {
  if (state === 'unrated') return <StatusPlate tier="top10" size="large" dim />;
  if (state === 'not_in') return <StatusPlate tier={course.next_tier ?? 'top10'} pct={course.next_pct} size="large" />;
  return <StatusPlate tier={course.tier as StatusTier} pct={course.pct} size="large" />;
}

export const CourseStatusTeamCard: React.FC<{ course: TeamCourseStatus; named: boolean }> = ({ course, named }) => {
  const state = teamState(course);
  const copy = teamCopy(course, state, named ? `${shortName(course.course_name)} · ` : '');
  const needed = neededText(course);
  const you = scoreScalePosition(course);
  return (
    <div className="st-next" data-course-team-card={state} data-course-id={course.course_id} data-risk={state === 'risk' ? 'true' : undefined}
      style={state === 'risk' ? { ['--st-edge' as string]: statusEdge(course.tier as StatusTier) } : undefined}>
      <div className="st-nl-top">
        {plateFor(course, state)}
        <div className="st-nl-mid"><b data-course-team-title>{copy.title}</b><span data-course-team-sub>{copy.sub}</span></div>
        {copy.figure != null && <div className="st-nl-fig"><b data-course-team-figure>{copy.figure}</b><span data-course-team-unit>{copy.unit}</span></div>}
      </div>
      {state === 'chasing' && (
        <div className="st-scale" data-course-team-scale>
          <span className="st-track" />
          <span className="st-tick" style={{ left: `${SCALE_LEFT}%` }} />
          <span className="st-tick" style={{ left: `${SCALE_RIGHT}%` }} />
          <span className="st-you" data-course-team-you style={{ left: `${you}%` }} />
          <Label at={SCALE_LEFT} text={two(course.scale_low)} under={`Top ${statusPct(course.tier as StatusTier, course.pct)}`} />
          <Label at={you} text={two(course.score)} under="you" you />
          <Label at={SCALE_RIGHT} text={two(course.next_line)} under={`Top ${nextPctOf(course)}`} end="right" />
        </div>
      )}
      {state === 'risk' && <p className="st-body sm" data-course-team-body>{RISK_BODY}</p>}
      {state === 'top1' && <p className="st-body sm" data-course-team-body>{TOP_BODY}</p>}
      {(state === 'chasing' || state === 'not_in') && (
        <p className="st-body sm" data-course-team-body>
          {needed ? <>On today's lines, <b>{needed}</b> takes you into Top {nextPctOf(course)}. </> : null}{LINES_MOVE}
        </p>
      )}
      {state === 'unrated' && <>
        <p className="st-body sm" data-course-team-body>{unratedBody(course.course_name)}</p>
        <div className="hon-btns">
          <Pressable as="button" className="hon-btn ghost wide" innerClassName="hon-btn-in" data-course-team-share onPress={() => void shareRatingLink(course)}>Share your rating link</Pressable>
        </div>
      </>}
    </div>
  );
};

export const CourseStatusTeam: React.FC<{ businessId: string }> = ({ businessId }) => {
  const query = useCourseStatusTeam(businessId);
  const courses = query.data?.visible === true && Array.isArray(query.data.courses) ? query.data.courses.filter((c) => !!c && typeof c.course_id === 'string') : [];
  if (!query.isPending && courses.length === 0) return null;
  return (
    <section className="cs-team" data-course-status-team={query.isPending ? 'loading' : 'ready'} aria-hidden={query.isPending ? 'true' : undefined}>
      <span className="cs-team-eyebrow">{TEAM_EYEBROW}</span>
      <div className="st-sec">
        {query.isPending ? (
          <div className="st-next" data-course-team-card="loading">
            <div className="st-nl-top"><span className="st-sk pl" /><div className="st-nl-mid"><span className="st-sk ln3" /><span className="st-sk ln4" /></div><div className="st-nl-fig"><span className="st-sk fig" /></div></div>
            <span className="st-sk bar" />
          </div>
        ) : courses.map((course) => <CourseStatusTeamCard key={course.course_id} course={course} named={courses.length > 1} />)}
      </div>
    </section>
  );
};

export default CourseStatusTeam;
