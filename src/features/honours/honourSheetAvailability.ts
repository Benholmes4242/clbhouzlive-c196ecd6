/** Both automatic honour entrypoints wait for the shared sheet lifecycle. */
import { sheetStackDepth } from '@/components/ui/sheetHistory';

export function somethingElseIsOpen(): boolean {
  if (sheetStackDepth() > 0) return true;
  if (typeof document === 'undefined') return false;
  return !!document.querySelector('[data-sheet-canon], [role="dialog"], [role="alertdialog"], [aria-modal="true"]');
}