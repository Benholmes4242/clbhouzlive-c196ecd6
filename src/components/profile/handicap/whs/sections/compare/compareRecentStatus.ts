/**
 * The state of the compare sheet's "played most recently" list.
 *
 * Lives beside useCompareRecent, not inside it: that hook's list stays a plain
 * array for existing callers, and a list carrying no status (a plain array)
 * counts as settled - empty or ready by its length.
 */
import type { CompareRecentEntry } from './useCompareRecent';

export type CompareRecentStatus = 'loading' | 'failed' | 'empty' | 'ready';

export type CompareRecentList = CompareRecentEntry[] & {
  status?: CompareRecentStatus;
  retry?: () => void;
};

export function compareRecentStatus(list: CompareRecentList): CompareRecentStatus {
  return list.status ?? (list.length > 0 ? 'ready' : 'empty');
}
