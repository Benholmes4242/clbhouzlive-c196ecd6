/**
 * LiveNowStrip — Brief 69: while the player is live this glass card sits in the
 * hero's card slot (replacing next start). Label "Live · Round n" with the green
 * live dot, the tournament name, today's sub parts (position · thru), and the
 * score through the canonical fmtScore + getScoreColor helpers. The whole card is
 * a Link to the tournament as before; data-live-strip is kept.
 */
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { PlayerLiveData } from '../../hooks/usePlayerState';
import { tournamentRoute } from '../../routes';
import { fmtScore } from '../../utils/fmtScore';
import { getScoreColor } from '../../_shared/scoreColor';
import { STATUS_LIVE_ON_DARK } from '../../_shared/tokens';
interface LiveNowStripProps { liveData: PlayerLiveData; playerName: string }
function posLabel(pos: number | null, tied: boolean | null): string | null { return pos === null ? null : `${tied ? 'T' : ''}${pos}`; }
export const liveLabel = (round: number | null | undefined) => round ? `Live · Round ${round}` : 'Live';
export function LiveNowStrip({ liveData, playerName }: LiveNowStripProps) {
  const { t } = useTranslation('tourhub');
  const target = tournamentRoute(liveData.tournamentId, { kind: 'player', playerName });
  const pos = posLabel(liveData.position, liveData.positionTied);
  const thruLabel = liveData.thru === null || liveData.thru === undefined ? null : liveData.thru >= 18 ? t('player.live.finished') : t('player.live.thru', { holes: liveData.thru });
  const subParts = [pos, thruLabel].filter(Boolean).join(' \u00b7 ');
  const scoreDisplay = liveData.score === null || liveData.score === undefined ? '' : fmtScore(liveData.score);
  return <Link to={target.to} state={target.state} className="ov48-glass pv9-next" data-live-strip>
    <div className="pv9-next-copy">
      <div className="pv9-next-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><i aria-hidden style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS_LIVE_ON_DARK, flex: 'none' }} />{liveLabel(liveData.currentRound)}</div>
      <b className="ov48-glass-name">{liveData.tournamentName}</b>
      {subParts ? <span className="ov48-glass-sub" style={{ display: 'block' }}>{subParts}</span> : null}
    </div>
    {scoreDisplay ? <div className="ov48-glass-figure" style={{ color: getScoreColor(liveData.score, 'dark') }}>{scoreDisplay}</div> : null}
  </Link>;
}
