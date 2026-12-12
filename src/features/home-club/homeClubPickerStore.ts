import { useSyncExternalStore } from 'react';

/**
 * Singleton store for the Home Club picker sheet.
 *
 * The picker is mounted once at the app root (HomeClubPickerHost) so it
 * survives the surface that opened it unmounting — same pattern as the
 * request-a-course sheet.
 */
type State = {
  open: boolean;
  /** When set, the picker hands the club back instead of writing it itself. */
  onSelected?: (club: { id: string; name: string }) => void;
  keyboardSearch?: boolean;
  pendingName?: string | null;
  /** Brief 59: sheet title, default "Home club". */
  title?: string;
  /** Confirmation mode is explicit; titles never determine save semantics. */
  mode?: 'home' | 'additional';
  /** Brief 59: runs once after the picker closes (picked or dismissed). */
  onClose?: () => void;
  /** Brief 167: Edit profile's look for the keyboard search; every other caller omits it. */
  appearance?: 'editProfile';
};

let state: State = { open: false };
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function openHomeClubPicker(opts?: { onSelected?: (club: { id: string; name: string }) => void; keyboardSearch?: boolean; pendingName?: string | null; title?: string; mode?: 'home' | 'additional'; onClose?: () => void; appearance?: 'editProfile' }) {
  state = { open: true, onSelected: opts?.onSelected, keyboardSearch: opts?.keyboardSearch, pendingName: opts?.pendingName, title: opts?.title, mode: opts?.mode, onClose: opts?.onClose, appearance: opts?.appearance };
  emit();
}

export function closeHomeClubPicker() {
  const after = state.onClose;
  state = { open: false };
  emit();
  after?.();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return state;
}

export function useHomeClubPickerState() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
