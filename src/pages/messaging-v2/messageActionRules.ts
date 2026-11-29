/** Brief 52: one validator owns array and legacy actions. Filter before the
 * three-row cap; only an array with valid rows suppresses the legacy action.
 * This is display-only: clients never author server action metadata. */
import type { MessageAction } from '@/types/messaging';

function validateAction(raw: unknown): MessageAction | null {
  if (!raw || typeof raw !== 'object') return null;
  const { label, route } = raw as { label?: unknown; route?: unknown };
  if (typeof label !== 'string' || !label.trim() || typeof route !== 'string') return null;
  const internalRoute = route.trim();
  if (!internalRoute.startsWith('/') || internalRoute.startsWith('//') || internalRoute.includes('://')) return null;
  return { label, route: internalRoute };
}

export function messageActions(metadata: unknown, isDeleted: boolean): MessageAction[] {
  if (isDeleted || !metadata || typeof metadata !== 'object') return [];
  const raw = metadata as { actions?: unknown; action?: unknown };
  const rows = Array.isArray(raw.actions)
    ? raw.actions.map(validateAction).filter((row): row is MessageAction => row !== null).slice(0, 3)
    : [];
  if (rows.length) return rows;
  const legacy = validateAction(raw.action);
  return legacy ? [legacy] : [];
}