/** CR1: parent owns shared saving/retry state; this group owns optimistic
 * state and serialises toggles until each partial save settles. */
import { useEffect, useRef, useState } from 'react';
import { CreatorSwitch } from '@/features/creator/CreatorSwitch';
import { analyticsEvents } from '@/utils/analyticsEvents';
export const CREATOR_OFF_LINE = 'Post golf videos? Your profile opens on them.';
export const CREATOR_ON_LINE = 'Your profile opens on your videos.';
export function EditProfileType({ isCreator, onSave }: { isCreator: boolean; onSave: (on: boolean) => Promise<boolean> }) {
  const [checked, setChecked] = useState(isCreator);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  useEffect(() => { if (!saving.current) setChecked(isCreator); }, [isCreator]);
  const toggle = async (on: boolean) => {
    if (saving.current) return;
    const previous = checked;
    saving.current = true; setBusy(true); setChecked(on);
    analyticsEvents.track('creator_profile_toggled', { on, surface: 'edit_profile' });
    try { if (!(await onSave(on))) setChecked(previous); }
    catch { setChecked(previous); }
    finally { saving.current = false; setBusy(false); }
  };
  // Brief 167b §1: a row only. EditProfile owns the "Profile type" label and the one card shared with EditProfilePro.
  return (
    <div className="ep-row ep7-row" data-inert="true" data-testid="ep-profile-type">
      <span className="ep7-tw">
        <span className="ep7-tw-b">Creator profile</span>
        <span className="ep7-tw-s" data-testid="ep-creator-sub">{checked ? CREATOR_ON_LINE : CREATOR_OFF_LINE}</span>
      </span>
      <span style={{ flex: 'none', display: 'inline-flex', alignItems: 'center' }}><CreatorSwitch checked={checked} disabled={busy} onCheckedChange={on => void toggle(on)} /></span>
    </div>
  );
}
