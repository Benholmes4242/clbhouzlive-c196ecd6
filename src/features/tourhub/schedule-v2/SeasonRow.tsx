/**
 * SeasonRow — one event row in the Tour Schedule (Brief 66, mock66).
 *
 * Grid 40px | minmax(0,1fr) | auto, styled by schedule66.css under .sc66.
 * Left: start day over the weekday. Copy: tour kicker + outline badge, name,
 * venue, dates, then the person line (WON / DEFENDS / LEADS · R2, 22px face,
 * full name; a tie keeps "{n} tied"), the white ★ field line and the amber
 * "You've played here" (amber is about you). Right: the winner's or live
 * leader's score in the score colour, or PURSE over the amount when there is
 * no person line; otherwise empty. What each event shows is unchanged.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { formatWeekdayShortGB } from '@/i18n/format';
import { resolvePlayerAvatarCandidates } from '../_shared/resolvePlayerAvatar';
import { getScoreColor } from '../_shared/scoreColor';
import type { SeasonEvent } from './useSeasonTimeline';
import {
  ROW_TOUR_LABEL,
  dateSpanLabel,
  rightColumn,
  scheduleTag,
  venueLine,
  type RightColumn,
} from './scheduleRules';
import { AMBER } from '../_shared/tokens';
import './schedule66.css';

export interface SeasonRowYou {
  /** Followed leader/winner player id — the who line turns amber with ★. */
  followedPlayerId?: string | null;
  /** Followed players in the field, as display surnames (field order). */
  fieldNames: string[];
  /** The member has a round at this event's linked course. */
  playedHere: boolean;
}

export interface SeasonRowProps {
  event: SeasonEvent;
  you?: SeasonRowYou;
  anchorRef?: React.Ref<HTMLDivElement>;
  isAnchor?: boolean;
  last?: boolean;
  onSelect: (event: SeasonEvent) => void;
}

function startDay(iso: string): string {
  return iso.slice(8, 10);
}
function startWeekday(iso: string): string {
  return formatWeekdayShortGB(new Date(`${iso.slice(0, 10)}T12:00:00Z`)).toUpperCase();
}

const Headshot: React.FC<{
  name: string;
  photoUrl: string | null;
  tourCode: string | null;
}> = ({ name, photoUrl, tourCode }) => (
  <SquircleAvatar
    size={22}
    alt={name}
    hideRing
    srcCandidates={resolvePlayerAvatarCandidates({
      name,
      photoUrl,
      tourSlug: tourCode,
    })}
  />
);

export const SeasonRow: React.FC<SeasonRowProps> = ({
  event,
  you,
  anchorRef,
  onSelect,
}) => {
  const { t } = useTranslation('tourhub');
  const tag = scheduleTag(event);
  const rc = rightColumn(event);
  const venue = venueLine(event);
  const tourLabel = event.tourSlug
    ? ROW_TOUR_LABEL[event.tourSlug] ?? event.tourSlug
    : null;
  const followedId = you?.followedPlayerId ?? null;
  const fieldNames = you?.fieldNames ?? [];

  const fieldLine =
    fieldNames.length === 1
      ? t('schedule.you.inFieldOne', { name: fieldNames[0] })
      : fieldNames.length === 2
        ? t('schedule.you.inFieldTwo', { a: fieldNames[0], b: fieldNames[1] })
        : fieldNames.length > 2
          ? t('schedule.you.inFieldMany', {
              a: fieldNames[0],
              b: fieldNames[1],
              count: fieldNames.length - 2,
            })
          : null;

  return (
    <div ref={anchorRef}>
      <button type="button" className="sc66-row" onClick={() => onSelect(event)}>
        <span className="sc66-ad">
          <b>{startDay(event.startDate)}</b>
          <small>{startWeekday(event.startDate)}</small>
        </span>
        <span className="sc66-c">
          <span className="sc66-k" data-row-kicker>
            {tourLabel}
            {tag ? <span className="sc66-badge" data-row-badge={tag}>{t(`schedule.tag.${tag}`)}</span> : null}
          </span>
          <span className="sc66-n">{event.name}</span>
          {venue ? <span className="sc66-venue">{venue}</span> : null}
          <span className="sc66-dt">{dateSpanLabel(event.startDate, event.endDate)}</span>
          <PersonLine rc={rc} followedId={followedId} />
          {fieldNames.length > 0 ? <span className="sc66-you" data-row-field>{fieldLine}</span> : null}
          {you?.playedHere ? <span className="sc66-played" data-row-played style={{ color: AMBER }}>{t('schedule.you.playedHere')}</span> : null}
        </span>
        <RightFigure rc={rc} />
      </button>
    </div>
  );
};

/** WON / DEFENDS / LEADS · R2 (or LEAD · R2 with "{n} tied"), face, full name. */
const PersonLine: React.FC<{ rc: RightColumn; followedId: string | null }> = ({ rc, followedId }) => {
  const { t } = useTranslation('tourhub');
  if (rc.kind === 'none' || rc.kind === 'purse') return null;
  const label =
    rc.kind === 'won'
      ? t('schedule.row.won')
      : rc.kind === 'defends'
        ? t('schedule.row.defends')
        : rc.kind === 'leads'
          ? t('schedule.row.leads', { round: rc.round ?? 1 })
          : t('schedule.row.lead', { round: rc.round ?? 1 });
  if (rc.kind === 'tied') {
    return <span className="sc66-who" data-row-person="tied"><small>{label}</small><b>{t('schedule.row.tied', { count: rc.tiedCount })}</b></span>;
  }
  const followed = rc.kind !== 'defends' && followedId !== null && rc.playerId !== null && rc.playerId === followedId;
  return (
    <span className="sc66-who" data-row-person={rc.kind}>
      <small>{label}</small>
      <span data-face style={{ flex: 'none', lineHeight: 0 }}>
        <Headshot name={rc.fullName} photoUrl={rc.photoUrl} tourCode={rc.kind === 'defends' ? null : rc.tourCode} />
      </span>
      <b data-followed={followed || undefined}>{followed ? `★ ${rc.name}` : rc.name}</b>
    </span>
  );
};

/** The winner's / live leader's score, PURSE when no person line, else empty. */
const RightFigure: React.FC<{ rc: RightColumn }> = ({ rc }) => {
  const { t } = useTranslation('tourhub');
  /* Brief 66 §4 and mock66 leave a defender row's right column empty; the
     brief's scope keeps "purse" among what each event shows, so the purse
     stays under a defender until that conflict is ruled (see report). */
  const purse = rc.kind === 'purse' ? rc.purse : rc.kind === 'defends' ? rc.purse : null;
  if (purse) {
    return <span className="sc66-r" data-row-right="purse"><small>{t('schedule.row.purse')}</small><b className="sc66-pu">{purse}</b></span>;
  }
  if (rc.kind === 'won' || rc.kind === 'leads' || rc.kind === 'tied') {
    return <span className="sc66-r" data-row-right="score"><em style={{ color: getScoreColor(rc.score, 'dark') }}>{rc.scoreText}</em></span>;
  }
  return <span className="sc66-r" data-row-right="none" />;
};

export default SeasonRow;
