/** EP4 link sheets use the existing partial saver. Brief 167 removes the
 * separate "Who sees what" group: each privacy choice now lives on its own
 * row and sheet in EditProfileGolf, and this group ends with the door to the
 * Settings tab. */
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ChevronRight, Instagram, Link2, Plus, Youtube, X } from 'lucide-react';
import { nanoid } from 'nanoid';
import { BizcSheet } from '@/features/business-create/BusinessCreateStep3';
import { XIcon, TikTokIcon } from '@/components/profile/edit-v2/SocialLinksSection';
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';
import { PERSONAL_WEBSITE_LIMIT, personalWebsiteValid } from '@/lib/profile/websiteValidation';
import { PERSONAL_SOCIALS, socialHandle, socialsDisplay, websiteDisplay, websiteSuggestion } from './linkPrivacyRules';

export type LinksPrivacyFields = 'websites' | 'socials';
export type LinksPrivacyPatch = Partial<Pick<ProfileFormData, 'websites' | 'instagramHandle' | 'twitterHandle' | 'tiktokHandle' | 'youtubeHandle'>>;
interface Props {
  userId: string; form: ProfileFormData;
  onSave: (fields: LinksPrivacyFields, patch: LinksPrivacyPatch) => Promise<boolean>;
  /** Brief 167 §4: the footer switches to the Settings tab. */
  onOpenSettings?: () => void;
}
type Sheet = LinksPrivacyFields | null;
export function EditProfileLinksPrivacy(p: Props) {
  const [sheet, setSheet] = useState<Sheet>(null);
  const [busy, setBusy] = useState(false);
  const close = () => { if (!busy) setSheet(null); };
  const save = async (fields: LinksPrivacyFields, patch: LinksPrivacyPatch) => {
    if (busy) return;
    setBusy(true);
    try { if (await p.onSave(fields, patch)) setSheet(null); } finally { setBusy(false); }
  };
  const sites = p.form.websites.filter(w => w.url);
  const socials = socialsDisplay(p.form);
  const row = (key: Exclude<Sheet, null>, label: string, value: React.ReactNode, prompt = false) => <button type="button" className="ep-row ep7-row" data-row={key} onClick={() => setSheet(key)}>
    <span className="ep-row-label ep7-l">{label}</span><span className="ep7-v"><span className={`ep-row-value ep7-t${prompt ? ' ph' : ''}`} data-testid={`ep-links-${key}`}>{value}</span></span><ChevronRight size={16} className="ep-row-chev ep7-cv" aria-hidden />
  </button>;
  return <>
    <div className="ep-group ep7-eb">Links</div>
    <div className="ep-rows ep7-rows" data-testid="ep-links">
      {row('websites', 'Website', sites.length ? `${websiteDisplay(sites[0]?.url ?? '')}${sites.length > 1 ? ` +${sites.length - 1}` : ''}` : 'Add a website', sites.length === 0)}
      {row('socials', 'Socials', socials || 'Add Instagram, X and more', !socials)}
    </div>
    <button type="button" className="ep7-foot" data-testid="ep-privacy-foot" onClick={p.onOpenSettings}><span>More privacy choices are in <b>Settings</b></span><ChevronRight size={16} aria-hidden /></button>
    {sheet === 'websites' && <WebsitesSheet websites={p.form.websites} busy={busy} onClose={close} onSave={websites => save('websites', { websites })} />}
    {sheet === 'socials' && <SocialsSheet form={p.form} busy={busy} onClose={close} onSave={patch => save('socials', patch)} />}
  </>;
}
function WebsitesSheet(p: { websites: ProfileFormData['websites']; busy: boolean; onClose: () => void; onSave: (websites: ProfileFormData['websites']) => Promise<void> }) {
  const [sites, setSites] = useState(p.websites.filter(w => w.url));
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef(new Map<string, HTMLInputElement>());
  const addedId = useRef<string | null>(null);
  useEffect(() => {
    const id = addedId.current;
    if (id) { inputRefs.current.get(id)?.focus(); addedId.current = null; }
  }, [sites]);
  const save = () => {
    const bad = sites.find(w => !personalWebsiteValid(w.url));
    if (bad) { setError(websiteSuggestion(bad.url)); return; }
    void p.onSave(sites.filter(w => w.url));
  };
  return <BizcSheet appearance="ep167" title="Websites" testId="ep-sheet-websites" onDone={p.onClose} onAction={save} actionDisabled={p.busy}>
    <div className="ep7-tile">
      {sites.map((w, index) => <div className="ep7-soc" key={w.id}>
        <span className="ep7-soc-ic" aria-hidden><Link2 size={17} /></span>
        <input ref={node => { if (node) inputRefs.current.set(w.id, node); else inputRefs.current.delete(w.id); }} aria-label={`Website ${index + 1}`} inputMode="url" autoCapitalize="none" autoCorrect="off" value={w.url} disabled={p.busy} onChange={e => { setSites(old => old.map(s => s.id === w.id ? { ...s, url: e.target.value } : s)); setError(null); }} />
        <button type="button" className="ep7-clear" aria-label={`Remove website ${index + 1}`} disabled={p.busy} onClick={() => setSites(old => old.filter(s => s.id !== w.id))}><X size={16} /></button>
      </div>)}
      {sites.length < PERSONAL_WEBSITE_LIMIT && <div className="ep7-soc"><span className="ep7-soc-ic" data-dim="true" aria-hidden><Plus size={17} /></span><input aria-label="Add another website" placeholder="Add another website" inputMode="url" autoCapitalize="none" autoCorrect="off" value="" disabled={p.busy} onChange={e => { if (e.target.value) { const id = nanoid(); addedId.current = id; setSites(old => [...old, { id, url: e.target.value }]); setError(null); } }} /></div>}
    </div>
    {error && <p className="ep7-note" data-kind="bad" role="alert"><AlertCircle size={15} aria-hidden /><span>That isn't a web address. Try {error}.</span></p>}
    <p className="ep7-note">Up to three.</p>
  </BizcSheet>;
}
function SocialsSheet(p: { form: ProfileFormData; busy: boolean; onClose: () => void; onSave: (patch: LinksPrivacyPatch) => Promise<void> }) {
  const [values, setValues] = useState({ instagramHandle: p.form.instagramHandle, twitterHandle: p.form.twitterHandle, tiktokHandle: p.form.tiktokHandle, youtubeHandle: p.form.youtubeHandle });
  const done = () => void p.onSave({ instagramHandle: socialHandle(values.instagramHandle), twitterHandle: socialHandle(values.twitterHandle), tiktokHandle: socialHandle(values.tiktokHandle), youtubeHandle: socialHandle(values.youtubeHandle) });
  return <BizcSheet appearance="ep167" title="Socials" testId="ep-sheet-socials" onDone={p.onClose} onAction={done} actionDisabled={p.busy}>
    <div className="ep7-tile">{PERSONAL_SOCIALS.map(s => <label className="ep7-soc" key={s.key}>
      <span className="ep7-soc-ic" aria-hidden>{s.icon === 'instagram' ? <Instagram size={18} /> : s.icon === 'youtube' ? <Youtube size={18} /> : s.icon === 'twitter' ? <XIcon /> : <TikTokIcon />}</span>
      {values[s.key] && !/[/.]/.test(values[s.key]) && <span className="ep7-at" aria-hidden>@</span>}
      <input aria-label={s.placeholder} placeholder={s.placeholder} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={values[s.key]} disabled={p.busy} onChange={e => setValues(old => ({ ...old, [s.key]: e.target.value.replace('@', '') }))} />
    </label>)}</div>
    <p className="ep7-note">Paste a link or type a username. A pasted instagram.com/benholmesgolf is kept as @benholmesgolf.</p>
  </BizcSheet>;
}
