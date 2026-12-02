/**
 * BRIEF_COURSE_TAB_REBUILD §3.5 — THE RECORD BOOK, flat.
 *
 * The bordered CourseRecordBook Panel becomes a flat section. Nothing is
 * deleted: CourseRecordBook.tsx is untouched (AchievementsPanel, which referred to
 * it) and the data is the SAME read — useCourseRecordSummary over the existing
 * get_course_legends RPC. No new query, no RPC change.
 *
 * TWO STATES BUILT TOGETHER:
 *
 *   FULL — several holders. One row per board: avatar, board name, holder,
 *   figure with its unit. The viewer's own standing rides on the row as before.
 *
 *   ONE NAME, FIVE TIMES — when a single member holds every board shown, five
 *   identical avatars and five identical names is a rendering bug wearing a
 *   list. So the person is stated ONCE at the top ("Sam Rae holds all five
 *   boards"), and the boards below become bare board/figure rows. Same figures,
 *   same order, same drill-down; the repetition is what goes.
 *
 * COLOUR: amber means the viewing member and nothing else. The crown still
 * marks the course record (lowest gross, all time).
 *
 * BRIEF 86 (Part C): the full state is one ov48 card without the gross record
 * (the hero shows it), wrapping names, and a viewer line per board from
 * recordViewerLine (isLowerBetterCategory + formatGapFromChampion).
 *
 * NAVIGATION: one row, "All boards ›" — a right chevron, because it navigates
 * (to the Champions tab). It keeps the existing course_record_book_opened event.
 */
