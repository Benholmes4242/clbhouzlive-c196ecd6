import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { Skeleton } from '@/components/ui/skeleton';
import { A, Panel, LABEL } from '@/features/courses/components/holes/analytical/tokens';
import { SHEET_CARD, SHEET_CARD_EDGE } from '@/lib/tokens/surfaces';

/** Brief 137: this tab renders only inside sheets, so its panels are sheet cards. */
const ON_SHEET: React.CSSProperties = { background: SHEET_CARD, border: `1px solid ${SHEET_CARD_EDGE}` };
import { type BusinessRole } from '@/hooks/useBusinessTeam';
import { useBusinessPeople } from '@/features/business/profilePeople/hooks';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { analyticsEvents } from '@/utils/analyticsEvents';

const ROLE_KEY: Record<BusinessRole, string> = {
  owner: 'business.team.role.owner',
  admin: 'business.team.role.admin',
  editor: 'business.team.role.editor',
  analyst: 'business.team.role.analyst',
};

/** Owner first, then manager, editor, analyst. */
const ROLE_RANK: Record<BusinessRole, number> = {
  owner: 0,
  admin: 1,
  editor: 2,
  analyst: 3,
};

interface BusinessTeamTabProps {
  businessId: string;
}

/**
 * Brief 116: public sheets read get_business_people only, never management rows.
 * Parent should already have determined the list is non-empty before
 * exposing the Team tab, but we still guard here defensively.
 */
export const BusinessTeamTab: React.FC<BusinessTeamTabProps> = ({ businessId }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: members, isLoading, isError } = useBusinessPeople(businessId);

  const publicMembers = React.useMemo(() => {
    const rows = isError ? [] : members ?? [];
    return rows.slice().sort((a, b) => {
      const rank = ((ROLE_RANK as Record<string, number>)[a.role ?? ''] ?? 9) - ((ROLE_RANK as Record<string, number>)[b.role ?? ''] ?? 9);
      if (rank !== 0) return rank;
      const an = a.display_name || a.username || '';
      const bn = b.display_name || b.username || '';
      return an.localeCompare(bn);
    });
  }, [members, isError]);

  if (isLoading) {
    return (
      <Panel kicker={t('business.team.kicker')} style={ON_SHEET}>
        {[0, 1, 2].map(i => (
          <div key={i} className="flex items-center gap-3 py-2.5">
            <Skeleton className="w-10 h-10 rounded-[34%]" />
            <div className="flex-1">
              <Skeleton className="h-3 w-32 mb-2" />
              <Skeleton className="h-2 w-16" />
            </div>
          </div>
        ))}
      </Panel>
    );
  }

  if (publicMembers.length === 0) return null;

  return (
    <Panel
      style={ON_SHEET}
      kicker={t('business.team.kicker')}
      aside={t('business.team.count', { count: publicMembers.length })}
    >
      {publicMembers.map((m) => {
        const name = m.display_name || m.username || t('business.team.member');
        const key = m.username || m.user_id;
        return (
          <button
            key={m.user_id}
            type="button"
            onClick={() => {
              void analyticsEvents.track('business_team_member_tapped', {
                business_id: businessId,
                role: m.role,
              });
              navigate(`/profile/${key}`);
            }}
            className="flex items-center gap-3 w-full py-2.5 text-left active:opacity-70 transition-opacity"
          >
            <SquircleAvatar
              size={40}
              src={m.profile_photo_url || undefined}
              alt={name}
              userId={m.user_id}
              hairlineRing
            />
            <div className="min-w-0 flex-1">
              <p
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: A.INK,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                <ProMemberName userId={m.user_id}>{name}</ProMemberName>
              </p>
              <p style={{ ...LABEL, marginTop: 3 }}>
                {m.job_title || (m.role ? t((ROLE_KEY as Record<string, string>)[m.role] || '') : '')}
              </p>
            </div>
            <span
              aria-hidden="true"
              style={{ fontSize: 15, fontWeight: 700, color: A.DIM, flexShrink: 0 }}
            >
              {'\u203A'}
            </span>
          </button>
        );
      })}
    </Panel>
  );
};

export default BusinessTeamTab;
