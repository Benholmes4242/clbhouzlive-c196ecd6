/**
 * BRIEF_YOU_TAB_REBUILD §3.6, restyled by Brief 89 §3.7 — YOUR RATING, on the
 * rated-not-played state. The review text in curly quotes, then ONE review's
 * breakdown through ReviewScoreRow (AGENTS: single-review score rows always
 * use it) beside the date. No community score or comparison here.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { UserCourseRating } from '@/hooks/useUserCourseRating';
import { MentionText } from '@/components/mentions/MentionText';
import { ReviewScoreRow } from '@/components/shared/ReviewScoreRow';
import { Card89, Link89, Sec89 } from './you89Bits';

interface Props {
  rating: UserCourseRating | null;
  onEdit: () => void;
  onRate: () => void;
}

const dayMonth = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(d));

const YourRatingSection: React.FC<Props> = ({ rating, onEdit, onRate }) => {
  const { t } = useTranslation('courses');
  const kicker = t('courseDetail.youTab.rating.kicker');

  if (!rating) {
    return (
      <Sec89 kicker={kicker} title={t('courseDetail.youTab.rating.notRated')} testId="you-rating">
        <Link89 label={t('courseDetail.youTab.rating.rateIt')} onPress={onRate} />
      </Sec89>
    );
  }

  return (
    <Sec89 kicker={kicker} title={t('courseDetail.youTab.rating.title', { rating: rating.rating.toFixed(1) })} testId="you-rating">
      <Card89>
        {rating.review ? (
          <p className="yt89-quote">
            {'\u201c'}
            <MentionText as="span" text={rating.review} />
            {'\u201d'}
          </p>
        ) : null}
        <div className="yt89-rrow">
          <ReviewScoreRow
            overall={null}
            breakdown={{ design: rating.design_score, condition: rating.condition_score, clubhouse: rating.clubhouse_score, facilities: rating.facilities_score }}
            variant="caption"
            align="left"
          />
          <span className="cp83-ends" style={{ marginTop: 0, flex: 'none' }}>{dayMonth(rating.updated_at ?? rating.created_at)}</span>
        </div>
      </Card89>
      <Link89 label={t('courseDetail.youTab.rating.edit')} onPress={onEdit} />
    </Sec89>
  );
};

export default YourRatingSection;
