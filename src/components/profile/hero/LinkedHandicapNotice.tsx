/** Brief 98: linked, waiting for the first sync. Provider naming stays canonical. */
import { useTranslation } from 'react-i18next';
import { bodyNameForProvider } from '@/lib/whs/whsCountries';

export function LinkedHandicapNotice({ provider }: { provider?: string | null }) {
  const { t } = useTranslation('profile');
  const body = bodyNameForProvider(provider);
  return (
    <div data-linked-handicap-notice="" className="ov48-glass pf98-glass pf98-linked">
      <b className="pf98-linked-title">{t('hero.linkedTitle', { provider: body, defaultValue: `${body} linked` })}</b>
      <p className="pf98-linked-copy">{t('hero.linkedWaiting', 'Your index and rounds arrive with the first sync, usually within a few minutes.')}</p>
    </div>
  );
}
