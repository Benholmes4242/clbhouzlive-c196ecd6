/**
 * CB115 — "Their followers" for every non-club business, after
 * BusinessNearbyCourses (or BusinessYouCard when there is no nearby card).
 * One read: get_business_follower_golf. Every privacy floor (10 handicaps for
 * the mix, 3 golfers per course, 3 courses max) lives in the function; the
 * client renders what it returns and recomputes nothing. Nothing renders until
 * the read settles; a failed read or null result means no card (state D).
 * The viewer's band comes from useWhsConnection → useHandicapTrend.current.
 */
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { followersHeadline } from '@/lib/business/businessFormat';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { formatNumber } from '@/i18n/format';
import { shortCourseName } from '@/features/courses/_shared/courseLabel';
import { CourseImageFallback } from '@/components/whs/CourseImageFallback';
import { useHandicapTrend, useWhsConnection } from '@/lib/whs/hooks';

const T = {
  card: '#17171B', ink: '#F8FAFC', mute: 'rgba(248,250,252,0.62)', dim: 'rgba(248,250,252,0.42)',
  hair: 'rgba(255,255,255,0.08)', track: 'rgba(255,255,255,0.06)', fill: 'rgba(248,250,252,0.38)',
} as const;
const TAB = { fontVariantNumeric: 'tabular-nums' } as const;

export type BandKey = 'under5' | 'b5' | 'b10' | 'b15' | 'b20';
export const BANDS: Array<{ key: BandKey; label: string }> = [
  { key: 'under5', label: 'Under 5' }, { key: 'b5', label: '5 to 10' }, { key: 'b10', label: '10 to 15' },
  { key: 'b15', label: '15 to 20' }, { key: 'b20', label: '20 and over' },
];
export interface FollowerGolf {
  handicap_count: number | null;
  bands: Record<BandKey, number> | null;
  courses: Array<{ course_id: string; name: string; thumbnail_image: string | null; rounds: number; golfers: number }>;
}

/** Plus handicaps (negative) fall in Under 5. */
export function bandFor(h: number | null | undefined): BandKey | null {
  if (h == null || !Number.isFinite(h)) return null;
  if (h < 5) return 'under5';
  if (h < 10) return 'b5';
  if (h < 15) return 'b10';
  if (h < 20) return 'b15';
  return 'b20';
}
export const bandPct = (count: number, total: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

export function useBusinessFollowerGolf(businessId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['business-follower-golf', businessId ?? null],
    enabled: enabled && !!businessId,
    staleTime: 60_000,
    queryFn: async (): Promise<FollowerGolf | null> => {
      const { data, error } = await (supabase as unknown as { rpc: (n: string, a: unknown) => Promise<{ data: unknown; error: unknown }> })
        .rpc('get_business_follower_golf', { p_business_id: businessId });
      if (error) throw error;
      if (!data || typeof data !== 'object') return null;
      const d = data as Partial<FollowerGolf>;
      return { handicap_count: d.handicap_count ?? null, bands: d.bands ?? null, courses: Array.isArray(d.courses) ? d.courses.filter(c => c && typeof c.course_id === 'string' && typeof c.name === 'string') : [] };
    },
  });
}

export function BusinessFollowersCard({ isClub, businessId, viewerId, club = false, clubCourseIds = [] }: {
  isClub: boolean;
  businessId: string;
  viewerId?: string;
  /** Brief 115 opt-in; without it, isClub retains the old no-render behaviour. */
  club?: boolean;
  clubCourseIds?: readonly string[];
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const enabled = club || !isClub;
  const q = useBusinessFollowerGolf(businessId, enabled);
  const { data: connection } = useWhsConnection(enabled ? viewerId : undefined);
  const { data: trend } = useHandicapTrend((connection as { id?: string } | null | undefined)?.id);
  if (!enabled || q.isLoading || q.isError || !q.data) return null;
  const { handicap_count, bands } = q.data;
  const ownCourses = new Set(clubCourseIds);
  const courses = club ? q.data.courses.filter(course => !ownCourses.has(course.course_id)) : q.data.courses;
  const showMix = bands != null && handicap_count != null && handicap_count > 0;
  const showCourses = courses.length > 0;
  if (!showMix && !showCourses) return null;
  const mine = bandFor((trend as { current?: number | null } | null | undefined)?.current ?? null);

  const headline = showMix ? followersHeadline(bands, handicap_count ?? 0, mine) : {
    title: 'Where their followers play',
    lead: courses[0] ? `${shortCourseName(courses[0].name)} leads, with ${courses[0].rounds} of their rounds in the last 12 months.` : '',
  };
  const largest = Math.max(0, ...BANDS.map(b => bands?.[b.key] ?? 0));
  return <section data-business-followers className="biz110-section">
    <Head86 kicker={t('business.followers.kicker', { defaultValue: 'Their followers' })} title={t('business.followers.title110', { defaultValue: headline.title })} />
    <p className="biz110-lead">{t('business.followers.lead110', { defaultValue: headline.lead }).split(/(\d+(?:\.\d+)?)/).map((part,i) => /^\d/.test(part) ? <b key={i}>{part}</b> : part)}</p>
    {showMix && <div className="biz110-card biz110-bands" data-followers-mix>{BANDS.map(({ key, label }) => {
      const n = bands?.[key] ?? 0; const me = mine === key;
      return <div key={key} className="biz110-band" data-band={key} data-band-me={me ? '' : undefined}>
        <span className="biz110-band-label">{t(`business.followers.band110.${key}`, { defaultValue: label })}{me && <span data-band-you>{t('business.followers.you', { defaultValue: 'YOU' })}</span>}</span>
        <span className="biz110-band-track"><i data-band-fill style={{ width: `${largest > 0 ? n / largest * 100 : 0}%` }} /></span>
        <span data-band-value>{bandPct(n, handicap_count ?? 0)}%</span>
      </div>;
    })}</div>}
    {showCourses && <div className="biz110-card" data-followers-courses>
      <div className="biz110-list-head"><span>{club ? 'Where else they play' : t('business.followers.wherePlay', { defaultValue: 'Where they play most' })}</span><span>{t('business.followers.lastYear', { defaultValue: 'Last 12 months' })}</span></div>
      {courses.map(c => <button type="button" key={c.course_id} className="biz110-row biz110-followers-course" data-followers-course={c.course_id} onClick={() => navigate(`/courses/${c.course_id}`)}>
        <span className="biz110-thumb">{c.thumbnail_image ? <img src={c.thumbnail_image} alt="" /> : <CourseImageFallback />}</span>
        <span><b>{shortCourseName(c.name)}</b></span>
        <span className="biz110-figure" data-followers-meta><b>{formatNumber(c.rounds)}</b><small>{t('business.followers.rounds110', { defaultValue: 'Rounds' })}</small></span>
      </button>)}
      <p className="biz110-foot" data-followers-foot>{club ? "Followers who show their handicap publicly, other than this club's own courses. A course appears once 3 of them have played it." : t(showMix ? 'business.followers.footCourses' : 'business.followers.footCoursesOnly110', { defaultValue: showMix ? 'From followers who show their handicap publicly. A course appears once 3 of them have played it.' : 'From followers who show their handicap publicly, over the last 12 months. A course appears once 3 of them have played it.' })}</p>
    </div>}
  </section>;
}
