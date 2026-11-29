/** CR1: parent owns shared saving/retry state; this group owns optimistic
 * state and serialises toggles until each partial save settles. */
import { useEffect, useRef, useState } from 'react';
import { CreatorSwitch } from '@/features/creator/CreatorSwitch';
import { analyticsEvents } from '@/utils/analyticsEvents';
export const CREATOR_OFF_LINE = 'Post golf videos? Turn this on and your profile opens on your videos, each round shows the video you filmed that day, and you can be picked for Creators to follow.';
export const CREATOR_ON_LINE = 'Your profile opens on your videos and each round shows the video from that day. Turn it off any time; your videos stay in Posts.';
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
  return <>
    <div className="ep-group">Profile type</div>
    {/* Brief 59 §1: mirrors EditProfilePro's row; only the switch toggles. 12px card gap. */}
    <div className="ep-rows" data-testid="ep-profile-type" style={{ marginBottom: 12 }}><div className="ep-row">
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>Creator profile</span>
        <span data-testid="ep-creator-sub" style={{ display: 'block', marginTop: 3, fontSize: 12.5, color: 'var(--ep-mute)', lineHeight: 1.4 }}>{checked ? CREATOR_ON_LINE : CREATOR_OFF_LINE}</span>
      </span>
      <span style={{ flex: 'none', display: 'inline-flex', alignItems: 'center' }}><CreatorSwitch checked={checked} disabled={busy} onCheckedChange={on => void toggle(on)} /></span>
    </div></div>
  </>;
}
