/** Shared owner-only linked/no-index notice; index figures stay with their
 * existing displays. Provider naming and management destination are canonical. */
// Brief 98 glass is opt-in; the frozen Rounds notice retains its legacy default.
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import { bodyNameForProvider } from '@/lib/whs/whsCountries';

export function LinkedHandicapNotice({ provider, appearance = 'legacy' }: { provider?: string | null; appearance?: 'legacy' | 'glass' }) {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const body = bodyNameForProvider(provider);
  if (appearance === 'glass') return (
    <div data-linked-handicap-notice="" className="ov48-glass pf98-glass pf98-linked">
      <b className="pf98-linked-title">{t('hero.linkedTitle', { provider: body, defaultValue: `${body} linked` })}</b>
      <p className="pf98-linked-copy">{t('hero.linkedWaiting', 'Your index and rounds arrive with the first sync, usually within a few minutes.')}</p>
      <button type="button" className="pf98-linked-manage" onClick={() => navigate('/manage/handicap')}>
        {t('hero.linkedManage', { provider: body, defaultValue: `${body} ›` })}
      </button>
    </div>
  );
  return <div data-linked-handicap-notice="" style={{ marginTop: 14 }}>
    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: A.MUTE }}>
      {t('hero.linkedNoIndex', { provider: body, defaultValue: `You're connected. Your rounds will start arriving once ${body} gives you an official handicap.` })}
      <br />
      {t('hero.linkedNoIndexNext', { defaultValue: "Not got one yet? Keep submitting scores and they'll show here soon after it arrives." })}
    </p>
    <Button variant="ghost" className="h-auto rounded-none p-0" onClick={() => navigate('/manage/handicap')} style={{ marginTop: 11, padding: 0, border: 0, background: 'transparent', fontFamily: SANS, fontSize: 13, fontWeight: 700, color: A.INK }}>
      {t('hero.linkedManage', { provider: body, defaultValue: `${body} ›` })}
    </Button>
  </div>;
}