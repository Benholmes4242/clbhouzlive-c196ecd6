/** Brief 247 §6 — the moment a club's course earns or moves up a status.
 *  HonourEarnedGate decides when it shows and marks it seen; this is the
 *  sheet alone, on the earned-status sheet's build. */
import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import Pressable from '@/components/ui/Pressable';
import { toast } from '@/lib/toast';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { momentClaimed, momentCourse, momentPlace, momentTitle } from './courseStatusRules';
import type { UnseenCourseStatus } from './courseStatusTypes';
import '@/features/honours/honours.css';
import '@/features/status/status.css';
import './courseStatus.css';

export const CourseStatusMoment: React.FC<{ event: UnseenCourseStatus; onClose: () => void; onSee: () => void }> = ({ event, onClose, onSee }) => {
  const titleId = React.useId();
  const meta = { tier: event.tier, course_id: event.course_id ?? null };
  const title = momentTitle(event);
  const share = async () => {
    void analyticsEvents.track('course_status_moment_share', meta);
    const url = `${window.location.origin}/courses/${event.course_id ?? ''}`;
    if (navigator.share) {
      try { await navigator.share({ title, text: title, url }); } catch { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(url); toast.success('Copied to clipboard'); } catch { /* nothing to copy to */ }
    }
  };
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="st-sheet" data-course-status-moment={event.event_id}>
        <div className="st-top cs-moment-top"><StatusPlate tier={event.tier} pct={event.pct} size="large" /></div>
        <h3 className="st-tt" id={titleId}>{title}</h3>
        {momentClaimed(event)
          ? <p className="st-body" data-course-status-body data-reason="claimed">{momentCourse(event)} is <b>{momentPlace(event)}</b> golfers rated on clbhouz in the last 12 months.</p>
          : <p className="st-body" data-course-status-body>A new rating moved your course to <b>{momentPlace(event)}</b> rated on clbhouz in the last 12 months.</p>}
        <div className="hon-btns">
          {event.course_id ? <Pressable as="button" className="hon-btn ghost" innerClassName="hon-btn-in" data-course-status-moment-share onPress={() => void share()}>Share</Pressable> : null}
          <Pressable as="button" className="hon-btn solid" innerClassName="hon-btn-in" data-course-status-moment-see
            onPress={() => { void analyticsEvents.track('course_status_moment_see', meta); onSee(); }}>See Insights</Pressable>
        </div>
      </div>
    </BottomSheet>
  );
};

export default CourseStatusMoment;
