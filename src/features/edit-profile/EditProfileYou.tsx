/** EP2 — the You group and its five sheets (ep2-you.html 2A–2F). Name, Bio,
 * Location and Gender save only their own columns through the parent's
 * onSave (useProfileSave profileFields partial); a false result keeps the
 * sheet open while the page's saved line shows the existing retry copy.
 * Username changes only through the change_username RPC, which owns the
 * 30-day rule; the live check mirrors setup's query. */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Check, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { LocationSection } from '@/components/profile/edit-v2/LocationSection';
import { BIO_MAX, DISPLAY_NAME_MAX } from '@/components/profile/profile-wizard/types';
import { USERNAME_RULE_MAX } from '@/features/onboarding/welcomeRules';
import { GENDER_OPTIONS, USERNAME_RE, fullName, genderLabel, locationValue, shownName, startsWithDifferentName, usernameTooSoon } from './youRules';

export type YouFields = 'name' | 'bio' | 'location' | 'gender';
export interface YouPatch { firstName?: string; lastName?: string; displayName?: string; bio?: string; country?: string; city?: string; gender?: string }

interface Props {
  userId: string;
  displayName: string;
  firstName: string;
  lastName: string;
  username: string;
  usernameChangedAt: string | null;
  bio: string;
  city: string;
  country: string;
  gender: string;
  onSave: (fields: YouFields, patch: YouPatch) => Promise<boolean>;
  onUsernameChanged: (username: string, changedAt: string) => void;
}

type Sheet = 'name' | 'username' | 'bio' | 'location' | 'gender' | null;

