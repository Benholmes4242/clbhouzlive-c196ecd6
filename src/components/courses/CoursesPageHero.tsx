import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flag, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { A } from '@/features/courses/components/holes/analytical/tokens';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useExploreHero } from '@/components/explore-tab-new/hooks/useExploreHero';
import { useExploreMood } from '@/components/explore-tab-new/hooks/useExploreMood';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { formatRatingValue } from '@/utils/formatters';
import { formatNumber } from '@/i18n/format';
import { useHeroCourseFact } from '@/hooks/courses/useHeroCourseFact';
import { COURSE_GRADIENT } from '@/features/tourhub/components/overview-v3/HybridHero.constants';
import { PhotoBandFade } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial';
import { Skeleton } from '@/components/ui/skeleton';
import { heroBandSpacing, HERO_BAND_ATTR } from '@/lib/heroHeights';
import { supabase } from '@/integrations/supabase/client';
import { courseHeroKicker } from '@/lib/courses/courseHeroKicker';
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { useCourseRecordSummary } from './course-detail/useCourseRecordSummary';
import { useCourseStatsDetail } from '@/hooks/feed/useCourseStatsDetail';
import { HeroCourseRecord, heroRecordVisible } from './course-detail/about/HeroCourseRecord';
import { heroFactView, heroTitleIsTwoLines, heroVenueParts, type HeroFactView } from './browse/coursesTab118Rules';
import '@/styles/tour-overview-hybrid.css';
import './course-detail/coursePageTop82.css';
import './browse/coursesTab118.css';

/**
 * CoursesPageHero — the course page's identity, venue and HeroCourseRecord
 * inside the established Courses photo band. The optional place read supplies
 * only the canonical kicker; the record and rounds come from the course page's
 * own hooks. One whole-hero link retains all three existing analytics events.
 */
export function HeroFactGlass({ view, rounds }: { view: HeroFactView; rounds: number }) {
  const Icon = view.icon === 'flag' ? Flag : view.icon === 'up' ? TrendingUp : view.icon === 'down' ? TrendingDown : Minus;
  return (
    <div className="ov48-glass cp82-glass" data-ct118-fact={view.kind}>
      <div className="ov48-glass-left">
        <span className="ct118-fact-icon" aria-hidden="true"><Icon size={20} strokeWidth={2} /></span>
        <div className="ov48-glass-copy">
          <div className="ov48-glass-label">{view.label}</div>
          <div className="ov48-glass-name">{view.name}</div>
          <div className="ov48-glass-sub">Average of {formatNumber(rounds)} {rounds === 1 ? 'round' : 'rounds'}</div>
        </div>
      </div>
      <div className="ov48-glass-figure">{view.figure}<span className="ov48-glass-unit">AVG</span></div>
    </div>
  );
}

function HeroBones() {
  return (
    <div className="cp82-hero" aria-hidden="true" data-ct118-hero-bones>
      <Skeleton style={{ width: 110, height: 11 }} />
      <Skeleton style={{ width: '70%', height: 28, marginTop: 10 }} />
      <Skeleton style={{ width: '48%', height: 13, marginTop: 8 }} />
    </div>
  );
}

