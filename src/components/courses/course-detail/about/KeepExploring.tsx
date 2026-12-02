/**
 * BRIEF_COURSE_TAB_REBUILD §3.11 — KEEP EXPLORING; Brief 86 D3 — MORE AROUND HERE.
 *
 * One ov48 card of 52px rows:
 *   - "More courses nearby" with the county (or nation) muted on the right ›;
 *     label never promises an area filter the Courses page lacks (Brief 86 ruling) — the same /courses explore
 *     destination, filtered to that area;
 *   - "Official website" with the bare domain and an outward arrow; it OPENS
 *     the site directly (no expanding row, no sheet); no website, no row;
 *   - "#{rank} on the {list} Top 100" › only when the course is on an ACTIVE
 *     list (activeTop100CourseIds), most specific first: GB&I, Europe, USA, World.
 * The generic "World Top 100 · Explore the full list" row is gone.
 *
 * Not managed: the claim row stays as it was, now under the card (Brief 87
 * restyles it). The managing-club tile is ClaimedCourseProfileLink.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';

import { A, SANS } from '@/features/courses/components/holes/analytical/tokens';
import {
  dbValueToRegionKey,
  normalizeLabel,
  getRegionFromSubregion,
  type PrimaryRegionKey,
} from '@/constants/courseRegions';
import { openExternalUrl } from '@/utils/median/openExternalUrl';
import { ensureProtocol } from '@/lib/business/socialLinks';
import { Head86, Section86 } from './lower86Bits';
import { activeTop100Row, bareDomain, placeParts, type MembershipRow } from './lower86Rules';

interface Course {
  id: string;
  name: string;
  country: string;
  region?: string;
  sub_country?: string;
  website_url?: string | null;
  course_top100_memberships?: Array<MembershipRow & { list_id?: string }>;
}

const SLUG_PARAM: Record<string, string> = { 'gb-i': 'gb-i', usa: 'usa', europe: 'europe', global: 'global' };

interface Props {
  course: Course;
  /** Opens the existing claim sheet; omitted for claimed or pending courses. */
  onClaimClick?: () => void;
  /** The managing club tile, rendered under the card. */
  children?: React.ReactNode;
}

const KeepExploring: React.FC<Props> = ({ course, onClaimClick, children }) => {
  const { t } = useTranslation('courses');
  const navigate = useNavigate();

  const primaryRegionKey: PrimaryRegionKey =
    (course.sub_country ? getRegionFromSubregion(course.sub_country) : null) ||
    dbValueToRegionKey(course.region || course.country);

  const { county, nation } = placeParts(course);
  const area = county ?? nation;
  const domain = bareDomain(course.website_url);
  const top = activeTop100Row(course.id, course.course_top100_memberships);

  const rows: React.ReactNode[] = [];
  if (area) {
    rows.push(
      <button
        key="nearby"
        type="button"
        className="cp86-lk"
        data-explore-row="nearby"
        onClick={() => {
          const params = new URLSearchParams({ tab: 'explore', region: primaryRegionKey, sub: normalizeLabel(area) });
          navigate(`/courses?${params.toString()}`);
        }}
      >
        <span>{t('courseDetail.exploreLinks.nearby', { defaultValue: 'More courses nearby' })}</span>
        <span className="cp86-r"><em data-explore-area>{area}</em><span aria-hidden="true">›</span></span>
      </button>,
    );
  }
  if (course.website_url && domain) {
    rows.push(
      <button
        key="website"
        type="button"
        className="cp86-lk"
        data-explore-row="website"
        onClick={() => openExternalUrl(ensureProtocol(course.website_url as string))}
      >
        <span>{t('courseDetail.exploreLinks.officialWebsite', { defaultValue: 'Official website' })}</span>
        <span className="cp86-r">
          <em data-website-domain>{domain}</em>
          <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </button>,
    );
  }
  if (top) {
    rows.push(
      <button
        key="top100"
        type="button"
        className="cp86-lk"
        data-explore-row="top100"
        onClick={() => {
          const params = new URLSearchParams({ tab: 'top100', list: SLUG_PARAM[top.slug] ?? 'global' });
          navigate(`/courses?${params.toString()}`);
        }}
      >
        <span>{t('courseDetail.exploreLinks.onList', { rank: top.rank, list: top.label, defaultValue: `#${top.rank} on the ${top.label}` })}</span>
        <span className="cp86-r" aria-hidden="true">›</span>
      </button>,
    );
  }

  if (rows.length === 0 && !onClaimClick && !children) return null;

  return (
    <Section86 testId="keep-exploring">
      {rows.length > 0 ? (
        <>
          <Head86
            kicker={t('courseDetail.exploreLinks.kicker86', { defaultValue: 'Keep exploring' })}
            title={t('courseDetail.exploreLinks.title86', { defaultValue: 'More around here' })}
          />
          <div className="cp86-lnks" data-explore-card>{rows}</div>
        </>
      ) : null}
      {children}
      {onClaimClick ? (
        <div style={{ padding: '0 20px', marginTop: 8 }}>
          <button
            type="button"
            onClick={onClaimClick}
            data-explore-row="claim"
            style={{
              display: 'flex', alignItems: 'center', gap: 10, width: '100%', minHeight: 44, padding: '12px 0',
              border: 'none', borderBottom: `1px solid ${A.HAIRLINE}`, background: 'transparent', cursor: 'pointer',
              textAlign: 'left', fontFamily: SANS,
            }}
          >
            <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 500, color: A.MUTE }}>{t('courseDetail.claim.cta.title')}</span>
            <span style={{ fontSize: 13, color: A.MUTE }}>{t('courseDetail.claim.cta.action')}</span>
          </button>
        </div>
      ) : null}
    </Section86>
  );
};

export default KeepExploring;
