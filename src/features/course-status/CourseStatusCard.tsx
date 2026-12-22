/** Brief 247 §3 — the course card, the same build as StatusSheet: what the
 *  plate means and where the course sits, for anyone, signed in or not. It
 *  never shows a ranking score. Reads get_course_status itself, so the line
 *  and the plate open the same card. Nothing is drawn until a tier is held. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import Pressable from '@/components/ui/Pressable';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { statusPct } from '@/features/status/statusRules';
import { useCourseStatus } from './useCourseStatus';
import {
  CARD_SOURCE_LINE, COURSE_STATUS_TIERS, cardGolfers, cardPlace, cardRating, cardTitle, holdsCourseTier, rateCourseLink, rungRight, shortName,
} from './courseStatusRules';
import '@/features/honours/honours.css';
import '@/features/status/status.css';
import './courseStatus.css';

export const CourseStatusCard: React.FC<{ courseId: string; name: string; onClose: () => void }> = ({ courseId, name, onClose }) => {
  const titleId = React.useId();
  const navigate = useNavigate();
  const query = useCourseStatus(courseId);
  const status = query.data;
  const held = holdsCourseTier(status);
  /* The course dropped out, or the read failed: there is no card to show. */
  React.useEffect(() => { if (!query.isPending && !held) onClose(); }, [query.isPending, held, onClose]);
  if (!held) return null;
  const rate = () => {
    void analyticsEvents.track('course_status_rate', { course_id: courseId, tier: status.tier });
    onClose();
    afterSheetHistorySettled(() => navigate(rateCourseLink(courseId)));
  };
  return (
    <BottomSheet open onClose={onClose} ariaLabelledBy={titleId}>
      <div className="st-sheet" data-course-status-card={status.tier}>
        <div className="st-top"><StatusPlate tier={status.tier} pct={status.pct} size="large" /></div>
        <h3 className="st-tt" id={titleId}>{cardTitle(status)}</h3>
        <p className="st-body" data-course-status-body>{shortName(name)} is <b>{cardPlace(status)}</b> golfers rated on clbhouz in the last 12 months.</p>
        <div className="cs-dlist" data-course-status-rows>
          <div><span>Average rating</span><b data-course-status-avg>{cardRating(status)}</b></div>
          <div><span>Golfers who rated it</span><b data-course-status-golfers>{cardGolfers(status)}</b></div>
        </div>
        <div className="st-ladder" data-course-status-ladder>
          {COURSE_STATUS_TIERS.map((tier) => (
            <div key={tier} data-course-status-rung={tier} data-on={tier === status.tier ? 'true' : 'false'}>
              <span className="st-pw"><StatusPlate tier={tier} size="small" /></span>
              <span>Top {statusPct(tier)}</span>
              <em>{rungRight(status, tier)}</em>
            </div>
          ))}
        </div>
        <p className="st-src">{CARD_SOURCE_LINE}</p>
        <div className="hon-btns">
          <Pressable as="button" className="hon-btn ghost wide" innerClassName="hon-btn-in" data-course-status-rate onPress={rate}>Rate this course</Pressable>
        </div>
      </div>
    </BottomSheet>
  );
};

export default CourseStatusCard;
