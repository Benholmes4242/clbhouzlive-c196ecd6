import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { ManagePageShell } from '@/components/manage/ManagePageShell';
import { TeamSubtitle } from '@/components/business/TeamSummary';
import { TeamActivityDays } from '@/components/business/TeamRolesActivity';
import { feedLines } from '@/components/business/teamFeed';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useBusinessTeamFeed } from '@/hooks/useBusinessTeamFeed';
import { useHideBottomNav } from '@/hooks/useBottomNavVisibility';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';

/** Brief 186 §1: "See all activity". The same read and the same line as the
 * Recent team activity card (useBusinessTeamFeed + feedLines + TeamActivityDays),
 * every line, no cap. Owners and admins only: the feed refuses everyone else,
 * so anyone else is sent back to the Team page once membership has settled. */

const P = 'business.team.activityPage';

export default function BusinessActivityPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('common');

  useHideBottomNav();

  const membership = useBusinessMembership(businessId);
  const { data: business } = useBusinessProfile(businessId);
  const { user } = useSupabaseSession();
  const canManage = !!membership.data?.canManage;
  const settled = !membership.isPending;
  const feed = useBusinessTeamFeed(businessId, canManage);

  useEffect(() => {
    if (businessId && settled && !canManage) navigate(`/business/${businessId}/team`, { replace: true });
  }, [businessId, settled, canManage, navigate]);

  if (!businessId) return null;

  const businessName = business?.name || '';
  const lines = feed.isSuccess ? feedLines(feed.data, user?.id) : [];
  const state = !settled || !canManage || feed.isPending ? 'loading' : feed.isError ? 'error' : lines.length ? 'ready' : 'empty';
  const now = new Date();

  return (
    <ManagePageShell title={t(`${P}.title`)} subtitle={business?.name ? <TeamSubtitle name={business.name} /> : undefined}>
      <main className="px-4 pb-0 max-w-lg mx-auto">
        <section className="team-list team-s4" data-team-activity-page={state}>
          {state === 'loading' && [0, 1, 2, 3, 4].map(i => (
            <div key={i} className={`team-s4-act${i === 0 ? ' team-s4-act--first' : ''}`} data-team-activity-skeleton>
              <div className="team-s4-tile" style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--team-hairline)' }} />
              <div className="team-s4-tx" style={{ alignSelf: 'center' }}><div className="team-summary-skeleton-bar" /></div>
            </div>
          ))}
          {state === 'error' && (
            <div className="team-list-error">
              <p className="team-list-error-title">{t(`${P}.loadFailed`)}</p>
              <p className="team-list-error-line">{t('business.team.sectionTwo.loadFailedLine')}</p>
              <Button variant="ghost" className="team-request-pill team-request-pill--approve team-list-retry" onClick={() => { void feed.refetch(); }}>{t('business.team.sectionTwo.retry')}</Button>
            </div>
          )}
          {state === 'empty' && <p className="team-s4-empty" data-team-activity-empty>{t(`${P}.empty`)}</p>}
          {/* Brief 187 §3: the feed returns the last 90 days only, so the card says so. */}
          {state === 'ready' && <div className="team-request-kicker" data-team-activity-kicker><span>{t('business.team.sectionFour.pageKicker')}</span><span className="team-list-window">{t('business.team.sectionFour.pageWindow')}</span></div>}
          {/* Brief 188 §6: the same day grouping as the Team page card, with no cap. */}
          {state === 'ready' && <TeamActivityDays lines={lines} businessName={businessName} now={now} />}
        </section>
      </main>
    </ManagePageShell>
  );
}
