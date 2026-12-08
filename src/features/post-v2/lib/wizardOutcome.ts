/** Outcome rows consume submit-time facts only; upload completion separately
 * supplies confirmed hole tags. Private tagged notifications await the live
 * trigger ruling, so absence never becomes a claim of notification delivery. */
import type { SubmitResult } from '../hooks/usePostSubmit';
import { ordinal } from './composerGolfRules';
import { visibilityLabel } from './golfPostRules';
export interface OutcomeFact { label: string; value: string; sub?: string }
/** Ben's temporary ruling, 8 Dec: one-line change after live trigger confirmation. */
export const PRIVATE_POST_TAGS_NOTIFY = false;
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
  if (!result.isEdit && (result.visibility !== 'private' || PRIVATE_POST_TAGS_NOTIFY) && (tagged || mentioned)) rows.push({ label: 'Notified', value: tagged ? `${tagged}${scheduled ? '' : ', tagged'}` : `${mentioned}, mentioned`, sub: tagged && mentioned ? `${mentioned}, mentioned` : undefined });
  if (!scheduled && !result.isEdit && result.round?.gross != null) rows.push({ label: 'Round', value: `${result.round.gross}${result.round.toPar != null ? ` (${result.round.toPar === 0 ? 'E' : result.round.toPar > 0 ? `+${result.round.toPar}` : result.round.toPar})` : ''} on the post` });
  if (result.visibility) rows.push({ label: 'Who can see it', value: visibilityLabel(result.visibility) });
  return rows;
}
export function uploadFailureCopy(type?: string) {
  return type === 'video' ? 'The video stopped uploading, so nothing was published.' : type === 'image' ? 'The photo stopped uploading, so nothing was published.' : 'The upload stopped, so nothing was published.';
}