import React from 'react';
import { Crown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/i18n/format';
import { legendCategoryLabel, formatLegendValueCompact } from '@/lib/gam/visuals';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { getInitialsFromName } from '@/lib/avatarFallback';
import { analyticsEvents } from '@/utils/analyticsEvents';
import type { CourseLegendRow, LegendCategory } from '@/lib/gam/types';
import { A, FIGS, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { useCourseRecordSummary } from '../useCourseRecordSummary';
import { RECORD_BOOK_ORDER } from '../recordBookOrder';
import './states87.css';
import { CHAMPIONS_BOARD_DATA, CHAMPIONS_ORDER_ALL_TIME } from '@/components/profile/handicap/whs/sections/course-legends/_shared/championsOrder';
import AboutSection, { ABOUT_KICKER, aboutFig } from './AboutSection';
import { Head86, Section86, Shell87 } from './lower86Bits';

/** Brief 87 S17 — one record row (64px) is the smallest settled card. */
export const RECORD_SHELL_CARD = 56;
import { recordViewerLine } from './lower86Rules';

/** The unit under each figure, so a bare number never has to explain itself. */
const UNIT_KEY: Record<string, string> = {
  lowest_gross_all_time: 'gross',
  most_rounds_all_time: 'rounds',
  best_stableford_all_time: 'points',
  most_birdies_all_time: 'birdies',
  best_score_diff_all_time: 'diff',
};

const BoardLabel: React.FC<{ category: LegendCategory; tone?: string }> = ({ category, tone }) => (
  <div data-eyebrow="record-book-1" style={{ ...ABOUT_KICKER, display: 'flex', alignItems: 'center', gap: 4, color: tone ?? A.INK }}>
    {category === 'lowest_gross_all_time' ? <Crown size={10} color={A.AMBER} strokeWidth={2.6} /> : null}
    {legendCategoryLabel[category]}
  </div>
);

const BoardFigure: React.FC<{ category: LegendCategory; value: number; tone: string }> = ({
  category,
  value,
  tone,
}) => {
  const { t } = useTranslation('courses');
  return (
    <div style={{ textAlign: 'right' }}>
      <div style={{ ...aboutFig(16, tone), lineHeight: 1 }}>{formatLegendValueCompact(category, value)}</div>
      {UNIT_KEY[category] ? (
        <div style={{ ...ABOUT_KICKER, marginTop: 3 }}>{t(`courseDetail.records.units.${UNIT_KEY[category]}`)}</div>
      ) : null}
    </div>
  );
};

interface RecordBookProps {
  courseId: string;
  courseName: string;
  /** Opens the Champions tab — the same handler the Panel version used. */
  onSeeAll?: () => void;
}

const RecordBook: React.FC<RecordBookProps> = ({ courseId, courseName, onSeeAll }) => {
  const { t } = useTranslation('courses');
  const { user } = useSupabaseSession();
  const { isLoading, holders, previewRows, unclaimedCount, hasAnyHolder, viewerByCategory } =
    useCourseRecordSummary(courseId, user?.id ?? null);

  const openBoards = React.useCallback(() => {
    analyticsEvents.track('course_record_book_opened', { course_id: courseId });
    onSeeAll?.();
  }, [courseId, onSeeAll]);

  const heading = t('courseDetail.sections.recordBook');
  const meta =
    unclaimedCount > 0
      ? t('courseDetail.records.unclaimedMeta', {
          count: unclaimedCount,
          unclaimed: formatNumber(unclaimedCount),
        })
      : null;

  /* Brief 86 C1/C2 — kicker and title; the gross record leaves this list
     because the hero's glass card shows it. Fixed order otherwise. */
  const kicker = t('courseDetail.records.kicker86', { defaultValue: 'The record book' });
  const title86 = t('courseDetail.records.title86', { defaultValue: 'Who holds what here' });
  const boards = previewRows.filter((r) => r.category !== 'lowest_gross_all_time');

  /* Brief 86 C5 — All boards as a tile row; same destination, no caption. */
  const tileRow = (
    <div className="cp86-tilerow">
      <button type="button" className="cp86-btn cp86-row" style={{ width: '100%' }} onClick={openBoards} data-record-all>
        <span>{t('courseDetail.records.allBoards')}</span>
        <span aria-hidden="true">›</span>
      </button>
    </div>
  );

  const drillDown = (
    <>
      <button
        type="button"
        onClick={openBoards}
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          background: 'transparent',
          border: 0,
          padding: '14px 0 0',
          cursor: 'pointer',
          fontFamily: SANS,
        }}
      >
        <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: A.INK }}>
          {t('courseDetail.records.allBoards')} ›
        </span>
        <span style={{ display: 'block', marginTop: 5, fontSize: 11, lineHeight: 1.5, color: A.DIM }}>
          {t('courseDetail.records.allBoardsSub')}
        </span>
      </button>
    </>
  );

  if (isLoading) return <Shell87 testId="record-book" card={RECORD_SHELL_CARD} />;

  // NOBODY ON ANY BOARD — a sentence, not a card, and the link stays because
  // the destination explains what the boards are.
  // Only the gross record is held: the hero shows it, so the book keeps its head and door.
  // Brief 86 ruling: other boards exist but are unclaimed -> unclaimed rows;
  // no other board at all -> no section (never a head and a door alone).
  if (hasAnyHolder && previewRows.length > 0 && boards.length === 0) {
    const open = CHAMPIONS_ORDER_ALL_TIME.filter((c) => c !== 'lowest_gross_all_time' && !holders.has(c));
    if (open.length === 0) return null;
    return (
      <Section86 testId="record-book">
        <Head86 kicker={kicker} title={title86} meta={meta} />
        <div className="cp86-rbk" data-record-book-card>
          {open.map((category) => <UnclaimedRow key={category} category={category} onOpen={openBoards} />)}
        </div>
        {tileRow}
      </Section86>
    );
  }

  if (!hasAnyHolder || previewRows.length === 0) {
    return (
      <AboutSection heading={heading}>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, fontWeight: 600, color: A.MUTE, fontFamily: SANS }}>
          {t('courseDetail.records.empty', { courseName })}
        </p>
        {drillDown}
      </AboutSection>
    );
  }

  // ONE NAME, EVERY BOARD.
  // Joint holders break a sweep: two members jointly holding every board must
  // not read as "X holds all five" — the full state says it board by board.
  const holderIds = new Set(boards.map((r) => r.row.user_id));
  const sweep = boards.every((r) => r.rows.length === 1) && holderIds.size === 1 && boards.length > 1 ? boards[0].row : null;

  if (sweep) {
    const isYou = !!user?.id && sweep.user_id === user.id;
    const tone = isYou ? A.AMBER_DEEP : A.INK;
    return (
      <AboutSection heading={heading} meta={meta}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SquircleAvatar
            src={sweep.user_photo_url}
            alt={sweep.user_display_name ?? 'Golfer'}
            userId={sweep.user_id}
            size={30}
            thinRing
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: tone,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontFamily: SANS,
              }}
            >
              {isYou
                ? t('courseDetail.records.sweepYou', {
                    count: boards.length,
                    boards: formatNumber(boards.length),
                  })
                : t('courseDetail.records.sweep', {
                    name: sweep.user_display_name ?? 'Golfer',
                    count: boards.length,
                    boards: formatNumber(boards.length),
                  })}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12, marginTop: 14 }}>
          {boards.map(({ category, row }) => (
            <button
              key={category}
              type="button"
              onClick={openBoards}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 74px',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                textAlign: 'left',
                background: 'transparent',
                border: 0,
                padding: 0,
                cursor: 'pointer',
                fontFamily: SANS,
              }}
            >
              <BoardLabel category={category} tone={isYou ? A.AMBER_DEEP : undefined} />
              <BoardFigure category={category} value={row.value} tone={tone} />
            </button>
          ))}
        </div>

        {drillDown}
      </AboutSection>
    );
  }

  // FULL STATE (Brief 86 C3) — one ov48 card, a hairline between rows, each
  // row with faces, label, wrapping names, the viewer's line and the figure.
  const isViewer = (r: { user_id: string; is_self: boolean }) =>
    r.is_self || (!!user?.id && r.user_id === user.id);
  const nameOf = (r: { user_id: string; is_self: boolean; user_display_name: string | null }) =>
    r.user_display_name ?? 'Golfer';
  return (
    <Section86 testId="record-book">
      <Head86 kicker={kicker} title={title86} meta={meta} />
      <div className="cp86-rbk" data-record-book-card>
        {boards.map(({ category, row, rows }) => {
          const isYou = rows.some(isViewer);
          const line = recordViewerLine(category, {
            signedIn: !!user?.id,
            holds: isYou,
            viewerValue: viewerByCategory.get(category)?.row.value,
            championValue: row.value,
          });
          return (
            <button
              key={category}
              type="button"
              onClick={openBoards}
              className={`cp86-rb${isYou ? ' cp86-me' : ''}`}
              data-record-row={category}
            >
              <span className="cp86-rf" aria-hidden="true">
                {rows.slice(0, 2).map((r) => <Face86 key={r.user_id} r={r} />)}
              </span>
              <div className="cp86-rm">
                <div className="cp86-rlb" data-eyebrow="record-book-1">{legendCategoryLabel[category]}</div>
                <div className="cp86-rnm" data-record-names>
                  {rows.length === 1
                    ? nameOf(row)
                    : rows.length === 2
                      ? t('courseDetail.records.jointTwo', { first: nameOf(rows[0]), second: nameOf(rows[1]) })
                      : t('courseDetail.records.jointMany', { first: nameOf(rows[0]), count: rows.length - 1 })}
                </div>
                {line ? (
                  <div className={`cp86-rgap${line.kind === 'holds' ? ' cp86-g' : ''}`} data-record-viewer={line.kind}>
                    {line.kind === 'holds'
                      ? t('courseDetail.records.youHold')
                      : t('courseDetail.records.youBack', {
                          value: line.value,
                          gap: line.gap,
                          defaultValue: `You ${line.value} \u00B7 ${line.gap} back`,
                        })}
                  </div>
                ) : null}
              </div>
              <div className="cp86-rv">
                <b>{formatLegendValueCompact(category, row.value)}</b>
                {UNIT_KEY[category] ? <span>{t(`courseDetail.records.units.${UNIT_KEY[category]}`)}</span> : null}
              </div>
            </button>
          );
        })}
        {/* Brief 87 S12 — headline boards nobody holds, after the held ones. */}
        {RECORD_BOOK_ORDER.filter((c) => c !== 'lowest_gross_all_time' && !boards.some((b) => b.category === c)).map((c) => (
          <UnclaimedRow key={c} category={c} onOpen={openBoards} />
        ))}
      </div>
      {tileRow}
    </Section86>
  );
};

