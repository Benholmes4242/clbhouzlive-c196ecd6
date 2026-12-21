/**
 * The team invite link, opened on the web. See features/business-invite/
 * inviteJourney.ts for the whole journey.
 *
 * WHY THIS IS NOT THE DOWNLOAD GATE. The invite email links to the accept
 * screen, which lives in the app. On the web that path used to fall through to
 * the public homepage, which said nothing about the invite and dropped it.
 * This page says who invited the visitor to which business, and what to do.
 *
 * WHAT KEEPS THE INVITE. Nothing on this page has to survive: the invite was
 * sent to an email address, and the app finds it again once the visitor has an
 * account with that address. So the instruction to use that address is the
 * part that matters, and it is never dressed down.
 *
 * It reads only business-invite-context (business, inviter, role, state). It
 * holds no session, accepts nothing and never prints an email address. When
 * the read fails it still says what to do, without the names.
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import wordmark from '@/assets/clbhouz-wordmark.png.asset.json';
import { PAGE_CANVAS } from '@/lib/tokens/surfaces';
import { FALLBACK_PLAY_URL, FALLBACK_STORE_URL, fetchStoreLinks } from '@/lib/storeLinks';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { tokenFromSearch } from '@/features/business-invite/inviteJourney';

const INK = '#FFFFFF';
const BODY = 'rgba(255,255,255,0.66)';
const MUTE = 'rgba(255,255,255,0.42)';
const HAIR = 'rgba(255,255,255,0.10)';
const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif';
const MARK = '/lovable-uploads/29e83040-b5c5-48e4-84d7-3f99640e4a80.png';
const LABEL: React.CSSProperties = { fontSize: 8.5, fontWeight: 700, letterSpacing: '0.17em', textTransform: 'uppercase' };
const ROLE_LABELS: Record<string, string> = { owner: 'Owner', admin: 'Admin', editor: 'Editor', analyst: 'Analyst' };

interface InviteContext {
  found: boolean;
  state?: 'open' | 'expired' | 'closed';
  business_name?: string | null;
  business_logo_url?: string | null;
  inviter_name?: string | null;
  role?: string;
}

const BusinessInviteLanding: React.FC = () => {
  const { search } = useLocation();
  const { t } = useTranslation('common');
  const token = tokenFromSearch(search);
  const say = (key: string, text: string) => t(`teamInviteLanding.${key}`, { defaultValue: text });

  const { data: ctx, isLoading } = useQuery<InviteContext | null>({
    queryKey: ['business-invite-context', token],
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('business-invite-context', { body: { token } });
      if (error) return null;
      return (data as InviteContext) ?? null;
    },
  });
  const { data: links } = useQuery({ queryKey: ['store-links'], queryFn: fetchStoreLinks, staleTime: 60 * 60 * 1000, retry: 1 });
  const appStore = links?.appStore ?? FALLBACK_STORE_URL;
  const play = links?.play ?? FALLBACK_PLAY_URL;

  // Gone: the link carries no usable invite, or the server says it is used up.
  const gone = !token || (!!ctx && (!ctx.found || ctx.state !== 'open'));
  const business = ctx?.found ? ctx.business_name?.trim() || null : null;
  const inviter = ctx?.found ? ctx.inviter_name?.trim() || null : null;
  const role = ctx?.found && ctx.role ? ROLE_LABELS[ctx.role] ?? null : null;

  let head: string;
  let sub: string;
  if (gone) {
    head = say('goneHead', 'This invite is no longer open.');
    sub = business
      ? say('goneSubNamed', `Ask ${business} to send you a new one.`)
      : say('goneSub', 'Ask whoever invited you to send a new one.');
  } else {
    head = inviter && business ? say('head', `${inviter} invited you to join ${business} on clbhouz.`)
      : business ? say('headBusiness', `You're invited to join ${business} on clbhouz.`)
      : say('headPlain', "You're invited to join a team on clbhouz.");
    sub = role ? say('subRole', `You would join the team as ${role}.`) : say('sub', 'Team invites are accepted in the clbhouz app.');
  }
  const steps = [
    say('step1', 'Get the clbhouz app.'),
    say('step2', 'Create your account with the email address this invite was sent to.'),
    say('step3', 'Your invite will be waiting when you open the app. Accept it there.'),
  ];
  const badge = (store: 'app_store' | 'play_store') => {
    const apple = store === 'app_store';
    const label = t(apple ? 'gate.appStore' : 'gate.googlePlay', { defaultValue: apple ? 'Download clbhouz on the App Store' : 'Get clbhouz on Google Play' });
    return (
      <a key={store} href={apple ? appStore : play} aria-label={label}
        onClick={() => { void analyticsEvents.track('store_link_tapped', { surface: 'team_invite', store }); }}
        style={{ display: 'block', lineHeight: 0 }}>
        <img src={apple ? '/brand/apple-app-store-badge.svg' : '/brand/google-play-badge.svg'} alt={label} style={{ display: 'block', height: 52, width: 'auto' }} draggable={false} />
      </a>
    );
  };

  return (
    <div data-team-invite-landing style={{ position: 'fixed', inset: 0, zIndex: 2147483000, overflowY: 'auto', background: PAGE_CANVAS, fontFamily: SANS, WebkitFontSmoothing: 'antialiased' }}>
      <div style={{ minHeight: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'space-between', justifyItems: 'center', maxWidth: 440, margin: '0 auto', padding: '48px 24px calc(env(safe-area-inset-bottom, 0px) + 40px)', textAlign: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <img src={MARK} alt="" width={72} height={72} style={{ display: 'block', width: 72, height: 72 }} draggable={false} />
          <img src={wordmark.url} alt="clbhouz" style={{ display: 'block', marginTop: 18, height: 26, width: 'auto', filter: 'invert(1)' }} draggable={false} />
        </div>

        {token && isLoading ? <div aria-busy="true" style={{ minHeight: 240 }} /> : (
          <div style={{ width: '100%', padding: '40px 0' }}>
            <h1 data-invite-head style={{ margin: 0, fontSize: 28, fontWeight: 700, lineHeight: 1.14, color: INK, overflowWrap: 'anywhere' }}>{head}</h1>
            <p style={{ margin: '14px 0 0', fontSize: 15, lineHeight: 1.52, color: BODY }}>{sub}</p>
            {!gone && (
              <ol data-invite-steps style={{ listStyle: 'none', margin: '28px 0 0', padding: 0, textAlign: 'left', borderTop: `0.5px solid ${HAIR}` }}>
                {steps.map((s, i) => (
                  <li key={s} style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: `0.5px solid ${HAIR}`, fontSize: 15, lineHeight: 1.45, color: INK }}>
                    <span style={{ flex: 'none', width: 18, color: MUTE, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{i + 1}</span>
                    <span style={{ minWidth: 0 }}>{s}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {!gone && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>{badge('app_store')}{badge('play_store')}</div>
              <p style={{ margin: '18px 0 0', fontSize: 13, lineHeight: 1.5, color: BODY }}>
                {say('already', 'Already on clbhouz? Open the app. The invite is waiting there.')}
              </p>
            </>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 28 }}>
            <Link to="/terms" style={{ ...LABEL, color: MUTE, textDecoration: 'none' }}>{t('gate.terms', { defaultValue: 'Terms' })}</Link>
            <Link to="/privacy" style={{ ...LABEL, color: MUTE, textDecoration: 'none' }}>{t('gate.privacy', { defaultValue: 'Privacy' })}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessInviteLanding;
