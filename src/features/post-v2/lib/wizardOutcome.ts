/** Outcome rows consume submit-time facts only; upload completion separately
 * supplies confirmed hole tags. The server owns recipient eligibility and sends
 * tags only after publication; restricted outcomes never claim delivery. */
import type { SubmitResult } from '../hooks/usePostSubmit';
import { ordinal } from './composerGolfRules';
import { visibilityLabel } from './golfPostRules';
export interface OutcomeFact { label: string; value: string; sub?: string }
/** Ben's confirmed 8 Dec ruling; one shared line governs posted and scheduled rows. */
export const NOTIFIED_OUTCOME_VISIBILITIES: readonly NonNullable<SubmitResult['visibility']>[] = ['anyone'];
const names = (values?: readonly string[]) => {
  const list = (values ?? []).map(n => n.trim().split(/\s+/)[0]).filter(Boolean);
  return list.length < 2 ? list[0] ?? '' : `${list.slice(0,-1).join(', ')} and ${list[list.length-1]}`;
};
export function outcomeFacts(result: SubmitResult, scheduled = false): OutcomeFact[] {
  const rows: OutcomeFact[] = [];
  const tagged = names(result.taggedNames), mentioned = names(result.mentionNames);
  if (!result.isEdit && result.courseName) rows.push({ label: 'Tagged at', value: result.courseName });
  if (result.isEdit && tagged) rows.push({ label: 'Tagged', value: tagged });
  if (!scheduled && result.holeTags?.length) rows.push({ label: 'Hole pages', value: `${result.holeTags.length} ${result.holeTags.length === 1 ? 'shot' : 'shots'} on the ${[...new Set(result.holeTags.map(t => t.hole))].map(ordinal).join(', ')}` });
  const canClaimNotified = result.visibility != null && NOTIFIED_OUTCOME_VISIBILITIES.includes(result.visibility);
  if (!result.isEdit) {
    if (canClaimNotified && (tagged || mentioned)) rows.push({ label: 'Notified', value: tagged ? `${tagged}, tagged` : `${mentioned}, mentioned`, sub: tagged && mentioned ? `${mentioned}, mentioned` : undefined });
    else if (tagged) rows.push({ label: 'Tagged', value: tagged });
  }
  if (!scheduled && !result.isEdit && result.round?.gross != null) rows.push({ label: 'Round', value: `${result.round.gross}${result.round.toPar != null ? ` (${result.round.toPar === 0 ? 'E' : result.round.toPar > 0 ? `+${result.round.toPar}` : result.round.toPar})` : ''} on the post` });
  if (result.visibility) rows.push({ label: 'Who can see it', value: visibilityLabel(result.visibility) });
  return rows;
}
export function uploadFailureCopy(type?: string) {
  return type === 'video' ? 'The video stopped uploading, so nothing was published.' : type === 'image' ? 'The photo stopped uploading, so nothing was published.' : 'The upload stopped, so nothing was published.';
}