/**
 * YOU_TAB_BOARD_LIST_1 AC4 — THE one board list for the You tab's states 1, 2
 * and 3. YOU_TAB_BOARD_LIST_2 AD1 — OPEN BOARDS ONLY: no held row, not even
 * the course record (the hero already carries it; held boards live behind
 * ALL BOARDS and on Champions). Every open all-time board in "Open" medal
 * gold. AD2 — callers take their count from openBoardCategories, so the
 * heading and the rows cannot drift. The open set is the SAME holder map, over the SAME
 * order, that useCourseRecordSummary.unclaimedCount counts, so the open rows
 * always equal the count (AC1). Do not fork this per branch.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import './you89.css';
import { MEDAL_GOLD } from '@/lib/tokens/medals';
import type { CourseLegendRow, LegendCategory } from '@/lib/gam/types';
import { CHAMPIONS_ORDER_ALL_TIME } from '@/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder';

/** Board names from the state-1 vocabulary (courseDetail.youTab.unclaimed.boards). */
export const BOARD_KEY: Record<string, string> = {
  lowest_gross_all_time: 'lowestGross',
  lowest_net_all_time: 'lowestNet',
  best_stableford_all_time: 'bestStableford',
  most_aces_all_time: 'mostAces',
  most_albatrosses_all_time: 'mostAlbatrosses',
  most_eagles_all_time: 'mostEagles',
  most_birdies_all_time: 'mostBirdies',
  most_rounds_all_time: 'mostRounds',
  best_score_diff_all_time: 'bestDifferential',
};

/** The open boards: identical predicate to unclaimedCount. */
export function openBoardCategories(holders: Map<LegendCategory, CourseLegendRow>): LegendCategory[] {
  return CHAMPIONS_ORDER_ALL_TIME.filter((c) => !holders.has(c));
}

interface Props {
  holders: Map<LegendCategory, CourseLegendRow>;
  marginTop?: number;
}

export const BoardList: React.FC<Props> = ({ holders, marginTop = 14 }) => {
  const { t } = useTranslation('courses');
  const rows: { key: string; label: string; held: boolean }[] = [];
  openBoardCategories(holders).forEach((c) =>
    rows.push({ key: c, label: t(`courseDetail.youTab.unclaimed.boards.${BOARD_KEY[c] ?? c}`), held: false }),
  );
  if (rows.length === 0) return null;
  return (
    <div className="yt89-boards" style={{ marginTop }}>
      {rows.map((r) => (
        <div key={r.key} className="yt89-board" data-board-row={r.held ? 'held' : 'open'}>
          <span>{r.label}</span>
          <em style={{ color: r.held ? 'var(--ov48-faint)' : MEDAL_GOLD }}>
            {r.held ? t('courseDetail.youTab.grabs.heldTag') : t('courseDetail.youTab.unclaimed.open')}
          </em>
        </div>
      ))}
    </div>
  );
};
