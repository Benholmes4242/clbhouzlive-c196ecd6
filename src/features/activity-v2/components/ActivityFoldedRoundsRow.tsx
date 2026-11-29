import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { activityRoundId } from '../hooks/useActivityRoundSummaries';
/** AC2 folded round row: up to three actor avatars (newest first), the
 * "{n} golfers posted rounds" sentence, an optional Best line and the
 * See-all opener. No score tile. Opening is the page's concern — this row
 * only reports the tap. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useResolvedActivityActor } from '../hooks/useActivityBusinessActors';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { ACT } from './ledgerKinds';
import { bestRoundLine, openOrder } from '../activityFoldRules';
import type { ActivityFeedRowV2 } from '../hooks/useActivityFeedV2';
import type { ActivityRoundSummary } from '../hooks/useActivityRoundSummaries';

interface Props {
  rows: ActivityFeedRowV2[];
  summaries: Map<string, ActivityRoundSummary>;
  onOpen: () => void;
}

// Existing personal fold taps still open the fold; a business face opens its business.
const FoldActorFace = ({ row }: { row: ActivityFeedRowV2 }) => {
  const actor = useResolvedActivityActor(row);
  const navigate = useNavigate();
  const go = actor.kind === 'business' && actor.route ? () => { if (actor.route) navigate(actor.route); } : undefined;
  return <span onClick={go ? e => e.stopPropagation() : undefined}>
    <SquircleAvatar size={30} src={actor.avatarUrl} alt={actor.name ?? ''} userId={actor.id}
      surface={actor.kind === 'business' ? 'canvas' : 'tile'} onClick={go} ringColor={ACT.CANVAS} ringWidth={2} />
  </span>;
};

export const ActivityFoldedRoundsRow: React.FC<Props> = ({ rows, summaries, onOpen }) => {
  const best = bestRoundLine(rows, summaries);
  const bestActor = openOrder(rows, summaries).find(row => { const id = activityRoundId(row); return id && summaries.get(id)?.holes_played === 18; });
  const actor = useResolvedActivityActor(bestActor);
  return (
    <div
      className="activity-fold-row"
      data-testid="activity-fold-row"
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      style={{ borderBottom: `0.5px solid ${ACT.HAIR}` }}
    >
      <div className="activity-fold-stack" data-testid="activity-fold-stack">
        {rows.slice(0, 3).map(r => <FoldActorFace key={r.notif_id} row={r} />)}
      </div>
      <div className="activity-fold-text">
        <div className="activity-fold-sentence">
          <strong>{rows.length} golfers</strong> posted rounds
        </div>
        {best && (
          <div className="activity-fold-best" data-testid="activity-fold-best">
            Best: <InlineProMemberName businessId={actor.kind === 'business' ? actor.id : bestActor?.actor_kind === 'business' ? bestActor.actor_route_id : null} userId={actor.kind === 'business' || bestActor?.actor_kind === 'business' ? undefined : bestActor?.actor_user_id}>{actor.kind === 'business' ? actor.name ?? 'A business' : best.name}</InlineProMemberName>, {best.gross} at {best.course}
          </div>
        )}
        <div className="activity-fold-more">See all {rows.length} ›</div>
      </div>
    </div>
  );
};

export default ActivityFoldedRoundsRow;
