/**
 * Brief 184 §5 — Business home: Manage. Exact match of the signed-off
 * your_businesses_mock. Not rendered for analysts; no badge dots anywhere.
 *
 * Rows: Edit profile (owner/admin/editor; "n of m done" from
 * profileCompleteness while something is missing), Your course(s) (exactly
 * when mayHaveClubAnalytics allows), Team (owner/admin only; member count from
 * useBusinessTeam, waiting count from useBusinessPendingRequestsCount kept live
 * by useBusinessAccessRequestsRealtime). The Team sub is absent until the team
 * read settles and when it fails. Insights and Reviews have no row here: "Full
 * insights" and the Reviews panel are their doors. Copy: common:business.home.manage.*.
 */
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ChevronRight, Flag, Pencil, Users } from 'lucide-react';
import { SECTION_EYEBROW } from '@/lib/tokens/type';
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import { useBusinessTeam } from '@/hooks/useBusinessTeam';
import { useBusinessPendingRequestsCount } from '@/hooks/useBusinessPendingRequestsCount';
import { useBusinessAccessRequestsRealtime } from '@/hooks/useBusinessAccessRequestsRealtime';
import { mayHaveClubAnalytics } from '@/features/business/clubAnalytics/useClubCourseLink';
import { courseNameWithinClub } from '@/features/courses/_shared/courseLabel';
import { formatNumber } from '@/i18n/format';
import { W } from './BusinessWeekCard';
import { profileCompleteness } from './doNext';

const SOFT = 'rgba(248,250,252,0.5)';

function Row({
  kind, first, icon: Icon, title, sub, hint, meta, onClick,
}: { kind: string; first: boolean; icon: LucideIcon; title: string; sub?: string; hint?: string; meta?: Record<string, number>; onClick: () => void }) {
  return (
    <button
      type="button"
      data-manage-row={kind}
      {...meta}
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%', minHeight: 56, padding: '10px 0',
        borderTop: first ? 0 : `1px solid ${W.hair}`, borderRight: 0, borderBottom: 0, borderLeft: 0,
        background: 'none', color: W.ink, textAlign: 'left',
      }}
    >
      <span style={{ color: W.mute, display: 'flex', flex: 'none' }}><Icon style={{ width: 17, height: 17 }} strokeWidth={1.9} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <b style={{ display: 'block', fontSize: 15, fontWeight: 600, color: W.ink }}>{title}</b>
        {sub && (
          <span data-manage-sub="" style={{ display: 'block', marginTop: 2, fontSize: 12, color: SOFT, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {sub}
          </span>
        )}
      </span>
      {hint && <span data-manage-hint="" style={{ flex: 'none', fontSize: 13, fontWeight: 600, color: W.mute, fontVariantNumeric: 'tabular-nums' }}>{hint}</span>}
      <span style={{ color: W.dim, display: 'flex', flex: 'none' }}><ChevronRight style={{ width: 16, height: 16 }} strokeWidth={1.9} /></span>
    </button>
  );
}

export function BusinessManageCard({ membership }: { membership: BusinessMembership }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { business, role } = membership;
  const manager = role === 'owner' || role === 'admin';
  const teamId = manager ? business.id : undefined;
  const teamQ = useBusinessTeam(teamId);
  const { data: waiting } = useBusinessPendingRequestsCount(teamId);
  useBusinessAccessRequestsRealtime(teamId);

  if (role === 'analyst') return null;

  const goto = (path: string) => navigate(`/business/${business.id}${path}`);
  const rows: ReactNode[] = [];
  const add = (kind: string, icon: LucideIcon, title: string, path: string, sub?: string, hint?: string, meta?: Record<string, number>) =>
    rows.push(<Row key={kind} kind={kind} first={rows.length === 0} icon={icon} title={title} sub={sub} hint={hint} meta={meta} onClick={() => goto(path)} />);

  const c = profileCompleteness(business);
  add('edit', Pencil, t('business.home.manage.edit', { defaultValue: 'Edit profile' }), '/edit',
    c.missing.length > 0 ? t('business.home.manage.editSub', { defaultValue: '{{done}} of {{total}} done', done: c.done, total: c.total }) : undefined,
    undefined, { 'data-done': c.done, 'data-total': c.total });

  if (mayHaveClubAnalytics(business.category, business.is_verified, business.club_id)) {
    const courses = membership.clubCourses ?? [];
    if (courses.length > 1) {
      add('courses', Flag, t('business.home.manage.courses', { defaultValue: 'Your courses' }), '/course',
        courses.map((x) => courseNameWithinClub(x.name)).join(' · '), formatNumber(courses.length));
    } else {
      add('courses', Flag, t('business.home.manage.course', { defaultValue: 'Your course' }), '/course');
    }
  }

  if (manager) {
    let sub: string | undefined;
    let meta: Record<string, number> | undefined;
    const members = teamQ.isPending || teamQ.isError ? undefined : teamQ.data?.length;
    if (members != null && members > 0) {
      sub = members === 1
        ? t('business.home.manage.teamJustYou', { defaultValue: 'Just you' })
        : t('business.home.manage.teamPeople', { defaultValue: '{{value}} people', count: members, value: formatNumber(members) });
      const p = waiting ?? 0;
      meta = { 'data-members': members, 'data-waiting': p };
      if (p > 0) sub += ' · ' + t('business.home.manage.teamWaiting', { defaultValue: '{{value}} waiting to join', count: p, value: formatNumber(p) });
    }
    add('team', Users, t('business.home.manage.team', { defaultValue: 'Team' }), '/team', sub, undefined, meta);
  }

  return (
    <div data-business-manage="">
      <div style={{ ...SECTION_EYEBROW, color: W.mute, margin: '22px 16px 0' }}>
        {t('business.home.manage.kicker', { defaultValue: 'Manage' })}
      </div>
      <section style={{ margin: '10px 16px 0', background: W.card, border: `1px solid ${W.line}`, borderRadius: 18, padding: '0 16px' }}>
        {rows}
      </section>
    </div>
  );
}
