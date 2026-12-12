/** Lookup is input-bound and cancellable: stale responses cannot enable Send. */
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { AlertCircle } from 'lucide-react';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { supabase } from '@/integrations/supabase/client';
import { invokeWagrError, wagrError, type WagrLookup } from './wagrSettingsRules';
import { invalidateAmateurMembers } from './amateurMembersCache';
import './wagr-settings.css';
import '@/features/edit-profile/edit-profile-167.css';
import '@/components/settings/settings-169.css';
export function WagrLinkSheet({ userId, open, onClose }: { userId: string; open: boolean; onClose: () => void }) {
  const cache = useQueryClient();
  const [input, setInput] = useState('');
  const [found, setFound] = useState<{ input: string; profile: WagrLookup } | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (!open) { setInput(''); setFound(null); setError(''); } }, [open]);
  useEffect(() => {
    setFound(null); setError('');
    if (!open || !input.trim()) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const current = input.trim();
      if (!/(^|\/)[a-z0-9-]+-\d+\/?$/.test(current)) { setError(wagrError('not_a_wagr_link')); return; }
      try {
        const result = await supabase.functions.invoke('wagr-link', { body: { action: 'lookup', input: current } });
        if (cancelled) return;
        if (result.error || result.data?.error) { const message = await invokeWagrError(result.error, result.data); if (!cancelled) setError(message); return; }
        const profile = result.data as WagrLookup;
        if (profile.isPro) setError(wagrError('wagr_profile_is_pro'));
        else setFound({ input: current, profile });
      } catch { if (!cancelled) setError(wagrError()); }
    }, 600);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [input, open]);
  const ready = !!found && found.input === input.trim() && !found.profile.isPro && !error;
  const send = async () => {
    if (!ready || saving) return;
    setSaving(true);
    try {
      const result = await supabase.functions.invoke('wagr-link', { body: { action: 'request', input: input.trim() } });
      if (result.error || result.data?.error) { setError(await invokeWagrError(result.error, result.data)); return; }
      invalidateAmateurMembers();
      await cache.invalidateQueries({ queryKey: ['wagr-link', userId] });
      onClose();
    } catch { setError(wagrError()); } finally { setSaving(false); }
  };
  // Brief 169 §3: the sheet sits above the keyboard. The lift is the part of
  // the layout viewport the visual viewport no longer shows, floored at 0.
  const [lift, setLift] = useState(0);
  const [room, setRoom] = useState<number | null>(null);
  useEffect(() => {
    if (!open) { setLift(0); setRoom(null); return; }
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => { setLift(Math.max(0, window.innerHeight - vv.height - vv.offsetTop)); setRoom(vv.height); };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => { vv.removeEventListener('resize', update); vv.removeEventListener('scroll', update); };
  }, [open]);
  return <Sheet open={open} onOpenChange={value => { if (!value && !saving) onClose(); }}><SheetContent side="bottom" hideCloseButton className="wagr-settings wagr-sheet s9-wagr" data-ep167="" data-testid="wagr-link-sheet" data-lift={lift} style={{ bottom: lift, paddingBottom: lift > 0 ? 14 : undefined, maxHeight: room != null ? Math.max(0, room - 12) : undefined, overflowY: 'auto' }}>
    <div className="s9-grab" aria-hidden="true" />
    <div className="s9-wagr-eb">World Amateur Golf Ranking</div>
    <div className="s9-wagr-head"><SheetTitle className="wagr-heading canon-sheet-title">Link your WAGR profile</SheetTitle></div>
    <SheetDescription className="s9-wagr-sub">Open your profile on wagr.com, copy the address and paste it here.</SheetDescription>
    <div className="ep7-sbody">
      <label className="ep7-tile ep7-fld"><span className="ep7-lab">Your WAGR profile</span><span className="ep7-in"><input value={input} onChange={event => { setFound(null); setError(''); setInput(event.target.value); }} placeholder="wagr.com/player/your-name-12345" autoCorrect="off" autoCapitalize="none" spellCheck={false} inputMode="url" disabled={saving} /></span></label>
      {error ? <p className="ep7-note" data-kind="bad" role="alert"><AlertCircle size={15} aria-hidden="true" /><span>{error}</span></p> : <>
        {found && <div className="ep7-tile s9-found" data-testid="wagr-found"><ProLabel size="large" kind="am" /><span className="s9-found-lb"><b>{found.profile.name}</b><small>{found.profile.country}{found.profile.country ? ' · ' : ''}{found.profile.rank == null ? 'not currently ranked' : `world amateur rank ${found.profile.rank.toLocaleString('en-GB')}`}</small></span></div>}
        <p className="ep7-note">We check it's really you before anything shows on your profile. You'll get a notification when it's done.</p>
      </>}
      <button type="button" className="ep7-wbtn s9-btn" disabled={!ready || saving} onClick={send}>Send for checking</button>
    </div>
  </SheetContent></Sheet>;
}