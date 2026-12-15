/** Brief 77B: waiting-list confirmation. Reached only after a successful join or a tap on
 * a row already on the list. Leaving is one explicit link; nothing here re-joins or toggles.
 * Count tile shows only when get_handicap_waitlist_counts returns the country (server floor). */
import React from 'react';
import { useTranslation } from 'react-i18next';
import type { WhsCountry } from '@/lib/whs/whsCountries';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { HybridTiles } from '@/features/tourhub/components/overview-v3/OverviewHybridSections';
import { FooterBar, Stage } from './Primitives';
import { ConnectBand } from './ConnectBand';
import { useHandicapWaitlist } from './useHandicapWaitlist';
import { primaryCtaStyle } from './EmptyStateScreen';
import './connect-seat.css';

interface Props {
  country: WhsCountry;
  onChangeCountry: () => void;
  /** Done: closes the flow exactly as the intro's back does. */
  onDone?: () => void;
  /** Called after leave(country) is issued; returns to the country list. */
  onLeft?: () => void;
}

export const ComingSoonScreen: React.FC<Props> = ({ country, onChangeCountry, onDone, onLeft }) => {
  const { t } = useTranslation('handicap');
  const { user } = useSupabaseSession();
  const { counts, leave } = useHandicapWaitlist(user?.id);
  const n = counts[country.id];
  const tiles = [
    ...(n !== undefined ? [{ key: 'waiting', value: String(n), label: t('whsConnect.comingSoon.waitingFor', { country: country.name, defaultValue: `Waiting for ${country.name}` }) }] : []),
    { key: 'notified', value: t('whsConnect.comingSoon.notified', { defaultValue: 'Notified' }), label: t('whsConnect.comingSoon.notifiedLabel', { defaultValue: 'In-app and email' }) },
  ];
  return (
  <>
    <Stage style={{ padding: 0 }}>
      <ConnectBand
        lead={<div className="connect-tick" aria-hidden="true">{'\u2713'}</div>}
        kicker={country.body}
        title={t('whsConnect.comingSoon.title77', { defaultValue: 'You\u2019re on the list.' })}
        sub={t('whsConnect.comingSoon.sub77', { body: country.body, country: country.name, defaultValue: `${country.body} handicaps aren\u2019t available on clbhouz yet. If that changes, ${country.name} moves to Available now and we\u2019ll let you know.` })}
      />
      <div className="connect-coming-tiles" data-coming-tiles><HybridTiles cells={tiles} /></div>
      <p className="connect-note-left" style={{ marginTop: 14, paddingBottom: 28 }}>
        {t('whsConnect.comingSoon.alsoEngland', { defaultValue: 'Hold a handicap in England too, through a club or iGolf? You can connect that now.' })}
      </p>
    </Stage>

    <FooterBar style={{ padding: '16px 16px 8px', paddingBottom: 'calc(8px + max(env(safe-area-inset-bottom, 0px), 20px))' }}>
      <button type="button" style={primaryCtaStyle} onClick={onDone ?? onChangeCountry}>{t('whsConnect.comingSoon.done', { defaultValue: 'Done' })}</button>
      <button type="button" className="connect-ghost" onClick={onChangeCountry}>{t('whsConnect.comingSoon.another', { defaultValue: 'Choose another country' })}</button>
      <button type="button" className="connect-leave" data-waitlist-leave onClick={() => { leave(country); (onLeft ?? onChangeCountry)(); }}>
        {t('whsConnect.comingSoon.leave', { country: country.name, defaultValue: `Leave the ${country.name} list` })}
      </button>
    </FooterBar>
  </>
  );
};

export default ComingSoonScreen;
