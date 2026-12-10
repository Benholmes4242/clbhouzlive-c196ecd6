import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * THE ONE CONTEXT LINE for the comments and likes sheets (BRIEF_COMMENTS_SHEET
 * G.3, lifted for BRIEF_LIKES_SHEET H.3 so the two sheets cannot drift).
 * 12.5px (Brief 150), A.MUTE, tabular, one line with ellipsis. Rounds and reviews only;
 * with no author or course it renders nothing and the header is unchanged.
 */
import { useTranslation } from 'react-i18next';
import { FIGS, A } from '@/features/courses/components/holes/analytical/tokens';
import { TOPAR_UNDER_DARK } from '@/features/tourhub/_shared/tokens';
import { shortCourseName } from '@/features/courses/_shared/courseLabel';

export interface SubjectContext {
  authorUserId?: string | null;
  actorType?: string;
  authorName: string | null;
  courseId: string | null;
  courseName: string | null;
  kind: 'round' | 'review' | 'post';
  gross: number | null;
  toPar: number | null;
  /** BUILD Round scores §2 — the NET score and its to-par. A round that
   *  cannot be converted to net carries null and the line shows NO score;
   *  gross is never substituted. */
  net?: number | null;
  netToPar?: number | null;
  rating: number | null;
}

export function SubjectContextLine({ subject, dataAttr = 'subject-context' }: { subject: SubjectContext | null | undefined; dataAttr?: string }) {
  const { t } = useTranslation('common');
  if (!subject || subject.kind === 'post' || !subject.authorName || !subject.courseName) return null;
  const strong = { color: A.INK, fontWeight: 700 } as const;
  let tail: React.ReactNode = null;
  if (subject.kind === 'round' && subject.net != null) {
    const tp = subject.netToPar ?? null;
    const tpText = tp == null ? null : tp === 0 ? t('comments.contextLevel') : tp < 0 ? `\u2212${Math.abs(tp)}` : `+${tp}`;
    tail = (
      <>
        {' \u00B7 '}<span style={strong}>{subject.net}</span>
        {tpText && <span style={{ color: tp != null && tp < 0 ? TOPAR_UNDER_DARK : A.MUTE, fontWeight: 700 }}>{' '}{tpText}</span>}
      </>
    );
  } else if (subject.kind === 'review' && subject.rating != null) {
    tail = <>{' \u00B7 '}<span style={strong}>{subject.rating.toFixed(1)}</span></>;
  }
  return (
    <div
      {...{ [`data-${dataAttr}`]: 'true' }}
      className="truncate"
      style={{ ...FIGS, fontSize: 12.5, color: A.MUTE, marginTop: 5, fontVariantNumeric: 'tabular-nums' }}
    >
      <span style={strong}><InlineProMemberName userId={subject.actorType === 'personal' ? subject.authorUserId : undefined}>{subject.authorName}</InlineProMemberName></span>
      {' \u00B7 '}{shortCourseName(subject.courseName)}
      {tail}
    </div>
  );
}