/** Brief 87 S12 — what takes an unclaimed board, in the mock's form
 *  ("The first eagle here takes it"). Cumulative feat boards name the feat;
 *  every other board is taken by the first round that sets it. */
const FEAT_SINGULAR: Record<string, string> = { eagles: 'eagle', birdies: 'birdie', aces: 'ace', albatrosses: 'albatross' };
export function unclaimedInvite(category: LegendCategory): string {
  const name = CHAMPIONS_BOARD_DATA[category]?.name ?? '';
  const feat = FEAT_SINGULAR[name];
  return feat ? `The first ${feat} here takes it` : 'The first round here takes it';
}

/** Brief 87 S12 — an unclaimed board: "–" face, label, muted Unclaimed, its invitation, "–". */
const UnclaimedRow: React.FC<{ category: LegendCategory; onOpen: () => void }> = ({ category, onOpen }) => (
  <button type="button" onClick={onOpen} className="cp86-rb" data-record-row={category} data-record-unclaimed>
    <span className="cp86-rf" aria-hidden="true"><span className="cp86-in">{'\u2013'}</span></span>
    <div className="cp86-rm">
      <div className="cp86-rlb" data-eyebrow="record-book-1">{legendCategoryLabel[category]}</div>
      <div className="cp86-rnm cp87-unc" data-record-names>Unclaimed</div>
      <div className="cp86-rgap" data-record-invite>{unclaimedInvite(category)}</div>
    </div>
    <div className="cp86-rv"><b>{'\u2013'}</b></div>
  </button>
);

/** Brief 86 C3 — a 40px face; initials on #2a2a31 when there is no photo. */
const Face86: React.FC<{ r: CourseLegendRow }> = ({ r }) =>
  r.user_photo_url ? (
    <span>
      <SquircleAvatar src={r.user_photo_url} alt="" fallback={getInitialsFromName(r.user_display_name)} userId={r.user_id} size={40} thinRing />
    </span>
  ) : (
    <span className="cp86-in">{getInitialsFromName(r.user_display_name)}</span>
  );

export default RecordBook;