function CoursesPageHeroInner() {
  const navigate = useNavigate();
  const { user } = useSupabaseSession();
  const { mood } = useExploreMood();
  const { data: hero, isLoading } = useExploreHero(user?.id, mood);
  const courseId = hero?.course_id;

  const place = useQuery({
    queryKey: ['courses-hero-place', courseId],
    enabled: !!courseId,
    staleTime: 6 * 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await supabase.from('golf_courses')
        .select('country, region, sub_country').eq('id', courseId!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const { data: fact } = useHeroCourseFact(courseId);
  const { courseRecordHolders } = useCourseRecordSummary(courseId, user?.id ?? null);
  const { data: stats } = useCourseStatsDetail(courseId, true);

  const background = useMemo(() => hero?.hero_image_url
    ? `url("${hero.hero_image_url}") center 40% / cover no-repeat`
    : COURSE_GRADIENT, [hero?.hero_image_url]);
  const blurb = hero?.why_ai?.trim() ? hero.why_ai.trim() : null;
  const names = hero ? heroVenueParts({
    courseName: hero.course_name,
    ratingAvg: hero.rating_avg,
    reviewCount: hero.review_count,
  }, shareCourseName, formatRatingValue) : null;
  const kicker = place.data ? courseHeroKicker(place.data)?.toUpperCase() : null;

  const recordShown = fact?.fact_kind === 'course_record'
    && fact.record_gross != null
    && heroRecordVisible(courseRecordHolders)
    && Math.round(Number(courseRecordHolders[0].value)) === Number(fact.record_gross);
  const factView = fact?.fact_kind === 'course_record' ? null : heroFactView(fact);
  const glassKind = recordShown ? 'course_record' : factView?.kind ?? null;

  useEffect(() => {
    if (!courseId || !blurb) return;
    analyticsEvents.track('hero_blurb_shown', { course_id: courseId, mood });
  }, [courseId, blurb, mood]);
  useEffect(() => {
    if (!courseId || !fact || !glassKind) return;
    analyticsEvents.track('hero_fact_shown', {
      course_id: courseId,
      fact_kind: fact.fact_kind,
      rounds_tracked: fact.rounds_tracked,
      player_count: fact.player_count,
    });
  }, [courseId, fact, glassKind]);

  const openHeroCourse = () => {
    if (!hero) return;
    analyticsEvents.track('hero_view_course', { course_id: hero.course_id, mood, had_blurb: !!blurb });
    navigate(`/courses/${hero.course_id}`);
  };
  const loading = isLoading || !hero || (!!courseId && place.isPending);

  /* 31 Dec 2026: a title that runs to two lines drops to the smaller size (24px). Measured at the full size with the
     marker off, so it can never flip back and forth; re-measured when the name, the loading state or the screen width changes. */
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const titleText = names?.short ?? '';
  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    const measure = () => {
      el.removeAttribute('data-two-line');
      const style = getComputedStyle(el);
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.02;
      if (heroTitleIsTwoLines(el.scrollHeight, lineHeight)) el.setAttribute('data-two-line', '');
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [titleText, loading]);

  return (
    <div
      role={hero && !loading ? 'link' : undefined}
      tabIndex={hero && !loading ? 0 : undefined}
      aria-label={hero && !loading ? `View ${hero.course_name}` : undefined}
      onClick={hero && !loading ? openHeroCourse : undefined}
      onKeyDown={hero && !loading ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openHeroCourse();
        }
      } : undefined}
      className="relative overflow-hidden"
      {...HERO_BAND_ATTR}
      style={{
        width: '100%', ...heroBandSpacing(),
        background, backgroundColor: A.CANVAS, display: 'flex', flexDirection: 'column',
        cursor: hero && !loading ? 'pointer' : 'default',
      }}
    >
      <PhotoBandFade />
      {loading ? <HeroBones /> : (
        <div className="cp82-hero" data-ct118-hero>
          {kicker ? <div className="ov48-kicker">{kicker}</div> : null}
          <h1 ref={titleRef} className="ov48-title ct118-hero-title" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            <span>{names?.short}</span>
          </h1>
          {names?.venue ? (
            <div className="ov48-venue ct118-hero-venue" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {names.variant ? <b>{names.variant}</b> : null}
              {names.variant && names.rating ? ' · ' : null}
              {names.rating ? <span>{names.rating}</span> : null}
            </div>
          ) : null}
          {blurb ? <div style={{ marginTop: 10, fontSize: 14, color: 'rgba(255,255,255,.9)', lineHeight: 1.45, maxWidth: 340, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{blurb}</div> : null}
          {recordShown ? <HeroCourseRecord holders={courseRecordHolders} rounds={stats?.rounds_tracked} viewerId={user?.id} courseId={courseId} /> : null}
          {factView ? <HeroFactGlass view={factView} rounds={fact?.rounds_tracked ?? 0} /> : null}
        </div>
      )}
    </div>
  );
}

export const CoursesPageHero = memo(CoursesPageHeroInner);
export default CoursesPageHero;
