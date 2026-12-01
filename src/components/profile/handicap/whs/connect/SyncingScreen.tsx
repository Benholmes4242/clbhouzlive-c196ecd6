import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Stage } from './Primitives';
import { ConnectBand } from './ConnectBand';
import { EyebrowHead } from './CountryScreen';
import './connect-seat.css';

/**
 * STAGE 4 - SYNCING. NO PROGRESS RING, NO FIGURE.
 *
 * connect-whs is ONE synchronous call that returns only when the import is
 * finished - it streams nothing back, and the connection row (and therefore
 * whs_imported_counts) does not exist until it resolves. So there is NO real
 * rounds-so-far figure, and a fabricated one on this screen would be the worst
 * possible place for one. There is therefore no figure slot at all.
 *
 * THE STEP TIMER IS COSMETIC AND ONE-WAY. It advances through the steps once,
 * on widening delays, then holds on the last step until the screen unmounts.
 * It never wraps, resets or decreases. We cannot know which step the server
 * has reached, so marks are white, never green. THE SCREEN ENDS WHEN
 * callConnectWhs RESOLVES, never on the timer.
 */
const STEP_KEYS = ['step1', 'step2', 'step3', 'step4'] as const;
/** Delay before advancing to step 2, 3 and 4. */
const STEP_DELAYS_MS = [1500, 4000, 9000] as const;
const LAST = STEP_KEYS.length - 1;


export const SyncingScreen: React.FC<{
  /** OB1.5: embedded in /welcome setup. No StageHead (the host owns the one
   *  heading) and the Stage drops its 24px sides; the steps start 36px below
   *  the host's sub-line. Passed only by WelcomeHandicap's host. */
  setupEmbedded?: boolean;
}> = ({ setupEmbedded = false }) => {
  const { t } = useTranslation('handicap');
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const ids: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;
    STEP_DELAYS_MS.forEach((delay, i) => {
      elapsed += delay;
      const target = Math.min(i + 1, LAST);
      ids.push(setTimeout(() => setCurrent((p) => Math.max(p, target)), elapsed));
    });
    return () => ids.forEach(clearTimeout);
  }, []);

  /* Brief 77C: band + eyebrow head + one card of four 52px rows; no figure anywhere. */
  return (
    <Stage style={setupEmbedded ? { padding: '10px 0 0', background: 'transparent', border: 'none' } : { padding: 0 }}>
      {!setupEmbedded && (
        <ConnectBand
          kicker={t('whsConnect.steps.sync')}
          title={t('whsConnect.sync.headline')}
          sub={t('whsConnect.sync.sub')}
        />
      )}
      <section data-connect-steps style={{ paddingBottom: 28 }}>
        <EyebrowHead eyebrow={t('whsConnect.sync.eyebrow', { defaultValue: 'What we\u2019re building' })} />
        <div className="ov48-card connect-steps-card" style={setupEmbedded ? { margin: 0 } : undefined}>
          {STEP_KEYS.map((key, i) => {
            const state = i < current ? 'done' : i === current ? 'current' : 'todo';
            return (
              <div key={key} className="connect-step" data-step-state={state}>
                <span className="connect-step-dot" aria-hidden="true">
                  {state === 'done' ? <Check size={12} strokeWidth={3.4} /> : null}
                </span>
                <span>{t(`whsConnect.sync.${key}`)}</span>
              </div>
            );
          })}
        </div>
        <p className="connect-steps-note" style={setupEmbedded ? { marginLeft: 0 } : undefined}>
          {t('whsConnect.sync.orderNote', { defaultValue: 'The ticks show the order of the work, not how far along it is.' })}
        </p>
      </section>
    </Stage>
  );
};

export default SyncingScreen;
