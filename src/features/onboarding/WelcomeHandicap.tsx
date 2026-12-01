import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { WHS_COUNTRIES, getCountryById, type WhsCountry } from '@/lib/whs/whsCountries';
import { useHandicapWaitlist } from '@/components/profile/handicap/whs/connect/useHandicapWaitlist';
import MiniFlag from '@/components/profile/handicap/whs/connect/MiniFlag';
import CountryScreen from '@/components/profile/handicap/whs/connect/CountryScreen';
import WhsConnectScreen from '@/components/profile/handicap/whs/WhsConnectScreen';

/** OB1 embeds the canonical controller straight at credentials (OB1.2: no
 * intro, country list or connect chrome). The open body is owned by the host
 * as a history entry, so the in-flow back button and iOS edge-swipe both pop
 * back to screen 4 instead of leaving /welcome. Provider errors, credential
 * safety and WHS analytics stay owned by WhsConnectScreen. */
export function WelcomeHandicap({ userId, connectCountryId, onOpenConnect, onConnected, onSyncingChange }: { userId: string; connectCountryId: string | null; onOpenConnect: (country: WhsCountry) => void; onConnected: () => void; onSyncingChange?: (syncing: boolean) => void }) {
  const { t } = useTranslation('auth'); const waitlist = useHandicapWaitlist(userId); const [sheet, setSheet] = useState(false);
  const country = connectCountryId ? getCountryById(connectCountryId) : null;
  const pick = (c: WhsCountry) => { if (!c.supported) return; setSheet(false); onOpenConnect(c); };
  /* Brief 77 ruling 7: onboarding follows the main flow — a row tap joins one-way
     (never leave()), a joined row re-shows the toast, a failed join shows the inline retry. */
  const listToast = (c: WhsCountry) => toast.success(`\u2713 You\u2019re on the list for ${c.name}`);
  const tapWaitlist = async (c: WhsCountry) => {
    if (waitlist.joined.has(c.id)) { listToast(c); return; }
    if (await waitlist.join(c)) listToast(c);
  };
  /* OB1.5: the one heading ("Sign in to {body}." / "Pulling your record.") is
     owned by Welcome above this embed; setupEmbedded strips the form's own
     StageHead and Stage sides and shows the syncing screen while connecting. */
  if (country) return <div className="welcome-connect" data-welcome-connect={country.id}><WhsConnectScreen key={country.id} layout="embedded" initialCountryId={country.id} completeOnSuccess hideChrome setupEmbedded onSyncingChange={onSyncingChange} onConnected={onConnected} /></div>;
  if (!waitlist.isSettled && !waitlist.isError) return <p role="status">{t('welcome.loading', { defaultValue: 'Loading…' })}</p>;
  if (waitlist.isError) return <Button variant="ghost" onClick={() => void waitlist.refetch()}>{t('welcome.retry', { defaultValue: 'Try again' })}</Button>;
  const live = WHS_COUNTRIES.filter(c => c.supported); const agreed = WHS_COUNTRIES.filter(c => !c.supported && c.comingSoon); const rest = WHS_COUNTRIES.filter(c => !c.supported && !c.comingSoon);
  const row = (c: WhsCountry) => <Button variant="ghost" className="welcome-provider" key={c.id} aria-label={c.name} aria-pressed={!c.supported ? waitlist.joined.has(c.id) : undefined} onClick={() => c.supported ? pick(c) : void tapWaitlist(c)}><span className="welcome-flag" data-welcome-flag><MiniFlag iso={c.iso} /></span><span className="welcome-provider-copy"><b>{c.name}</b><small>{c.body}</small>{waitlist.joinError === c.id && !waitlist.joined.has(c.id) ? <em data-join-error>{t('welcome.joinError', { defaultValue: "Couldn't add you. Tap to try again." })}</em> : null}</span>{c.supported ? <b className="welcome-provider-action">{t('welcome.connect', { defaultValue: 'Connect ›' })}</b> : <span className="welcome-provider-badge">{t(waitlist.joined.has(c.id) ? 'welcome.waitlistJoined' : 'welcome.comingSoon', { defaultValue: waitlist.joined.has(c.id) ? 'On the list' : 'Coming soon' })}{waitlist.counts[c.id] != null && <small>{t('welcome.waiting', { count: waitlist.counts[c.id], defaultValue: `${waitlist.counts[c.id]} waiting` })}</small>}</span>}</Button>;
  return <div className="welcome-list welcome-authorities"><div className="welcome-group-label">{t('welcome.connectNow', { defaultValue: 'Connect now' })}</div>{live.map(row)}{agreed.length > 0 && <div className="welcome-group-label">{t('welcome.partnership', { defaultValue: 'Partnership agreed' })}</div>}{agreed.map(row)}{rest.length > 0 && <Button variant="ghost" className="welcome-provider" onClick={() => setSheet(true)}><span className="welcome-provider-copy"><b>{t('welcome.moreCountries', { count: rest.length, defaultValue: `${rest.length} more countries` })}</b><small>{rest.slice(0, 4).map(c => c.name).join(', ')}…</small></span><b>›</b></Button>}<Sheet open={sheet} onOpenChange={setSheet}><SheetContent side="bottom" className="welcome-country-sheet" data-welcome-country-sheet><CountryScreen onSelect={pick} onWaitlist={c => listToast(c)} /></SheetContent></Sheet></div>;
}
