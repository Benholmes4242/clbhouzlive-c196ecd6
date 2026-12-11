/** Brief 155 §5 — the one duration badge on every Explore video poster (top right, dark pill).
 * The featured rail keeps its own larger pill (.watch-fy-duration); other surfaces keep
 * GlassDurationBadge / SolidDurationBadge. */
import { formatDuration } from '@/features/watch-v2/utils/formatDuration';

export function WatchDurationBadge({ seconds }: { seconds: number | null | undefined }) {
  if (!seconds) return null;
  const label = formatDuration(seconds);
  if (!label) return null;
  return <span data-watch-duration style={{
    position: 'absolute', top: 7, right: 7, zIndex: 3, padding: '3px 7px', borderRadius: 999,
    background: 'rgba(10,10,12,0.62)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
    fontSize: 11, fontWeight: 700, letterSpacing: '-0.01em', fontVariantNumeric: 'tabular-nums',
    color: '#FFFFFF', lineHeight: 1.2, pointerEvents: 'none',
  }}>{label}</span>;
}
