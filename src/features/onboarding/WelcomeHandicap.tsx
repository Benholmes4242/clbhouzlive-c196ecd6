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
  /* Ben's ruling, 15 Dec 2026: this screen lists only what can be connected now. Every other
     country sits in the one plain sheet (CountryScreen), which owns joining the list. */
  const listToast = (c: WhsCountry) => toast.success(`\u2713 You\u2019re on the list for ${c.name}`);
  /* OB1.5: the one heading ("Sign in to {body}." / "Pulling your record.") is
     owned by Welcome above this embed; setupEmbedded strips the form's own
     StageHead and Stage sides and shows the syncing screen while connecting. */
  if (country) return <div className="welcome-connect" data-welcome-connect={country.id}><WhsConnectScreen key={country.id} layout="embedded" initialCountryId={country.id} completeOnSuccess hideChrome setupEmbedded onSyncingChange={onSyncingChange} onConnected={onConnected} /></div>;
  if (!waitlist.isSettled && !waitlist.isError) return <p role="status">{t('welcome.loading', { defaultValue: 'Loading…' })}</p>;
  if (waitlist.isError) return <Button variant="ghost" onClick={() => void waitlist.refetch()}>{t('welcome.retry', { defaultValue: 'Try again' })}</Button>;
  const live = WHS_COUNTRIES.filter(c => c.supported); const rest = WHS_COUNTRIES.filter(c => !c.supported);
  const row = (c: WhsCountry) => <Button variant="ghost" className="welcome-provider" key={c.id} aria-label={c.name} onClick={() => pick(c)}><span className="welcome-flag" data-welcome-flag><MiniFlag iso={c.iso} /></span><span className="welcome-provider-copy"><b>{c.name}</b><small>{c.body}</small></span><b className="welcome-provider-action">{t('welcome.connect', { defaultValue: 'Connect ›' })}</b></Button>;
  return <div className="welcome-list welcome-authorities"><div className="welcome-group-label">{t('welcome.connectNow', { defaultValue: 'Connect now' })}</div>{live.map(row)}{rest.length > 0 && <Button variant="ghost" className="welcome-provider" onClick={() => setSheet(true)}><span className="welcome-provider-copy"><b>{t('welcome.moreCountries', { count: rest.length, defaultValue: `${rest.length} more countries` })}</b><small>{rest.slice(0, 4).map(c => c.name).join(', ')}…</small></span><b>›</b></Button>}<Sheet open={sheet} onOpenChange={setSheet}><SheetContent side="bottom" className="welcome-country-sheet" data-welcome-country-sheet><CountryScreen inSheet onSelect={pick} onWaitlist={c => listToast(c)} /></SheetContent></Sheet></div>;
}
