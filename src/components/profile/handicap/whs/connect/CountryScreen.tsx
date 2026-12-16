import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, ChevronRight } from 'lucide-react';
import { WHS_COUNTRIES, type WhsCountry } from '@/lib/whs/whsCountries';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { Collapsible, Stage } from './Primitives';
import { ConnectBand } from './ConnectBand';
import MiniFlag from './MiniFlag';
import { useHandicapWaitlist } from './useHandicapWaitlist';
import './connect-seat.css';

/** Brief 77B: eyebrow-only head (mock .sh). HybridHead always renders a title row, which
 * pushes the right note onto its own line, so these title-less heads draw the mock directly. */
export const EyebrowHead: React.FC<{ eyebrow: string; note?: string }> = ({ eyebrow, note }) => (
  <div className="connect-eyebrow-head" data-hero-head-eyebrow-only>
    <div data-eyebrow="canon-section-head">{eyebrow}</div>
    {note ? <div className="connect-eyebrow-note">{note}</div> : null}
  </div>
);

interface Props {
  onSelect: (country: WhsCountry) => void;
  /** Brief 77B: open the waiting-list confirmation for a country already joined (or just joined). */
  onWaitlist?: (country: WhsCountry, justJoined: boolean) => void;
  /** First sign-in's narrower sheet keeps full body names and leaves the apps
   * line to the full-page list, where it fits without truncation. */
  inSheet?: boolean;
}

/**
 * STAGE 2 - COUNTRY (Brief 77B). WHS_COUNTRIES and the selection logic are unchanged.
 * Available federations are the one card and the ONLY path to onSelect. Every other
 * country joins the waiting list one-way: a successful join (or a tap on a row
 * already on the list) opens the confirmation; a row tap never leaves the list.
 * A tap before the session resolves waits for it, then joins.
 */
