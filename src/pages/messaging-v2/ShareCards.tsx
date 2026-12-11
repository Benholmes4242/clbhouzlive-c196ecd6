/**
 * MS3 §4–§5, restyled by Brief 158 §4 — the round and course cards in a thread.
 *
 * ROUND CARD: 260 wide (78% max on your side), MSG.CARD with a 1px MSG.EDGE,
 *   the bubble radius rule, padding 12 14 0. "Round" 11/700 0.12em INK_3;
 *   course 15/600; gross 28/700 (AMBER when you sent it) beside
 *   "{to_par} · {d MMM}" 13 INK_2; the hole strip as equal flex segments in
 *   AC1's colours; a "Scorecard" foot. Tap opens RoundDetailSheet.
 * COURSE CARD: 260 wide, same card, photo 120 high, body 10 14 12.
 * No card data: the caller renders the body in a normal bubble instead.
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { toParParts } from '@/features/courses/components/holes/analytical/tokens';
import { activityHoleColor } from '@/features/activity-v2/components/ActivityRoundContent';
import { RoundDetailSheet } from '@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet';
import { useCourseShareCard } from '@/hooks/messaging/useCourseShareCard';
import type { RoundShareCard } from '@/hooks/messaging/useRoundShareCards';
import { ChevronRight } from 'lucide-react';
import { MSG } from '@/features/messaging-dark/tokens';

const INK = MSG.INK;
const MUTE = MSG.INK_2;
const DIM = MSG.INK_3;
const CARD_BG = MSG.CARD;
const CARD_EDGE = MSG.EDGE;
const TILE = MSG.RAISED;

/** Brief 158 — the bubble radius rule: 20 with 6 on the run side. */
const cardRadius = (isOutgoing: boolean, radius?: string) =>
  radius ?? (isOutgoing ? '20px 20px 6px 20px' : '20px 20px 20px 6px');

function dayMonth(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export const RoundShareCardView: React.FC<{
  card: RoundShareCard;
  isOutgoing: boolean;
  senderUserId: string | null;
  radius?: string;
}> = ({ card, isOutgoing, senderUserId, radius }) => {
  const { t } = useTranslation('messaging');
  const [open, setOpen] = useState(false);
  const toPar = toParParts(card.to_par, 0)?.text ?? '';
  return (
    <>
      <button
        type="button"
        data-testid="round-share-card"
        onClick={() => setOpen(true)}
        className="active:opacity-80"
        style={{
          width: 260,
          maxWidth: isOutgoing ? '78%' : '100%',
          background: CARD_BG,
          border: `1px solid ${CARD_EDGE}`,
          borderRadius: cardRadius(isOutgoing, radius),
          padding: '12px 14px 0',
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            display: 'block',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: DIM,
          }}
        >
          {t('share.roundLabel', { defaultValue: 'Round' })}
        </span>
        <span
          style={{
            display: 'block',
            fontSize: 15,
            fontWeight: 600,
            color: INK,
            marginTop: 4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {shortCourseName(card.course_name)}
        </span>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
          <span
            data-testid="round-share-gross"
            style={{
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              fontVariantNumeric: 'tabular-nums',
              color: isOutgoing ? MSG.AMBER : INK,
            }}
          >
            {card.gross}
          </span>
          <span style={{ fontSize: 13, color: MUTE }}>
            {toPar} · {dayMonth(card.play_date)}
          </span>
        </span>
        {card.hole_to_par.length > 0 ? (
          <span
            data-testid="round-share-strip"
            style={{ display: 'flex', gap: 2, marginTop: 8 }}
          >
            {card.hole_to_par.map((v, i) => (
              <i
                key={i}
                data-hole-value={v ?? 'missing'}
                style={{
                  flex: '1 1 0',
                  minWidth: 0,
                  height: 4,
                  borderRadius: 2,
                  background: activityHoleColor(v ?? null),
                }}
              />
            ))}
          </span>
        ) : null}
        <span
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            margin: '12px -14px 0', padding: '10px 14px', borderTop: `0.5px solid ${MSG.RULE}`,
            fontSize: 13, fontWeight: 600, color: MSG.INK_2,
          }}
        >
          {t('share.scorecard', { defaultValue: 'Scorecard' })}
          <ChevronRight size={14} aria-hidden />
        </span>
      </button>
      {open ? (
        <RoundDetailSheet
          open={open}
          onClose={() => setOpen(false)}
          scoreId={card.whs_score_id}
          profileUserId={senderUserId}
        />
      ) : null}
    </>
  );
};

export const CourseShareCardView: React.FC<{
  courseId: string;
  isOutgoing: boolean;
  /** Rendered instead while the course read is unsettled or comes back empty. */
  fallback: React.ReactNode;
  radius?: string;
}> = ({ courseId, isOutgoing, fallback, radius }) => {
  const navigate = useNavigate();
  const { course, isLoading, isError, rank } = useCourseShareCard(courseId);
  if (isLoading || isError || !course) return <>{fallback}</>;
  const line = `${course.region ?? ''}${rank != null ? ` · Top 100 #${rank}` : ''}`.trim();
  return (
    <button
      type="button"
      data-testid="course-share-card"
      onClick={() => navigate(`/courses/${course.id}`)}
      className="active:opacity-80"
      style={{
        width: 260,
        maxWidth: isOutgoing ? '78%' : '100%',
        background: CARD_BG,
        border: `1px solid ${CARD_EDGE}`,
        borderRadius: cardRadius(isOutgoing, radius),
        overflow: 'hidden',
        padding: 0,
        textAlign: 'left',
        cursor: 'pointer',
      }}
    >
      <span
        style={{
          display: 'block',
          height: 120,
          background: course.thumbnail_image
            ? `center/cover no-repeat url(${JSON.stringify(course.thumbnail_image)})`
            : TILE,
        }}
      />
      <span style={{ display: 'block', padding: '10px 14px 12px' }}>
        <span
          style={{
            display: 'block',
            fontSize: 15,
            fontWeight: 600,
            color: INK,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {shortCourseName(course.name)}
        </span>
        {line ? (
          <span style={{ display: 'block', fontSize: 12.5, color: MUTE, marginTop: 2 }}>
            {line}
          </span>
        ) : null}
      </span>
    </button>
  );
};
