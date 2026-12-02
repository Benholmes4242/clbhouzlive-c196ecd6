/**
 * Brief 86 D4 — THE MANAGING CLUB TILE. Crest 44px on white, name with the
 * verified tick, "Manages this course", and Visit profile as a WHITE outlined
 * button (amber is only ever "you"). Same destination as before.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import type { ClaimingBusiness } from '@/hooks/useCourseClaim';
import '@/styles/tour-overview-hybrid.css';
import './about/lower86.css';

interface Props {
  business: ClaimingBusiness;
}

const ClaimedCourseProfileLink: React.FC<Props> = ({ business }) => {
  const { t } = useTranslation('courses');
  const navigate = useNavigate();
  const target = `/business/${business.slug ?? business.id}`;

  return (
    <div className="cp86-club" data-managing-club>
      <div className="cp86-crest">
        {business.logo_url ? (
          <img src={business.logo_url} alt={business.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ fontSize: 15, fontWeight: 700, color: '#0A0A0C' }}>{business.name.slice(0, 1)}</span>
        )}
      </div>
      <div className="cp86-cn">
        <div>
          <span
            style={{
              fontSize: 14.5,
              fontWeight: 700,
              color: '#F8FAFC',
              lineHeight: 1.3,
              minWidth: 0,
              overflowWrap: 'anywhere',
            }}
          >
            {business.name}
          </span>
          {business.is_verified && <VerifiedBadge size="sm" />}
        </div>
        <span>{t('courseDetail.claim.profileLink.manages')}</span>
      </div>
      <button
        type="button"
        className="cp86-vp"
        data-visit-profile
        onClick={() => navigate(target, { state: { source: 'course_page' } })}
        style={{ fontSize: 12.5, flexShrink: 0, whiteSpace: 'nowrap' }}
      >
        {t('courseDetail.claim.profileLink.visit')}
      </button>
    </div>
  );
};

export default ClaimedCourseProfileLink;
