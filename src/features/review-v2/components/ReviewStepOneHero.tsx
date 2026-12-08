/**
 * The review wizard's step 1 hero (Brief 130 §2.1). It SCROLLS: the first thing
 * in the page, never position: fixed, so nothing sits over the content and no
 * spacer reserves room for it. The glass islands (WizardIslands) stay fixed
 * above it; useHeroFold reports when the hero's bottom edge passes the back
 * island, the same threshold rule the post wizard uses, so the island grows
 * the short name and the soft scrim shows.
 *
 * The old fixed photo/compact header and its fold are gone from both steps.
 * The hero's reads (Top 100 standing, tee reference line) live here.
 */
import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SURFACE } from '@/lib/tokens/surface';
import { ReviewCourseHero } from './ReviewCourseHero';
import { useHeroReferenceLine } from '@/components/courses/course-detail/about/useHeroReferenceLine';
import type { ReviewHeaderFacts } from '../hooks/useReviewHeaderFacts';
import { headerScore } from '../lib/headerScore';

/** The reference line's " · " separator, drawn as CourseTitleOverlay draws it. */
const RefSep = () => <span style={{ fontWeight: 500, color: SURFACE.dark.dim }}>{' · '}</span>;

/** True once `el`'s bottom edge has passed the fixed back island's bottom. */
export function useHeroFold(enabled = true) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [folded, setFolded] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) { setFolded(false); return; }
    const islandBottom = () => document.querySelector('[data-island-back]')?.getBoundingClientRect().bottom ?? 98;
    if (typeof IntersectionObserver === 'undefined') return;
    let io: IntersectionObserver | null = null;
    const observe = () => {
      io?.disconnect();
      io = new IntersectionObserver(([entry]) => {
        setFolded(!entry.isIntersecting && entry.boundingClientRect.bottom <= islandBottom() + 1);
      }, { rootMargin: `-${Math.round(islandBottom())}px 0px 0px 0px`, threshold: 0 });
      io.observe(el);
    };
    observe();
    window.addEventListener('resize', observe);
    return () => { io?.disconnect(); window.removeEventListener('resize', observe); };
  }, [enabled]);
  return { ref, folded };
}

export function ReviewStepOneHero({
  courseId, courseRegion, subCountry, country, name, thumbnail, facts, sentinelRef,
}: {
  courseId: string | undefined;
  courseRegion: string | null | undefined;
  subCountry: string | null | undefined;
  country: string | null | undefined;
  name: string | null | undefined;
  thumbnail: string | null | undefined;
  facts: ReviewHeaderFacts;
  sentinelRef?: React.Ref<HTMLDivElement>;
}) {
  const { t } = useTranslation('courses');
  // null rounds: the expensive stats read stays off this page.
  const referenceLine = useHeroReferenceLine(courseId ?? null, null);
  const score = headerScore(facts);
  const fromMembers = score ? t('review.wizard.stepOne.fromMembers', { count: score.count }) : '';
  const refParts = referenceLine ? referenceLine.split(' · ') : [];
  const hasReference = !!score || refParts.length > 0;
  return (
    <div className="rw-hero" data-step1-hero>
      <ReviewCourseHero className="rw-hero-photo" objectPosition="center 46%" courseId={courseId} courseRegion={courseRegion} subCountry={subCountry} country={country} name={name} thumbnail={thumbnail} reference={hasReference ? (
        <div data-header-reference className="tabular-nums lining-nums" style={{ fontSize: 13, fontWeight: 600, color: SURFACE.dark.body }}>
          {score && <><b style={{ fontWeight: 700, color: '#F8FAFC' }}>{score.avg}</b> {fromMembers}{refParts.length > 0 && <RefSep />}</>}
          {refParts.map((part, i) => <Fragment key={i}>{i > 0 && <RefSep />}{part}</Fragment>)}
        </div>
      ) : null} />
      <div ref={sentinelRef} aria-hidden className="rw-hero-sentinel" />
    </div>
  );
}
