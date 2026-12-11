/** Brief 98: the owner-only disconnected glass prompt. The old illustrative chart is retired. */
import React from 'react';
import { useDeclineHandicapChip } from '@/lib/whs/useDeclineHandicapChip';
import { Button } from '@/components/ui/button';
import type { TFunction } from 'i18next';

/** @deprecated Data retained for the connected-display compatibility test only; never rendered by Brief 98. */
export const CONNECT_EXAMPLE = {
  index: 12.4,
  movements: [
    { key: 'short', delta: -0.8, direction: 'down', window: '90 days' },
    { key: 'long', delta: -2.1, direction: 'down', window: '12 months' },
  ],
  series: [13.2, 13.1, 13.0, 12.95, 12.92, 12.89, 12.88, 12.85, 12.82, 12.8, 12.77, 12.75, 12.76, 12.73, 12.7, 12.67, 12.64, 12.65, 12.62, 12.59, 12.56, 12.57, 12.54, 12.51, 12.53, 12.5, 12.47, 12.48, 12.45, 12.4].map((value, i, values) => ({ value, observed_at: new Date(Date.now() - (values.length - 1 - i) * 90 * 86400000 / (values.length - 1)).toISOString() })),
  rounds: [
    { id: 'example-1', date: '2026-01-01', gross_score: 86, value: 3.5, movement: 0, course_name: 'Sundridge Park' },
    { id: 'example-2', date: '2026-01-02', gross_score: 91, value: 5.4, movement: 0, course_name: 'The London Golf Club' },
    { id: 'example-3', date: '2026-01-03', gross_score: 84, value: -0.2, movement: -0.1, course_name: 'Sundridge Park' },
    { id: 'example-4', date: '2026-01-04', gross_score: 88, value: 0.8, movement: 0, course_name: 'Sundridge Park' },
    { id: 'example-5', date: '2026-01-05', gross_score: 90, value: 1.2, movement: 0, course_name: 'West Kent' },
  ],
} as const;
/** @deprecated Geometry export retained only so the pre-Brief-98 test module still compiles. */
export const EXAMPLE_DISPLAY_STYLE: React.CSSProperties = { opacity: 0.5, maxHeight: 205, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, #000 0, #000 58%, transparent 100%)', maskImage: 'linear-gradient(to bottom, #000 0, #000 58%, transparent 100%)' };

export const HeroConnectExample: React.FC<{ t: TFunction<'profile'>; onConnect?: () => void }> = ({ t, onConnect }) => {
  const decline = useDeclineHandicapChip();
  return (
  <div data-testid="hero-connect-panel" className="ov48-glass pf98-glass pf98-connect">
    <b className="pf98-connect-title">{t('hero.connectTitle', 'Connect your handicap')}</b>
    <p className="pf98-connect-copy">{t('hero.connectBody', 'Your index, your form and every round you play, synced from England Golf and the other unions.')}</p>
    <div className="pf98-connect-actions">
      <Button type="button" variant="ghost" className="pf98-connect-hide" aria-label="Hide this" onClick={() => void decline()}>Hide</Button>
      <Button type="button" className="pf98-connect-button" onClick={onConnect}>
        {t('hero.connectAction', 'Connect')}
      </Button>
    </div>
  </div>
  );
};
