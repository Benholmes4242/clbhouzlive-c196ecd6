/**
 * NotificationsSection — D3 minimal business-level notification toggles.
 *
 * Reads/writes business_accounts.notification_preferences.muted_types.
 * Brief 201: the whole stored object is kept from the read and written back
 * with only muted_types replaced, so any key this tab does not own survives a
 * tap. (A 'new_post' mute is not one of them: the server reads that from the
 * member's personal settings, never from this business object.) A failed read disables the switches rather
 * than showing them on; a write that updates no row counts as a failure and
 * reverts to the value held before that tap. TOGGLES is the one source of the
 * row wording for both appearances. There is no 'dm' switch (no such notification
 * is ever sent to a business); a stored 'dm' in muted_types is carried through
 * untouched because every write starts from the held list.
 * Self-contained: persists immediately on toggle (independent of the
 * editor's main "Save" flow) so prefs apply right away.
 *
 * Brief 204: in the Settings appearance each row shows how many notifications of
 * that type the business received in the last 30 days, the team's own actions
 * left out (teamIds comes from the tab's team read). Head-only exact counts on
 * notifications; a row shows no count while they load, when teamIds is not
 * known, or when its read fails, never "None". On a failed settings read every
 * switch is drawn off and no count shows.
 *
 * A muted type here suppresses BOTH the business inbox row AND the push
 * fan-out for every manager (enforced in the enqueue trigger).
 */
import { useEffect, useRef, useState } from 'react';
import { Bell, Loader2 } from 'lucide-react';
import { toast } from '@/lib/toast';
import { supabase } from '@/integrations/supabase/client';
import { SectionCard } from '@/components/profile/edit-v2/SectionCard';
import { BIZ } from '@/components/business/businessTokens';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import { Button } from '@/components/ui/button';
import { countLabel } from './settingsTabRules';

type ToggleDef = { key: string; label: string; help: string };

const TOGGLES: ToggleDef[] = [
  { key: 'like', label: 'Likes', help: 'Someone likes a post from this business' },
  { key: 'comment', label: 'Comments', help: 'New comments and replies on your posts' },
  { key: 'follow', label: 'New followers', help: 'Someone follows this business' },
  { key: 'mention', label: 'Mentions', help: 'This business is @-mentioned' },
];
export const NOTIFICATION_TOGGLES: readonly ToggleDef[] = TOGGLES;
type StoredPreferences = Record<string, unknown>;

interface Props {
  businessId: string;
  settingsAppearance?: boolean;
  canManage?: boolean;
  /** Brief 204: the team's member ids, left out of the 30-day counts. Null or absent = not known yet, so no counts. */
  teamIds?: string[] | null;
}

const DAYS_30 = 30 * 24 * 60 * 60 * 1000;
async function readCount(businessId: string, type: string, since: string, teamIds: string[]): Promise<number | null> {
  try {
    let query = supabase.from('notifications').select('id', { count: 'exact', head: true })
      .eq('recipient_actor_type', 'business').eq('recipient_actor_id', businessId).eq('type', type).gte('created_at', since);
    // A row with no actor stays in; only the team's own actions are left out.
    if (teamIds.length) query = query.or(`actor_id.is.null,actor_id.not.in.(${teamIds.join(',')})`);
    const { count, error } = await query;
    return error || typeof count !== 'number' ? null : count;
  } catch { return null; }
}

