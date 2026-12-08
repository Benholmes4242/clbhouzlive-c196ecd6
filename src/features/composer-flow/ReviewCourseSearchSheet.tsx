/** BRIEF_REVIEW_COURSE_SEARCH — the Review a course sheet
 * (review-course-search-signed-off.html). Brief 136: its only caller is the
 * receipt's Review another; the picker renders the same ReviewCourseSearchBody
 * inside its expanded Review tile. A pick hands the course id back. The field
 * never autofocuses. Content-height sizing belongs to KeyboardSearchSheet. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import KeyboardSearchSheet from './KeyboardSearchSheet';
import ReviewCourseSearchBody from './ReviewCourseSearchBody';

export { CourseRow } from './ReviewCourseSearchBody';

interface Props {
  open: boolean;
  userId: string | null;
  onClose: () => void;
  onPick: (courseId: string) => void;
  /** Called before the request-a-course sheet opens, so this sheet can close. */
  onBeforeRequest?: () => void;
}

export default function ReviewCourseSearchSheet({ open, userId, onClose, onPick, onBeforeRequest }: Props) {
  const { t } = useTranslation('composerFlow');
  const [q, setQ] = useState('');
  useEffect(() => { if (!open) setQ(''); }, [open]);
  return (
    <KeyboardSearchSheet open={open} onClose={onClose} query={q} onQueryChange={setQ} testId="review-course-search"
      title={t('reviewSearch.title', { defaultValue: 'Review a golf course' })} mode="review" reserveHeight closeLabel={t('close', { defaultValue: 'Close' })}
      clearLabel={t('reviewSearch.clear', { defaultValue: 'Clear search' })} placeholder={t('reviewSearch.placeholder', { defaultValue: 'Search 23,000 courses' })}>
      <ReviewCourseSearchBody open={open} userId={userId} q={q} onPick={row => onPick(row.id)} onBeforeRequest={onBeforeRequest} />
    </KeyboardSearchSheet>
  );
}
