import { useTranslation } from 'react-i18next';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BusinessMember, BusinessRole } from '@/hooks/useBusinessTeam';
import { useBusinessTeamActivity } from '@/hooks/useBusinessTeamActivity';
import { teamInitials } from './teamSummary';
import { memberFirstName } from './teamList';
import { overviewFigures, profileLine, workRows } from './teamOverview';

/** Brief 188 §1: "Your team". People, the team's last 30 days and who is shown on
 * the profile, then who is doing the work. Figures come from the team read and the
 * same get_business_team_activity read the People list uses (one shared query), so
 * the card and the rows under it cannot disagree. When that read fails the two
 * activity figures are a dim dash and the bars are not drawn: nothing is invented. */

const O = 'business.team.overview';

interface Props {
  businessId: string; businessName: string; team: BusinessMember[];
  viewerRole: BusinessRole | null | undefined; viewerId: string | null | undefined;
  hasClub: boolean; loading: boolean; failed: boolean; onRetry: () => void;
  /** False while the viewer's membership is still being read. */
  membershipSettled: boolean;
}

export function TeamOverviewCard({ businessId, businessName, team, viewerRole, viewerId, hasClub, loading, failed, onRetry, membershipSettled }: Props) {
  const { t } = useTranslation('common');
  const activity = useBusinessTeamActivity(businessId, !!viewerRole);
  const kicker = <div className="team-request-kicker"><span>{t(`${O}.kicker`)}</span><span className="team-list-window">{t(`${O}.window`)}</span></div>;

  if (failed) return <section className="team-list team-ov" data-team-overview="error">
    {kicker}
    <div className="team-list-error">
      <p className="team-list-error-title">{t('business.team.sectionTwo.loadFailed')}</p>
      <p className="team-list-error-line">{t('business.team.sectionTwo.loadFailedLine')}</p>
      <Button variant="ghost" className="team-request-pill team-request-pill--approve team-list-retry" onClick={onRetry}>{t('business.team.sectionTwo.retry')}</Button>
    </div>
  </section>;

  const waiting = loading || !membershipSettled || (!!viewerRole && activity.isPending);
  const labels: ('people' | 'posts' | 'replies')[] = waiting || hasClub ? ['people', 'posts', 'replies'] : ['people', 'posts'];

  if (waiting) return <section className="team-list team-ov" data-team-overview="loading" aria-busy="true">
    {kicker}
    <div className="team-ov-figs">
      {labels.map(l => <div key={l}><div className="team-ov-lab">{t(`${O}.${l}`)}</div><i className="team-ov-sk team-ov-sk--val" data-team-overview-skeleton /></div>)}
    </div>
    <i className="team-ov-sk team-ov-sk--line" data-team-overview-skeleton />
  </section>;

  const rows = activity.isSuccess ? activity.data : null;
  const figures = overviewFigures(team, rows ?? [], hasClub);
  const value = (key: 'people' | 'posts' | 'replies') => key === 'people' ? figures.people : rows ? figures[key] : null;
  const line = profileLine(team);
  const work = rows && team.length >= 2 ? workRows(team, rows) : null;
  const max = work ? Math.max(0, ...work.map(r => r.value)) : 0;
  const active = work ? work.filter(r => r.value > 0) : [];
  const only = active.length === 1 ? active[0] : null;
  const isSelf = (m: BusinessMember) => !!viewerId && m.user_profile_id === viewerId;

  return <section className="team-list team-ov" data-team-overview="ready">
    {kicker}
    <div className="team-ov-figs">
      {labels.map(l => {
        const v = value(l);
        return <div key={l} data-team-figure={l}>
          <div className="team-ov-lab">{t(`${O}.${l}`)}</div>
          <div className={v === null ? 'team-ov-val team-ov-val--absent' : 'team-ov-val'} data-team-figure-value>{v === null ? '–' : v}</div>
        </div>;
      })}
    </div>
    <div className="team-ov-profile" data-team-profile-line={line.key}>
      <Eye size={17} strokeWidth={1.9} aria-hidden="true" />
      <span>{line.key === 'shown' ? t(`${O}.shown`, { n: line.n, total: line.total }) : t(`${O}.${line.key}`)}</span>
    </div>
    {work && <div className="team-ov-work" data-team-work>
      <div className="team-ov-lab">{t(`${O}.work`)}</div>
      {max === 0 ? <p className="team-ov-note" data-team-work-quiet>{t(`${O}.quiet`, { business: businessName })}</p> : <>
        {work.map(r => {
          const full = r.member.user_profile?.display_name || r.member.user_profile?.username || '';
          const url = r.member.user_profile?.profile_photo_url;
          return <div key={r.member.id} className="team-ov-wrow" data-team-work-row={r.member.user_profile_id}>
            <div className="team-ov-wav">{url ? <img src={url} alt="" /> : teamInitials(full)}</div>
            <span className="team-ov-wname" data-team-work-name>{isSelf(r.member) ? t('business.team.sectionTwo.you') : memberFirstName(r.member)}</span>
            <div className="team-ov-bar"><i data-team-work-bar style={{ width: `${max > 0 ? Math.round((r.value / max) * 100) : 0}%` }} /></div>
            <span className="team-ov-wcount" data-team-work-count>{r.value}</span>
          </div>;
        })}
        {only && <p className="team-ov-note" data-team-work-note>{t(`${O}.${only.replies > 0 ? 'noteBoth' : 'notePosts'}${isSelf(only.member) ? 'Self' : 'Other'}`, { count: only.value, first: memberFirstName(only.member) })}</p>}
      </>}
    </div>}
  </section>;
}
