/** Photo/wash/fade/masthead have one owner. Only the composer's photo form
 * supplies the reference slot; receipt never imports the reference-line read.
 * Receipt height is CSS-owned via an opt-in photo class; default Step 1 keeps
 * its existing inline 100% height inside the canonical photo header. */
import type { CSSProperties, ReactNode } from 'react';
import { useComposerFlowStore } from '@/features/composer-flow/composerFlowStore';
import { CourseMasthead } from '@/components/courses/CourseMasthead';
import { PhotoBandFade } from '@/features/tourhub/components/overview-v3/HybridHeroBands/photoBandMaterial';
import { courseMastheadKicker } from '@/features/courses/_shared/courseRankLabels';
import { useCourseTop100Standing } from '@/hooks/useCourseTop100Standing';
import { HERO_CONTENT_TOP, HERO_CONTENT_BOTTOM } from '@/lib/heroHeights';
import { RV2 } from '../tokens';
interface Props { courseId?: string; courseRegion?: string | null; subCountry?: string | null; country?: string | null; name?: string | null; thumbnail?: string | null; height?: string; className?: string; objectPosition?: string; children?: ReactNode; reference?: ReactNode }
export function ReviewCourseHero({ courseId, courseRegion, subCountry, country, name, thumbnail, height, className, children, reference, objectPosition = 'center 40%' }: Props) {
  const { data: standing } = useCourseTop100Standing(courseId);
  // Brief 136 §6: named only while the picker's pick transition targets this course.
  const morph = useComposerFlowStore(s => s.morphCourseId) === courseId && !!courseId;
  const kicker = courseMastheadKicker({ sub_country: subCountry, region: courseRegion, country }, standing);
  return <div data-photo-header className={`rv2-photo${className ? ` ${className}` : ''}`} style={{ position: 'relative', height: height, ...(className ? {} : { paddingTop: HERO_CONTENT_TOP, paddingBottom: HERO_CONTENT_BOTTOM }) }}>
    <div className="rv2-photo-layer" data-morph-layer={morph || undefined} style={{ position: 'absolute', inset: 0, ...(morph ? { viewTransitionName: 'review-course-photo' } : null) } as CSSProperties}>
      {thumbnail ? <img src={thumbnail} alt="" data-morph-photo={morph || undefined} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition }} />
        : <div style={{ position: 'absolute', inset: 0, background: 'var(--post-review-photo-fallback)' }} />}
      <PhotoBandFade canvas={RV2.canvas} />
    </div>
    {children}
    <div style={{ ...(morph ? { viewTransitionName: 'review-course-masthead' } : null), ...(className ? { position: 'absolute' as const, left: 20, right: 20, bottom: 14 } : { position: 'relative' as const, margin: '0 20px' }) }}><CourseMasthead as="div" photoBand nameClamp={2} kicker={kicker} name={name ?? ''} place={country || null}>{reference}</CourseMasthead></div>
  </div>;
}