/**
 * HeroCourseRecord — BRIEF_COURSE_HERO_1 / 1A (hero-option-a.html).
 *
 * The course record row under the hero reference line. LOWEST GROSS ONLY —
 * it never carries stableford, net or differential holders.
 *
 * Holders come from useCourseRecordSummary (get_course_legends via
 * useCourseLegends), the same read the record boards use, so the hero and the
 * boards can never name different holders. No second fetch, no re-derivation.
 *
 * Absent cases: no record, or any holder without a showable name → null.
 * Not tappable by brief. Brief 82: glass card presentation.
 */
import type { CourseLegendRow } from '@/lib/gam/types';
import { displayName } from '@/lib/whs/utils/initials';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { formatNumber } from '@/i18n/format';

const MAX_AVATARS = 3;
export function heroRecordNames(holders: CourseLegendRow[]): string | null {
  const names = holders.map((h) => displayName(h.user_display_name).trim());
  if (!names.length || names.some((n) => !n)) return null;
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]} & ${names.length - 1} others`;
}

/** True when the hero renders the row; height remains fixed even with a record. */
export function heroRecordVisible(holders: CourseLegendRow[]): boolean {
  return heroRecordNames(holders) != null;
}

/** Brief 82 §2: the record in the tour hybrid glass card (ov48 classes), names
 *  wrap to two lines with no ellipsis, the figure is white. Still not tappable:
 *  the row it replaces had no tap. */
export function HeroCourseRecord({ holders, rounds }: { holders: CourseLegendRow[]; rounds?: number | null }) {
  const names = heroRecordNames(holders);
  if (!names) return null;
  const score = holders[0].value;
  const r = Number(rounds ?? 0);
  return (
    <div className="ov48-glass cp82-glass" data-hero-course-record>
      <div className="ov48-glass-left">
        <span className="ov48-faces">
          {holders.slice(0, MAX_AVATARS).map((h, i) => (
            <span className="ov48-face" key={h.user_id} style={{ zIndex: MAX_AVATARS - i }}>
              <SquircleAvatar src={h.user_photo_url} alt={h.user_display_name ?? ''} userId={h.user_id} size={48} hairlineRing />
            </span>
          ))}
        </span>
        <div className="ov48-glass-copy">
          <div className="ov48-glass-label">Course record</div>
          <div className="ov48-glass-name" data-record-names>{names}</div>
          {r > 0 ? <div className="ov48-glass-sub">Lowest gross of {formatNumber(r)} rounds</div> : null}
        </div>
      </div>
      <div className="ov48-glass-figure" data-record-figure>
        {Math.round(Number(score))}
        <span className="ov48-glass-unit">Gross</span>
      </div>
    </div>
  );
}