export function NotificationsSection({ businessId, settingsAppearance = false, canManage = true, teamIds }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [muted, setMutedState] = useState<Set<string>>(new Set());
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The latest held value and the full stored object, outside render closures.
  const mutedRef = useRef(muted);
  const storedRef = useRef<StoredPreferences>({});
  const setMuted = (next: Set<string>) => { mutedRef.current = next; setMutedState(next); };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setFailed(false);
      const { data, error } = await supabase
        .from('business_accounts')
        .select('notification_preferences')
        .eq('id', businessId)
        .maybeSingle<{ notification_preferences: StoredPreferences | null }>();
      if (cancelled) return;
      if (!error && data) {
        const raw = data.notification_preferences;
        const prefs: StoredPreferences = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
        storedRef.current = prefs;
        const list = Array.isArray(prefs.muted_types) ? (prefs.muted_types as string[]) : [];
        setMuted(new Set(list));
      } else setFailed(true);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [businessId, attempt]);

  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const teamKey = teamIds ? [...teamIds].sort().join(',') : null;
  useEffect(() => {
    setCounts({});
    if (!settingsAppearance || teamKey == null) return;
    let cancelled = false;
    const ids = teamKey ? teamKey.split(',') : [];
    const since = new Date(Date.now() - DAYS_30).toISOString();
    void Promise.all(TOGGLES.map(async def => [def.key, await readCount(businessId, def.key, since, ids)] as const)).then(entries => {
      if (!cancelled) setCounts(Object.fromEntries(entries));
    });
    return () => { cancelled = true; };
  }, [businessId, settingsAppearance, teamKey]);

  const toggle = async (key: string) => {
    if (!canManage || loading || failed || saving) return;
    const before = mutedRef.current;
    const next = new Set(before);
    // "Enabled" UI means NOT in muted_types → toggling OFF adds it.
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setMuted(next);
    setSaving(key);
    const preferences = { ...storedRef.current, muted_types: Array.from(next) };
    const { data, error } = await supabase
      .from('business_accounts')
      .update({ notification_preferences: preferences as never })
      .eq('id', businessId)
      .select('id');
    setSaving(null);
    if (error || !data || data.length === 0) {
      // Revert to the value held before this tap.
      setMuted(before);
      toast.error('Could not save notification preference');
      return;
    }
    storedRef.current = preferences;
  };

  if (settingsAppearance) return <>
    <h2 className="ep-group">Notifications</h2>
    <div className="ep-rows">
      {TOGGLES.map(def => <div key={def.key} className="ep-row be1-notification" data-readonly={!canManage} data-failed={failed}>
        <span className="ep-row-value">{def.label}<span className="be1-small">{def.help}</span></span>
        {!failed && typeof counts[def.key] === 'number' ? <em className="bs-count" data-count={def.key}>{countLabel(counts[def.key] as number)}</em> : null}
        <Button type="button" variant="ghost" role="switch" aria-label={def.label} aria-checked={!failed && !muted.has(def.key)} disabled={!canManage || loading || failed || !!saving} className="bizc-switch" onClick={() => void toggle(def.key)}><i /></Button>
      </div>)}
    </div>
    {failed ? <button type="button" className="be1-note be1-retry" data-testid="be1-notifications-retry" onClick={() => setAttempt(n => n + 1)}>Couldn't load these settings. Try again.</button> : <p className="be1-note">{canManage ? 'These apply to every manager of this business, in the inbox and on push. Counts are the last 30 days, your team left out.' : 'Only owners and admins can change these. They apply to every manager, in the inbox and on push.'}</p>}
  </>;

  return (
    <SectionCard>
      <div className="flex items-center gap-2 mb-3">
        <Bell size={16} className="text-foreground/70" />
        <h3 className="text-[15px] font-semibold text-foreground">Notifications</h3>
      </div>
      <p className="text-[12.5px] text-muted-foreground mb-3">
        These apply to every manager of this business — turn off to mute that type in the business inbox and push.
      </p>

      {loading || failed ? (
        failed ? <button type="button" className="text-[12.5px] py-4 text-left" style={{ color: '#FF6B60' }} onClick={() => setAttempt(n => n + 1)}>Couldn't load these settings. Try again.</button> :
        <div className="flex items-center gap-2 text-muted-foreground text-sm py-4">
          <Loader2 size={14} className="animate-spin" /> Loading preferences…
        </div>
      ) : (
        <div className="divide-y divide-[rgba(255,255,255,0.10)]">
          {TOGGLES.map((t) => {
            const enabled = !muted.has(t.key);
            const isSaving = saving === t.key;
            return (
              <div key={t.key} className="flex items-center justify-between py-3 gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-medium text-foreground">{t.label}</div>
                  <div className="text-[12px] text-muted-foreground">{t.help}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  disabled={isSaving}
                  onClick={() => toggle(t.key)}
                  className="relative inline-flex h-[26px] w-[44px] flex-shrink-0 items-center rounded-full transition-colors"
                  style={{
                    // PERSONAL SETTINGS GRAMMAR (settings/ui/SettingsToggleRow):
                    // ON is the near-white ink fill, OFF a 14% raised track with
                    // an 18% hairline, knob on the canvas. Amber is reserved for
                    // semantic states (open/closed), not generic on/off.
                    background: enabled ? A.INK : 'rgba(255,255,255,0.14)',
                    border: enabled ? '1px solid transparent' : '1px solid rgba(255,255,255,0.18)',
                    opacity: isSaving ? 0.6 : 1,
                  }}
                >
                  <span
                    className="inline-block h-[20px] w-[20px] rounded-full shadow transition-transform"
                    style={{
                      transform: enabled ? 'translateX(21px)' : 'translateX(3px)',
                      background: A.CANVAS,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}

export default NotificationsSection;
