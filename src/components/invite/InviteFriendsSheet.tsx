/** Brief 163: all members share this RPC-only sheet. Provider/callers are unchanged.
 * Sheet-local toast and viewport measurement never alter global overlays or startup.
 * Brief 178: the Mobile field's country code is sheet-local state (GB on every open); a number typed
 * with + or 00 switches it through matchDialPrefix. The server contract and Open Messages are unchanged.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Check, ChevronDown, Link2, Loader2, Mail, MessageCircle, X } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useGuestActionGate } from '@/features/guest/useGuestActionGate';
import { useIsGuest } from '@/features/guest/useIsGuest';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { shareInvite } from '@/lib/whs/share';
import { COUNTRIES } from '@/constants/countries';
import { CountryCodeSheet } from './CountryCodeSheet';
import { buildInviteContact, validInviteContact, isoFlag, matchDialPrefix, invitePreview, inviteErrorKey, inviteErrorValues, inviteRelative, openInviteMessages, type InviteChannel, type MemberInviteResult, type MemberInvites, type MemberInviteRow } from './memberInviteRules';
import './memberInvites.css';
interface Props { open: boolean; onClose: () => void; source: string }
const EMPTY: MemberInvites = { invited: 0, joined: 0, rows: [] };
export function InviteFriendsSheet({ open, onClose, source }: Props) {
  const { t } = useTranslation('common');
  const { user } = useSupabaseSession();
  const guest = useIsGuest(); const gate = useGuestActionGate(); const navigate = useNavigate();
  const [channel, setChannel] = useState<InviteChannel>('sms');
  const [name, setName] = useState(''); const [contacts, setContacts] = useState({ sms: '', email: '' });
  const [blurred, setBlurred] = useState(false); const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MemberInviteResult | null>(null);
  const [list, setList] = useState<MemberInvites>(EMPTY); const [loading, setLoading] = useState(true);
  const [inviter, setInviter] = useState(''); const [toast, setToast] = useState<string | null>(null);
  const [keyboard, setKeyboard] = useState(0); const [focused, setFocused] = useState(false);
  const viewRef = useRef(false); const activeRef = useRef(false); const sendLock = useRef(false);
  const say = (key: string, values?: Record<string, unknown>) => t(`invite.${key}`, values);
  const [dialIso, setDialIso] = useState('GB'); const [picking, setPicking] = useState(false);
  const dialCountry = COUNTRIES.find(c => c.code === dialIso) ?? COUNTRIES.find(c => c.code === 'GB')!;
  const dialCode = dialCountry.dialCode;
  const contact = contacts[channel]; const valid = validInviteContact(channel, contact, dialCode);
  const empty = !name && !contacts.sms && !contacts.email;
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_my_member_invites');
      if (activeRef.current && !error && data && typeof data === 'object') setList(data as unknown as MemberInvites);
    } catch { /* The form is independent from the list read. */ }
    finally { if (activeRef.current) setLoading(false); }
  }, []);
  useEffect(() => {
    activeRef.current = open && !guest && !!user;
    if (!open) { viewRef.current = false; setToast(null); setPicking(false); return; }
    if (guest) { gate('other'); onClose(); return; }
    if (!user) return;
    setChannel('sms'); setDialIso('GB'); setPicking(false); setName(''); setContacts({ sms: '', email: '' }); setResult(null); setBlurred(false); setToast(null); setList(EMPTY);
    if (!viewRef.current) { viewRef.current = true; analyticsEvents.track('invite_sheet_viewed', { source }); }
    void refresh();
    void supabase.from('user_profiles').select('first_name, display_name').eq('id', user.id).maybeSingle().then(({ data }) => {
      if (activeRef.current) setInviter(data?.first_name?.trim() || data?.display_name?.trim().split(/\s+/)[0] || '');
    });
    return () => { activeRef.current = false; };
  }, [open, guest, user?.id, source, refresh, gate, onClose]);
  useEffect(() => {
    if (!open) return;
    const vv = window.visualViewport; if (!vv) return;
    const update = () => { const covered = window.innerHeight - vv.height - vv.offsetTop; setKeyboard(covered > 40 ? Math.max(0, covered) : 0); };
    update(); vv.addEventListener('resize', update); vv.addEventListener('scroll', update);
    return () => { vv.removeEventListener('resize', update); vv.removeEventListener('scroll', update); };
  }, [open]);
  useEffect(() => { if (toast === null) return; const id = setTimeout(() => setToast(null), 4000); return () => clearTimeout(id); }, [toast]);
  useEffect(() => {
    if (!focused || !keyboard) return;
    const timer = requestAnimationFrame(() => {
      const active = document.activeElement as HTMLElement | null;
      if (!active?.closest('.mi-sheet')) return;
      const button = active.closest('.mi-sheet')?.querySelector('[data-invite-send]');
      button?.scrollIntoView?.({ block: 'nearest' });
      active.scrollIntoView?.({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(timer);
  }, [focused, keyboard, valid]);
  const failure = result ? inviteErrorKey(result) : null;
  const errorText = (r: MemberInviteResult, first = name) => say(`errors.${inviteErrorKey(r)}`, inviteErrorValues(r, first));
  const richError = (r: MemberInviteResult) => {
    const values = inviteErrorValues(r, name); const text = errorText(r);
    const highlights = [values.name, values.joinedName, values.weekday, '20 invites'].filter(v => v && v !== 'them' && v !== 'They');
    const re = new RegExp(`(${highlights.map(v => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
    return text.split(re).map((part, i) => highlights.includes(part) ? <b key={i}>{part}</b> : part);
  };
  const changed = () => { setResult(null); setBlurred(false); };
  /** Brief 178: a number carrying its own code moves the code to the button and keeps the rest. */
  const dialSwitch = (value: string, settled: boolean) => {
    const text = value.trim();
    if (channel !== 'sms' || !(text.startsWith('+') || text.startsWith('00'))) return null;
    if (!settled && value.replace(/\D/g, '').length < 8) return null;
    return matchDialPrefix(value, dialIso);
  };
  const typedContact = (value: string) => {
    const match = dialSwitch(value, false);
    if (match) setDialIso(match.iso);
    setContacts(old => ({ ...old, [channel]: match ? match.rest : value })); changed();
  };
  const leftContact = () => {
    const match = dialSwitch(contact, true);
    if (match) { setDialIso(match.iso); setContacts(old => ({ ...old, [channel]: match.rest })); setResult(null); }
    setBlurred(true);
  };
  const pickCountry = (iso: string) => { setDialIso(iso); changed(); document.getElementById('mi-contact')?.focus(); };
  const deliver = async (reminder?: MemberInviteRow) => {
    if (sendLock.current || gate('other') || !user) return;
    sendLock.current = true; setBusy(true); setResult(null);
    try {
      const targetChannel = reminder?.channel ?? channel;
      const response = targetChannel === 'email'
        ? await supabase.functions.invoke('send-member-invite', { body: reminder ? { invite_id: reminder.id } : { email: contact, first_name: name.trim() } })
        : reminder ? await supabase.rpc('remind_member_invite', { p_invite_id: reminder.id })
        : await supabase.rpc('create_member_invite', { p_channel: 'sms', p_contact: buildInviteContact('sms', contact, dialCode), p_first_name: name.trim() });
      const r = response.error ? { ok: false, error: 'send_failed' } : response.data as unknown as MemberInviteResult;
      if (!r?.ok) {
        const refusal = r ?? { ok: false, error: 'send_failed' };
        if (reminder) setToast(errorText(refusal, reminder.first_name ?? '')); else setResult(refusal);
        return;
      }
      if (targetChannel === 'sms') openInviteMessages(r.contact!, r.message!);
      else setToast(r.first_name ? say('emailedTo', { name: r.first_name }) : say('emailed'));
      analyticsEvents.track('invite_sent', { source, channel: targetChannel, is_reminder: !!r.is_reminder });
      if (!reminder) { setName(''); setContacts({ sms: '', email: '' }); setBlurred(false); }
      void refresh();
    } catch { const r = { ok: false, error: 'send_failed' }; if (reminder) setToast(errorText(r)); else setResult(r); }
    finally { sendLock.current = false; setBusy(false); }
  };
  const share = async () => {
    if (sendLock.current || gate('other') || !user) return;
    sendLock.current = true;
    try {
      const { data, error } = await supabase.rpc('create_generic_invite', { p_source: source });
      const r = data as unknown as { ok: boolean; share_url: string; share_message?: string };
      if (error || !r?.ok || !r.share_url) { setToast(say('errors.sendFailed')); return; }
      const shared = await shareInvite({ share_url: r.share_url, share_message: r.share_message ?? r.share_url, invitee_name: 'a friend' });
      if (shared) analyticsEvents.track('invite_sent', { source, channel: 'link', is_reminder: false });
    } catch { setToast(say('errors.sendFailed')); } finally { sendLock.current = false; }
  };
  const Icon = channel === 'sms' ? MessageCircle : Mail;
  const group = (joined: boolean) => {
    const rows = list.rows.filter(r => !!r.joined_at === joined);
    if (!rows.length) return null;
    return <section data-invite-group={joined ? 'joined' : 'invited'}><div className="mi-group"><span>{say(joined ? 'joined' : 'invited')}</span><span>{rows.length}</span></div>{rows.map((r, i) => {
      const display = r.joined_user?.display_name ?? r.first_name ?? r.contact_hint ?? '';
      const method = r.kind === 'link' || r.joined_via === 'link' ? say('yourLink') : say(r.channel === 'email' ? 'email' : 'text');
      return <div className={`mi-row ${i === 0 ? 'first' : ''}`} key={r.id} data-invite-row={r.id} onClick={joined && r.joined_user ? () => { onClose(); navigate(`/profile/${r.joined_user!.id}`); } : undefined} role={joined && r.joined_user ? 'button' : undefined} tabIndex={joined && r.joined_user ? 0 : undefined} onKeyDown={e => { if (joined && r.joined_user && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onClose(); navigate(`/profile/${r.joined_user.id}`); } }}>
        <div className="mi-avatar">{r.joined_user?.avatar_url ? <img src={r.joined_user.avatar_url} alt="" /> : display.split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase()}<span aria-hidden="true" className="mi-avatar-ring" /></div>
        <div className="mi-person"><b>{display}</b><span>{joined ? `${say('joined')} ${inviteRelative(r.joined_at)} · ${method}` : `${method} · ${say(r.last_reminded_at ? 'reminded' : 'sentLower')} ${inviteRelative(r.last_reminded_at ?? r.sent_at)}`}</span></div>
        {joined ? <span className="mi-joined"><Check size={13} />{say('joined')}</span> : r.next_remind_at && new Date(r.next_remind_at).getTime() > Date.now() ? <span className="mi-sent">{say('sent')}</span> : <button type="button" className="mi-pill" disabled={busy} onClick={() => void deliver(r)}>{say('remind')}</button>}
      </div>;
    })}</section>;
  };
  return <><BottomSheet open={open && !guest} onClose={onClose} zIndexBase={10000} topRadius={24} maxHeight="85dvh" ariaLabelledBy="invite-friends-title" dismissDisabled={busy} style={{ bottom: keyboard, height: focused && keyboard ? `calc(100dvh - ${keyboard}px - 60px)` : 'auto', maxHeight: keyboard ? `calc(100dvh - ${keyboard}px - 60px)` : '85dvh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#0A0A0C', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
    <div className="mi-sheet"><header className="mi-head"><div><h2 id="invite-friends-title">{say('title')}</h2>{empty && <p>{say('body')}</p>}</div><button type="button" className="mi-close" disabled={busy} onClick={onClose} aria-label="Close"><X size={14} strokeWidth={2.6} /></button></header>
      <div className="mi-scroll" onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false); }}>
        {empty && (loading || list.invited + list.joined > 0) && <div className="mi-stats">{(['invited', 'joined'] as const).map(k => <div key={k} data-invite-figure={k}><b data-loading={loading}>{loading ? '–' : list[k]}</b><span>{say(k)}</span></div>)}</div>}
        <div className="mi-segments">{(['sms', 'email'] as const).map(c => { const C = c === 'sms' ? MessageCircle : Mail; return <button type="button" key={c} aria-pressed={channel === c} disabled={busy} onClick={() => { setChannel(c); changed(); }}><C size={16} />{say(c === 'sms' ? 'text' : 'email')}</button>; })}</div>
        <label className="mi-label" htmlFor="mi-name">{say('firstName')}</label><div className="mi-field"><input id="mi-name" value={name} maxLength={40} autoCapitalize="words" placeholder={say('firstNamePlaceholder')} readOnly={busy} onChange={e => { setName(e.target.value); changed(); }} /></div>
        <label className="mi-label" htmlFor="mi-contact">{say(channel === 'sms' ? 'mobile' : 'email')}</label><div className={`mi-field ${blurred && contact && !valid ? 'bad' : ''}`}>{channel === 'sms' && <button type="button" className="mi-dial" data-invite-dial aria-label={say('countryButton', { country: dialCountry.name, code: dialCode })} disabled={busy} onClick={() => setPicking(true)}><span className="mi-dial-flag" aria-hidden="true">{isoFlag(dialIso)}</span><span>{dialCode}</span><ChevronDown size={14} strokeWidth={2.4} aria-hidden /></button>}<input id="mi-contact" value={contact} inputMode={channel === 'sms' ? 'tel' : 'email'} autoComplete={channel === 'sms' ? 'tel' : 'email'} autoCapitalize="none" placeholder={say(channel === 'sms' ? 'mobilePlaceholder' : 'emailPlaceholder')} readOnly={busy} onChange={e => typedContact(e.target.value)} onBlur={leftContact} aria-invalid={!!(blurred && contact && !valid)} /></div>
        {blurred && contact && !valid && <div className="mi-field-error" role="alert"><AlertCircle size={16} />{say(channel === 'sms' ? 'invalidMobile' : 'invalidEmail')}</div>}
        {valid && !result && <div className="mi-preview"><small>{say(channel === 'sms' ? 'theyGet' : 'emailPreview')}</small><p>{invitePreview(name, inviter)}</p></div>}
        {result && <div className={`mi-info ${failure === 'sendFailed' ? 'failure' : ''}`} role="alert">{failure === 'sendFailed' && <AlertCircle size={16} />}<span>{richError(result)}</span></div>}
        <button type="button" className="mi-send" data-invite-send disabled={busy || !valid || !!(failure && failure !== 'sendFailed')} onClick={() => void deliver()}>{busy && channel === 'email' ? <Loader2 size={18} className="animate-spin" /> : <Icon size={16} />}{busy && channel === 'email' ? say('sending') : failure === 'sendFailed' ? say('tryAgain') : say(channel === 'sms' ? 'openMessages' : 'sendInvite')}</button>
        {empty && <><div className="mi-share"><Link2 size={16} /><div><b>{say('shareTitle')}</b><small>{say('shareBody')}</small></div><button type="button" className="mi-pill" onClick={() => void share()}>{say('share')}</button></div>
          {loading ? <div data-invite-loading>{Array.from({ length: 4 }, (_, i) => <div className="mi-row mi-skeleton" key={i}><div className="mi-avatar" /><div className="mi-person"><i /><i /></div><i /></div>)}</div> : list.invited + list.joined === 0 ? <p className="mi-empty">{say('empty')}</p> : <>{group(true)}{group(false)}</>}
        </>}
      </div>{toast !== null && <div className="mi-toast" role="status">{toast}</div>}
    </div>
  </BottomSheet>
    {open && !guest && picking && <CountryCodeSheet open selectedIso={dialIso} onPick={pickCountry} onClose={() => setPicking(false)} />}
  </>;
}
export default InviteFriendsSheet;