export interface YouActions { open: (sheet: 'bio' | 'username') => void }
export const EditProfileYou = forwardRef<YouActions, Props>(function EditProfileYou(p, ref) {
  const { t } = useTranslation();
  const [sheet, setSheet] = useState<Sheet>(null);
  useImperativeHandle(ref, () => ({ open: setSheet }));
  const close = () => setSheet(null);
  const save = async (fields: YouFields, patch: YouPatch) => { if (await p.onSave(fields, patch)) close(); };
  const loc = locationValue(p.city, p.country);
  const gl = genderLabel(p.gender);
  const rows: { key: Exclude<Sheet, null>; label: string; value: string; prompt?: string; two?: boolean }[] = [
    { key: 'name', label: t('editProfile.name', { defaultValue: 'Name' }), value: p.displayName },
    { key: 'username', label: t('editProfile.username', { defaultValue: 'Username' }), value: `@${p.username}` },
    { key: 'bio', label: t('editProfile.bio', { defaultValue: 'Bio' }), value: p.bio.trim(), prompt: t('editProfile.addBio', { defaultValue: 'Add a bio' }), two: true },
    { key: 'location', label: t('editProfile.location', { defaultValue: 'Location' }), value: loc, prompt: t('editProfile.addTown', { defaultValue: 'Add your town' }) },
    { key: 'gender', label: t('editProfile.gender', { defaultValue: 'Gender' }), value: gl, prompt: t('editProfile.choose', { defaultValue: 'Choose' }) },
  ];

  return (
    <>
      <div className="ep-group ep7-eb">{t('editProfile.you', { defaultValue: 'You' })}</div>
      <div className="ep-rows ep7-rows" data-testid="ep-you">
        {rows.map(r => (
          <button key={r.key} type="button" className={`ep-row ep7-row${r.two ? ' ep7-big' : ''}`} data-row={r.key} onClick={() => setSheet(r.key)}>
            <span className="ep-row-label ep7-l">{r.label}</span>
            <span className="ep7-v"><span className={`ep-row-value ep7-t${r.two ? ' two' : ''}${r.value ? '' : ' ph'}`} data-testid={`ep-row-${r.key}`}>{r.value || r.prompt}</span></span>
            <ChevronRight size={16} className="ep-row-chev ep7-cv" aria-hidden="true" />
          </button>
        ))}
      </div>
      {sheet === 'name' && <NameSheet displayName={p.displayName} firstName={p.firstName} lastName={p.lastName} onClose={close} onSave={patch => save('name', patch)} />}
      {sheet === 'username' && <UsernameSheet {...p} onClose={close} />}
      {sheet === 'bio' && <BioSheet bio={p.bio} onClose={close} onSave={bio => save('bio', { bio })} />}
      {sheet === 'location' && <LocationSheet city={p.city} country={p.country} onClose={close} onSave={(country, city) => save('location', { country, city })} />}
      {sheet === 'gender' && (
        <BizcSheet appearance="ep167" testId="ep-sheet-gender" title={t('editProfile.gender', { defaultValue: 'Gender' })} onDone={close}>
          <div className="ep7-tile" role="radiogroup" data-testid="ep7-gender-options">
            {GENDER_OPTIONS.map(o => (
              <button key={o.value} type="button" role="radio" aria-checked={p.gender === o.value} className="ep7-o" onClick={() => void save('gender', { gender: o.value })}>
                <span className="ep7-o-lb">{o.label}</span><i className="ep7-rad" aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="ep7-note">Used to compare your golf with the right benchmarks, such as men’s or women’s tour averages.</p>
        </BizcSheet>
      )}
    </>
  );
});

function NameSheet({ displayName, firstName, lastName, onClose, onSave }: { displayName: string; firstName: string; lastName: string; onClose: () => void; onSave: (patch: YouPatch) => Promise<void> }) {
  const { t } = useTranslation();
  const [first, setFirst] = useState(firstName);
  const [last, setLast] = useState(lastName);
  const [different, setDifferent] = useState(() => startsWithDifferentName(displayName, firstName, lastName));
  const [display, setDisplay] = useState(displayName);
  const shown = shownName(first, last, different, display);
  const valid = !!first.trim() && (!different || (!!display.trim() && display.length <= DISPLAY_NAME_MAX));
  return (
    <BizcSheet appearance="ep167" testId="ep-sheet-name" title={t('editProfile.name', { defaultValue: 'Name' })} actionLabel={t('editProfile.save', { defaultValue: 'Save' })} actionDisabled={!valid} onDone={onClose}
      onAction={() => { if (valid) void onSave({ firstName: first.trim(), lastName: last.trim(), displayName: different ? display.trim() : fullName(first, last) }); }}>
      <div className="ep7-tile ep7-two">
        <label className="ep7-fld"><span className="ep7-lab">{t('editProfile.first', { defaultValue: 'First' })}</span><span className="ep7-in"><input aria-label="First" value={first} autoCapitalize="words" onChange={e => setFirst(e.target.value)} /></span></label>
        <label className="ep7-fld"><span className="ep7-lab">{t('editProfile.last', { defaultValue: 'Last' })}</span><span className="ep7-in"><input aria-label="Last" value={last} autoCapitalize="words" onChange={e => setLast(e.target.value)} /></span></label>
      </div>
      <p className="ep7-note" data-testid="ep-shown">{t('editProfile.golfersSee', { defaultValue: 'Golfers see' })} <b>{shown}</b></p>
      <div className="ep7-tile" style={{ marginTop: 14 }}>
        <div className="ep7-toggle">
          <span className="ep7-toggle-tw"><b>{t('editProfile.differentName', { defaultValue: 'Use a different name' })}</b><small>{t('editProfile.differentNameNote', { defaultValue: 'A nickname, or your name in full.' })}</small></span>
          <button type="button" role="switch" aria-checked={different} aria-label="Use a different name" className="bizc-switch" onClick={() => { const next = !different; setDifferent(next); if (next && !display.trim()) setDisplay(fullName(first, last)); }}><i aria-hidden="true" /></button>
        </div>
      </div>
      {different && (
        <label className="ep7-tile ep7-fld">
          <span className="ep7-lab">{t('editProfile.displayName', { defaultValue: 'Display name' })}<span className="ep7-count" data-testid="ep-display-count">{display.length}/{DISPLAY_NAME_MAX}</span></span>
          <span className="ep7-in"><input aria-label="Display name" value={display} maxLength={DISPLAY_NAME_MAX} onChange={e => setDisplay(e.target.value)} /></span>
        </label>
      )}
    </BizcSheet>
  );
}

type Avail = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'error';

function UsernameSheet({ userId, username, usernameChangedAt, onClose, onUsernameChanged }: Props & { onClose: () => void }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [value, setValue] = useState(username);
  const [status, setStatus] = useState<Avail>('idle');
  const [changedAt, setChangedAt] = useState(usernameChangedAt);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const soon = usernameTooSoon(changedAt);

  useEffect(() => {
    clearTimeout(timer.current);
    const candidate = value.trim().toLowerCase();
    if (soon || !candidate || candidate === username) { setStatus('idle'); return; }
    if (!USERNAME_RE.test(candidate)) { setStatus('invalid'); return; }
    setStatus('checking');
    timer.current = setTimeout(async () => {
      try {
        const { count, error } = await supabase.from('user_profiles').select('id', { count: 'exact', head: true })
          .ilike('username', candidate.replace(/[\\%_]/g, '\\$&')).neq('id', userId);
        if (error) { setStatus('error'); return; }
        setStatus((count ?? 0) > 0 ? 'taken' : 'available');
      } catch { setStatus('error'); }
    }, 400);
    return () => clearTimeout(timer.current);
  }, [value, username, userId, soon]);

  const submit = async () => {
    if (busy || status !== 'available') return;
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('change_username', { p_username: value.trim().toLowerCase() });
      if (error) { setStatus('error'); return; }
      const r = (data ?? {}) as { ok?: boolean; username?: string; reason?: string; next_change_at?: string };
      if (r.ok) {
        const next = r.username ?? value.trim().toLowerCase();
        const at = new Date().toISOString();
        onUsernameChanged(next, at);
        await Promise.all(['profile', 'user-profile', 'profile-id-by-username', 'public-profile'].map(k => qc.invalidateQueries({ queryKey: [k], refetchType: 'all' })));
        onClose();
        return;
      }
      if (r.reason === 'taken') setStatus('taken');
      else if (r.reason === 'invalid') setStatus('invalid');
      else if (r.reason === 'too_soon') setChangedAt(r.next_change_at ? new Date(new Date(r.next_change_at).getTime() - 30 * 86_400_000).toISOString() : new Date().toISOString());
      else setStatus('error');
    } catch { setStatus('error'); } finally { setBusy(false); }
  };

  const sub = soon
    ? t('editProfile.usernameTooSoon', { defaultValue: `You changed it on ${soon.changed}. You can change it again on ${soon.next}.`, changed: soon.changed, next: soon.next })
    : t('editProfile.usernameSub', { defaultValue: 'Your profile link changes with it. You can change it once every 30 days.' });
  // Brief 167 §6: inside the 30 days the old link still resolves; say so when the server names it.
  const previous = useQuery({ queryKey: ['my-previous-username', userId], enabled: !!soon, retry: false, staleTime: 60_000, queryFn: async () => {
    const { data, error } = await supabase.rpc('get_my_previous_username');
    if (error) throw error;
    return typeof data === 'string' && data ? data : null;
  } });
  return (
    <BizcSheet appearance="ep167" testId="ep-sheet-username" title={t('editProfile.username', { defaultValue: 'Username' })} sub={sub} onDone={onClose}
      actionLabel={soon ? t('editProfile.done', { defaultValue: 'Done' }) : t('editProfile.save', { defaultValue: 'Save' })} actionDisabled={!soon && (busy || status !== 'available')} onAction={soon ? onClose : () => void submit()}>
      <label className="ep7-tile ep7-fld ep-username" data-soon={!!soon}>
        <span className="ep7-lab">{t('editProfile.username', { defaultValue: 'Username' })}</span>
        <span className="ep7-in">
          <span className="ep7-at">@</span>
          <input aria-label="Username" value={value} readOnly={!!soon} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" maxLength={USERNAME_RULE_MAX}
            onChange={e => setValue(e.target.value.toLowerCase())} />
        </span>
      </label>
      {status === 'available' && <p className="ep7-note" data-kind="ok" data-testid="ep-available"><Check size={13} aria-hidden="true" />Available</p>}
      {status === 'taken' && <p className="ep7-note" data-kind="bad" role="alert" data-testid="ep-username-error" data-reason="taken"><AlertCircle size={15} aria-hidden="true" /><span>That one's taken. Try another.</span></p>}
      {status === 'invalid' && <p className="ep7-note" data-kind="bad" role="alert" data-testid="ep-username-error" data-reason="invalid"><AlertCircle size={15} aria-hidden="true" /><span>3 to 20 lowercase letters, numbers, _ or .</span></p>}
      {status === 'error' && <p className="ep7-note" data-kind="bad" role="alert" data-testid="ep-username-error" data-reason="error"><AlertCircle size={15} aria-hidden="true" /><span>{t('editProfile.saveError', { defaultValue: "Couldn't save. Try again." })}</span></p>}
      {soon && previous.data && <p className="ep7-note" data-testid="ep-previous-link">Your old link, clbhouz.co.uk/profile/{previous.data}, keeps working for 90 days.</p>}
    </BizcSheet>
  );
}

function BioSheet({ bio, onClose, onSave }: { bio: string; onClose: () => void; onSave: (bio: string) => Promise<void> }) {
  const { t } = useTranslation();
  const [value, setValue] = useState(bio);
  return (
    <BizcSheet appearance="ep167" testId="ep-sheet-bio" title={t('editProfile.bio', { defaultValue: 'Bio' })} onDone={onClose} onAction={() => void onSave(value)}>
      <label className="ep7-tile ep7-fld ep7-bio"><textarea className="ep7-ta" aria-label="Bio" value={value} maxLength={BIO_MAX} onChange={e => setValue(e.target.value.slice(0, BIO_MAX))} /></label>
      <p className="ep7-note" data-align="right" data-testid="ep-bio-count">{value.length} / {BIO_MAX}</p>
    </BizcSheet>
  );
}

function LocationSheet({ city, country, onClose, onSave }: { city: string; country: string; onClose: () => void; onSave: (country: string, city: string) => Promise<void> }) {
  const { t } = useTranslation();
  const [c, setC] = useState(country);
  const [town, setTown] = useState(city);
  return (
    <BizcSheet appearance="ep167" testId="ep-sheet-location" title={t('editProfile.location', { defaultValue: 'Location' })} onDone={onClose} onAction={() => void onSave(c, town)}>
      <LocationSection appearance="card" country={c} city={town} onCountryChange={setC} onCityChange={setTown} />
      {(town.trim() || c.trim()) && <p className="ep7-note" data-testid="ep-location-note">Shown on your profile as “{town.trim() || c.trim()}”.</p>}
    </BizcSheet>
  );
}
