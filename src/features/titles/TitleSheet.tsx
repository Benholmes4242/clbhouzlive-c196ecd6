/** Brief 235 §2 — one yearly title: a live race or a title held. Opened from
 *  its row in Honours, an Activity row or the `?title=` link, on the honour
 *  sheet's look. Your own figure in the standings is the sheet's only orange. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import Pressable from '@/components/ui/Pressable';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from '@/features/honours/HonourMedal';
import { barWidth } from '@/features/honours/honourRules';
import { useTitleCoursesToReview, useTitleDetail } from '@/features/honours/useTitles';
import type { TitleStanding } from '@/features/honours/titleTypes';
import {
  courseSub, heldSentence, liveSentence, noCoursesLeft, plainCourses, ruleHead, ruleText, sheetMedal, sheetSub,
  standingInitial, standingName, standingsEyebrow, titleName,
} from './titleRules';
import '@/features/honours/honours.css';
import './titles.css';

interface Props { kind: string; scope: string; year: number; onClose: () => void }

const CoursesToReview: React.FC<{ kind: string; scope: string; label: string; onClose: () => void; onPick: (courseId: string) => void }> = ({ kind, scope, label, onClose, onPick }) => {
  const query = useTitleCoursesToReview(kind, scope, true);
  const titleId = React.useId();
  const rows = query.data ?? [];
  return (
    <BottomSheet open onClose={onClose} scrollBody ariaLabelledBy={titleId}>
      <div className="hon-sheet tt-sheet" data-title-courses={`${kind}:${scope}`}>
        <div className="hon-dhead"><div><h3 id={titleId}>Courses to review</h3><p>{titleName(label)}</p></div></div>
        {query.isPending && <div aria-hidden="true" data-title-courses-loading>
          {[0, 1, 2].map((i) => <span key={i} className="hon-sheet-sk" style={{ height: 40, marginTop: 12 }} />)}
        </div>}
        {query.isFetched && rows.length === 0 && <p className="tt-empty" data-title-courses-empty>{noCoursesLeft(label)}</p>}
        {rows.length > 0 && <div className="hon-ilist" style={{ marginTop: 16 }} data-title-courses-list>
          {rows.map((course) => (
            <Pressable as="button" key={course.course_id} className="tt-course" innerClassName="hon-irow" innerStyle={{ display: 'flex' }}
              data-title-course={course.course_id} onPress={() => onPick(course.course_id)}>
              <CourseImageFallback courseId={course.course_id} courseName={course.name} imageUrl={course.thumbnail} cssWidth={40} initialsSize={13}
                style={{ width: 40, height: 40, borderRadius: 10, flex: 'none' }} />
              <span className="hon-grow"><b>{course.name}</b><span>{courseSub(course)}</span></span>
            </Pressable>
          ))}
        </div>}
      </div>
    </BottomSheet>
  );
};

const Standing: React.FC<{ row: TitleStanding; onProfile: (userId: string) => void }> = ({ row, onProfile }) => {
  const inner = <>
    <span className="tt-spos">{row.position}</span>
    <span className="tt-av" aria-hidden="true">{standingInitial(row)}</span>
    <span className="tt-grow">
      <b>{standingName(row)}</b>
      {row.level_above && <span className="tt-tie">Level · fewer helpful votes</span>}
    </span>
    <span className={`tt-fig${row.is_you ? ' tt-own' : ''}`} {...(row.is_you ? { 'data-title-own-figure': true } : {})}>{row.courses}</span>
  </>;
  const attrs = { 'data-title-standing': row.position, 'data-you': row.is_you ? 'true' : undefined, 'data-hidden': !row.is_you && !row.user_id ? 'true' : undefined };
  if (row.is_you || !row.user_id) return <div className={`tt-srow${row.is_you ? ' me' : ''}`} {...attrs}>{inner}</div>;
  const userId = row.user_id;
  return <Pressable as="button" className="tt-srow-btn" innerClassName="tt-srow" innerStyle={{ display: 'flex' }} {...attrs} onPress={() => onProfile(userId)}>{inner}</Pressable>;
};

export const TitleSheet: React.FC<Props> = ({ kind, scope, year, onClose }) => {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const query = useTitleDetail(kind, scope, year);
  const [courses, setCourses] = React.useState(false);
  const titleId = React.useId();
  const d = query.data ?? null;

  /* A refused or failed read closes the sheet; it never shows a fault. */
  const refused = query.isFetched && (!d || d.found === false);
  React.useEffect(() => { if (refused) onClose(); }, [refused, onClose]);
  if (refused) return null;

  const go = (path: string) => { onClose(); afterSheetHistorySettled(() => navigate(path)); };
  const live = !!d && !d.awarded;
  const you = live ? d.you : null;
  const medal = d ? sheetMedal(d) : { locked: false };
  const sentence = d ? (d.awarded ? heldSentence(d) : liveSentence(d)) : null;
  const of = you ? (you.qualified ? Number(d!.leader_courses) || 0 : Number(d!.minimum) || 0) : 0;

  return (<>
    <BottomSheet open onClose={onClose} scrollBody ariaLabelledBy={titleId}>
      <div className="hon-sheet tt-sheet" data-title-sheet={`${kind}:${scope}:${year}`} data-title-live={d ? (live ? 'true' : 'false') : undefined}>
        <div className="hon-dhead">
          <HonourMedal kind="title" tier="gold" size={64} locked={medal.locked} text={medal.text} />
          <div>
            {d ? <><h3 id={titleId}>{titleName(d.label)}</h3><p data-title-sub>{sheetSub(d)}</p></>
              : <><h3 id={titleId} className="sr-only">Top reviewer</h3><span className="hon-sheet-sk" style={{ width: 160, height: 20 }} aria-hidden="true" /><span className="hon-sheet-sk" style={{ width: 120, height: 14, marginTop: 6 }} aria-hidden="true" /></>}
          </div>
        </div>

        {!d && <div aria-hidden="true" data-title-sheet-loading>
          {[0, 1, 2].map((i) => <span key={i} className="hon-sheet-sk" style={{ height: 40, marginTop: 12 }} />)}
        </div>}

        {d && you && (
          <div className="hon-dprog" data-title-progress>
            <div className="hon-dl">
              <span>You · <b>{plainCourses(Number(you.courses) || 0)}</b></span>
              <span>{you.qualified ? `Leader · ${d.leader_courses ?? ''}` : `${d.minimum} to qualify`}</span>
            </div>
            <span className="hon-bar big" aria-hidden="true"><i style={{ width: barWidth(Number(you.courses) || 0, of) }} /></span>
          </div>
        )}
        {sentence && <p className={`tt-body${d?.awarded ? ' held' : ''}`} data-title-sentence>{sentence}</p>}

        {d && d.standings.length > 0 && <>
          <div className="ov48-kicker hon-top">{standingsEyebrow(d.awarded)}</div>
          <div className="tt-slist" data-title-standings>
            {d.standings.map((row) => <Standing key={`${row.position}:${row.user_id ?? row.name}:${row.is_you}`} row={row} onProfile={(id) => go(`/profile/${id}`)} />)}
          </div>
        </>}

        {d && <div className="tt-rule" data-title-rule><b>{ruleHead(d.awarded)}</b><span>{ruleText(d)}</span></div>}

        {live && !!user && (
          <div className="hon-btns">
            <Pressable as="button" className="hon-btn solid wide" innerClassName="hon-btn-in" data-title-courses-button
              onPress={() => { void analyticsEvents.track('title_courses_to_review_tap', { kind, scope, year }); setCourses(true); }}>Courses to review</Pressable>
          </div>
        )}
      </div>
    </BottomSheet>
    {courses && d && <CoursesToReview kind={kind} scope={scope} label={d.label} onClose={() => setCourses(false)}
      onPick={(courseId) => { setCourses(false); go(`/courses/${courseId}`); }} />}
  </>);
};

export default TitleSheet;