export const CountryScreen: React.FC<Props> = ({ onSelect, onWaitlist, inSheet = false }) => {
  const { t } = useTranslation('handicap');
  const { user } = useSupabaseSession();
  const userId = user?.id;
  const { joined, join, joinError } = useHandicapWaitlist(userId);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState<WhsCountry | null>(null);
  const [inFlight, setInFlight] = useState<string | null>(null);

  const runJoin = React.useCallback(async (c: WhsCountry) => {
    setInFlight(c.id);
    const ok = await join(c);
    setInFlight(null);
    if (ok) onWaitlist?.(c, true);
  }, [join, onWaitlist]);

  React.useEffect(() => {
    if (!pending || !userId) return;
    const c = pending;
    setPending(null);
    void runJoin(c);
  }, [pending, userId, runJoin]);

  const tapRow = (c: WhsCountry) => {
    if (inFlight) return;
    if (joined.has(c.id)) { onWaitlist?.(c, false); return; }
    if (!userId) { setPending(c); return; }
    void runJoin(c);
  };

  const { live, notYet, empty } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (c: WhsCountry) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.body.toLowerCase().includes(q) ||
      c.pickerBody?.toLowerCase().includes(q);
    const filtered = WHS_COUNTRIES.filter(match);
    /* Catalogue order only: no country is listed ahead of another (Ben's ruling, 15 Dec 2026). */
    const unsupported = filtered.filter((c) => !c.supported);
    return {
      live: filtered.filter((c) => c.supported),
      notYet: unsupported,
      empty: filtered.length === 0,
    };
  }, [query]);

  const renderRow = (c: WhsCountry) => {
    const isJoined = joined.has(c.id) || inFlight === c.id || pending?.id === c.id;
    const failed = joinError === c.id && !isJoined;
    return (
      <button key={c.id} type="button" className="connect-country-row" data-country-row={c.id} aria-pressed={isJoined} onClick={() => tapRow(c)}>
        <MiniFlag iso={c.iso} />
        <div className="connect-country-copy">
          <b>{c.name}</b>
          <span>{c.body}</span>
          {failed ? <em data-join-error>{t('whsConnect.country.joinError', { defaultValue: "Couldn't add you. Tap to try again." })}</em> : null}
        </div>
        {isJoined
          ? <span className="connect-country-on" data-waitlist-pill="on">{t('whsConnect.country.onList', { defaultValue: 'On the list \u2713' })}</span>
          : <span className="connect-country-join" data-waitlist-pill="join">{t('whsConnect.country.joinList', { defaultValue: 'Join list' })}</span>}
      </button>
    );
  };

  return (
    <Stage style={{ padding: 0 }}>
      <ConnectBand
        kicker={t('whsConnect.steps.country')}
        title={t('whsConnect.country.title77', { defaultValue: 'Who holds your handicap?' })}
        sub={t('whsConnect.country.sub77', { defaultValue: 'Pick the body that issued yours. Where it\u2019s available, you sign in with your own account there and we read your record.' })}
      />

      {live.length > 0 ? (
        <section data-country-open>
          <EyebrowHead eyebrow={t('whsConnect.country.openNow', { defaultValue: 'Available now' })} />
          {live.map((c) => (
            <button key={c.id} type="button" className="ov48-card connect-country-live" data-country-live={c.id} onClick={() => onSelect(c)}>
              <div className="connect-country-live-top">
                <MiniFlag iso={c.iso} />
                <div className="connect-country-copy">
                  <b className="connect-country-live-name">{c.body}</b>
                  {!inSheet ? <span className="connect-country-live-kicker">{c.pickerBody ?? c.body}</span> : null}
                </div>
                <ChevronRight size={22} color="rgba(248,250,252,.55)" strokeWidth={2.2} />
              </div>
              <div className="connect-country-split" data-country-who>
                <div><b>{t('whsConnect.country.whoClub', { defaultValue: `Member of a club in ${c.name}` })}</b><span>{t('whsConnect.country.whoClubSub', { defaultValue: `Your ${c.body} handicap` })}</span></div>
                <div><b>{t('whsConnect.country.whoNoClub', { defaultValue: `No club, playing in ${c.name}` })}</b><span>{t('whsConnect.country.whoNoClubSub', { defaultValue: 'iGolf or iPlay' })}</span></div>
              </div>
            </button>
          ))}
        </section>
      ) : null}

      {notYet.length > 0 ? (
        <section data-country-not-yet>
          <EyebrowHead eyebrow={t('whsConnect.country.notYet', { defaultValue: 'Not available yet' })} note={t('whsConnect.country.countryCount', { n: notYet.length, defaultValue: `${notYet.length} countries` })} />
          <p className="connect-note-left">{t('whsConnect.country.notYetNote', { defaultValue: "Held anywhere else? It isn\u2019t available on clbhouz yet. Join its list and we\u2019ll tell you if that changes." })}</p>
        </section>
      ) : null}

      <div className="connect-country-search">
        <Search size={15} color="rgba(248,250,252,.55)" strokeWidth={2.4} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search countries" aria-label="Search countries" />
      </div>

      {empty ? (
        <div className="connect-note-left" style={{ marginTop: 14 }}>
          Nothing by that name. Countries and governing bodies both match, so try either.
        </div>
      ) : null}

      {notYet.length > 0 ? (
        <div style={{ paddingBottom: 28 }}>
          <Collapsible
            threshold={5}
            collapsedCount={5}
            showAllLabel={`Show all ${notYet.length}`}
            showFewerLabel="Show fewer"
            wrap={(rows) => <div className="ov48-card connect-country-list">{rows}</div>}
            actionRowStyle={{ padding: '12px 20px 0', display: 'flex', justifyContent: 'flex-end' }}
          >
            {notYet.map((c) => renderRow(c))}
          </Collapsible>
        </div>
      ) : null}
    </Stage>
  );
};

export default CountryScreen;
