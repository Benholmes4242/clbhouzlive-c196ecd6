/**
 * PersonLine — THE ONE IDENTITY LINE for the Comments and Likes sheets
 * (Brief 150 §1). A person reads the same in both sheets.
 *
 * Business: its category label only (no handicap, no standing).
 * Personal: "HCP" label + figure, then "· standing" (record in scorecard gold).
 * With no hcp but a standing, the standing alone with no leading dot.
 * With nothing to say, nothing renders.
 *
 * Standing TEXT is computed by each sheet's own tier rule (standingFor /
 * likerStandingFor in comments-v2/lib/standing.ts) — this only draws it.
 */
import { FIGS, A } from '@/features/courses/components/holes/analytical/tokens';
import { SC_FILL_GOLD } from '@/features/courses/components/holes/_constants';
import { formatHcp } from '@/lib/formatHcp';

export interface PersonStanding { text: string; record: boolean; tier?: string }

const LABEL = {
  fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: A.DIM,
} as const;

/** null, '' or 'other' → 'Business'; otherwise underscores to spaces, sentence case. */
export function businessCategoryLabel(category: string | null | undefined): string {
  const c = (category ?? '').trim();
  if (!c || c.toLowerCase() === 'other') return 'Business';
  const spaced = c.replace(/_/g, ' ').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function PersonLine({
  hcp, standing, businessLabel, dataAttr,
}: {
  hcp?: number | null;
  standing?: PersonStanding | null;
  businessLabel?: string | null;
  dataAttr?: string;
}) {
  const hasHcp = hcp != null && Number.isFinite(Number(hcp));
  if (!businessLabel && !hasHcp && !standing) return null;
  return (
    <div
      data-person-line="true"
      style={{
        ...FIGS, display: 'flex', alignItems: 'baseline', gap: 5, marginTop: 3,
        whiteSpace: 'nowrap', overflow: 'hidden', minWidth: 0, fontVariantNumeric: 'tabular-nums',
      }}
    >
      {businessLabel ? (
        <span data-person-business="true" style={LABEL}>{businessLabel}</span>
      ) : (
        <>
          {hasHcp && (
            <>
              <span style={LABEL}>HCP</span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: A.MUTE }}>{formatHcp(hcp)}</span>
            </>
          )}
          {standing && (
            <>
              {hasHcp && <span aria-hidden style={{ fontSize: 12.5, color: A.DIM }}>{'\u00B7'}</span>}
              <span
                {...(dataAttr ? { [`data-${dataAttr}`]: standing.record ? 'record' : (standing.tier ?? 'other') } : {})}
                style={{
                  fontSize: 12.5,
                  fontWeight: standing.record ? 700 : 600,
                  color: standing.record ? SC_FILL_GOLD : A.DIM,
                  overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0,
                }}
              >
                {standing.text}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}
