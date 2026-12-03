/**
 * YOU_TAB_STATE_AUDIT_1 W3, restyled by Brief 89 §4.6 — ZERO TRACKED ROUNDS,
 * one framing for both branches: kicker, title, lede, then every open board
 * from the shared BoardList as OPEN rows, then the All boards link. On this
 * state it ABSORBS Up for grabs (YOU_TAB_STATE_1 X1). Brief 89 removes the
 * open-boards count tile: the list is the count.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { CHAMPIONS_ORDER_ALL_TIME } from '@/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder';
import { BoardList } from './BoardList';
import { Lede89, Link89, Sec89 } from './you89Bits';
import type { CourseLegendRow, LegendCategory } from '@/lib/gam/types';

interface Props {
  /** Kept for callers; the list itself is the count. */
  openBoards: number | null;
  onAllBoards: () => void;
  /** The same holder map the open count is taken from. */
  holders: Map<LegendCategory, CourseLegendRow>;
}

export const UnclaimedCourseSection: React.FC<Props> = ({ onAllBoards, holders }) => {
  const { t } = useTranslation('courses');
  const boardTotal = CHAMPIONS_ORDER_ALL_TIME.length;
  return (
    <Sec89 kicker={t('courseDetail.youTab.unclaimed.kicker')} title={t('courseDetail.youTab.unclaimed.title')} testId="you-unclaimed">
      <Lede89>{t('courseDetail.youTab.unclaimed.lede')}</Lede89>
      <BoardList holders={holders} />
      <Link89 label={t('courseDetail.youTab.unclaimed.allBoards', { count: boardTotal }).replace(/\s*\u203a$/, '')} onPress={onAllBoards} />
    </Sec89>
  );
};

export default UnclaimedCourseSection;
