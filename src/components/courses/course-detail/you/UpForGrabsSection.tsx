/**
 * BRIEF_YOU_TAB_REBUILD §3.8 — UP FOR GRABS.
 *
 * The one section that renders in EVERY state, including no handicap: an
 * unclaimed record is worth seeing whether or not the member has a round here.
 * Same read as before — useCourseRecordSummary over the existing
 * get_course_legends RPC. No new query.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { formatLegendValueCompact } from '@/lib/gam/visuals';
import type { CourseLegendRow, LegendCategory } from '@/lib/gam/types';
import { CHAMPIONS_ORDER_ALL_TIME } from '@/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder';
import { Link89, Said89, Sec89 } from './you89Bits';
import { BoardList, openBoardCategories } from './BoardList';

interface Props {
  /** The course record gross, when someone holds it. */
  recordValue: number | null;
  /** Every holder of the record, viewer first then earliest attained. */
  holders: CourseLegendRow[];
  unclaimedCount: number;
  /** The member's own best gross here, when they have played. */
  yourBest: number | null;
  /**
   * YOU_TAB_THIN_COURSE_1 P1 — true below COURSE_FIELD_MIN_ROUNDS tracked
   * rounds: the record still renders but is labelled the best card logged
   * here, never "the course record".
   */
  thinField?: boolean;
  onAllBoards: () => void;
  /**
   * YOU_TAB_STATE_3 AB3 — branch C with tracked rounds only: name what is
   * open. The held course record row, then every open all-time board. The
   * set is the holder map useCourseRecordSummary already builds; the count
   * is the length of that same open list (YOU_TAB_BOARD_LIST_2 AD2).
   */
  boardHolders?: Map<LegendCategory, CourseLegendRow>;
}

const UpForGrabsSection: React.FC<Props> = ({
  recordValue,
  holders,
  unclaimedCount,
  yourBest,
  thinField = false,
  onAllBoards,
  boardHolders,
}) => {
  const { t } = useTranslation('courses');

  const allBoards = t('courseDetail.youTab.unclaimed.allBoards', { count: CHAMPIONS_ORDER_ALL_TIME.length }).replace(/\s*\u203a$/, '');
  const holderIsYou = holders.some((h) => h.is_self);
  const fallbackName = t('courseDetail.records.holder', { defaultValue: 'A member' });
  const nm = (h: CourseLegendRow | undefined) => h?.user_display_name ?? fallbackName;
  const others = holders.filter((h) => !h.is_self);
  const value = recordValue != null ? formatLegendValueCompact('lowest_gross_all_time', recordValue) : '';
  /* P1 — on a thin field the same figures are labelled the best card logged
     here; the "course record" noun is reserved for a field that clears the
     minimum. */
  const k = (key: string) => `courseDetail.youTab.grabs.${thinField ? `${key}Thin` : key}`;
  const joint = holders.length >= 2
    ? holderIsYou
      ? holders.length === 2
        ? t(k('yoursJointTwo'), { other: nm(others[0]), value })
        : t(k('yoursJointMany'), { count: holders.length - 1, value })
      : holders.length === 2
        ? t(k('heldJointTwo'), { first: nm(holders[0]), second: nm(holders[1]), value })
        : t(k('heldJointMany'), { first: nm(holders[0]), count: holders.length - 1, value })
    : null;

  const body = recordValue != null && joint
    ? joint
    : recordValue != null
    ? holderIsYou
      ? t(k('yours'), { value })
      : t(k('held'), { name: nm(holders[0]), value })
    : yourBest != null
      ? t('courseDetail.youTab.grabs.played', { score: yourBest })
      : t('courseDetail.youTab.grabs.notPlayed');

  /* YOU_TAB_STATE_3 AB3 / Brief 89 §3.4 — name what is open; with nothing
     open, the held line stands in the list's place. AD2 — the heading counts
     the very rows drawn below it. */
  const openCount = boardHolders ? openBoardCategories(boardHolders).length : unclaimedCount;
  return (
    <Sec89
      kicker={t('courseDetail.youTab.sections.upForGrabs')}
      title={openCount > 0
        ? t('courseDetail.youTab.grabs.boardsTitle', { count: openCount, unclaimed: formatNumber(openCount) })
        : t('courseDetail.youTab.grabs.allHeldTitle')}
      testId="you-grabs"
    >
      {boardHolders && openCount > 0 ? <BoardList holders={boardHolders} /> : <Said89>{body}</Said89>}
      <Link89 label={allBoards} onPress={onAllBoards} />
    </Sec89>
  );
};

export default UpForGrabsSection;
