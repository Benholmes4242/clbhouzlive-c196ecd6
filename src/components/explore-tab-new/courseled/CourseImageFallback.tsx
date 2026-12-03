import React, { useState } from 'react';
import { sizedImageSrc } from '@/utils/imageSrc';
import { MEMBER_CELL, MEMBER_PANEL } from '@/lib/tokens/surfaces';

/**
 * CourseImageFallback — the ONE deterministic course image used by every
 * course-led Discover surface (BRIEF_DISCOVER_REBUILT_COURSE_LED, cross-cutting).
 *
 * Chain: (1) the course's hero image, (2) its most recent member media (passed
 * in by the caller when it holds one), (3) a deterministic gradient derived
 * from hashing the course id across six presets, with the course initials
 * centred. Never a grey box, never a broken image — an <img> that fails swaps
 * to the gradient in place.
 */

const GRADIENTS = [
  `linear-gradient(165deg,${MEMBER_CELL} 0%,${MEMBER_CELL} 45%,${MEMBER_PANEL} 100%)`,
  `linear-gradient(180deg,${MEMBER_CELL} 0%,${MEMBER_CELL} 55%,${MEMBER_PANEL} 100%)`,
  `linear-gradient(170deg,${MEMBER_CELL} 0%,${MEMBER_CELL} 40%,${MEMBER_PANEL} 100%)`,
  `linear-gradient(160deg,${MEMBER_CELL} 0%,${MEMBER_CELL} 60%,${MEMBER_PANEL} 100%)`,
  `linear-gradient(175deg,${MEMBER_CELL} 0%,${MEMBER_CELL} 50%,${MEMBER_PANEL} 100%)`,
  `linear-gradient(185deg,${MEMBER_CELL} 0%,${MEMBER_CELL} 52%,${MEMBER_PANEL} 100%)`,
] as const;

function hash(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function gradientForCourse(courseId: string | null | undefined): string {
  return GRADIENTS[hash(String(courseId ?? 'course')) % GRADIENTS.length];
}

/** "Sundridge Park (East)" -> "SP". Bracketed variants never contribute. */
export function initialsForCourse(name: string | null | undefined): string {
  const clean = String(name ?? '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^A-Za-z\s]/g, ' ')
    .trim();
  if (!clean) return '';
  const words = clean.split(/\s+/).filter((w) => !/^(the|golf|club|course|and|of|at)$/i.test(w));
  const picked = (words.length > 0 ? words : clean.split(/\s+/)).slice(0, 2);
  return picked.map((w) => w[0]?.toUpperCase() ?? '').join('');
}

interface Props {
  courseId: string | null | undefined;
  courseName: string | null | undefined;
  /** Hero image, or the most recent member media when the caller holds one. */
  imageUrl?: string | null;
  /** Initials size — the mosaic tiles run larger than the rail cards. */
  initialsSize?: number;
  /**
   * TRUE while the enrichment query feeding `imageUrl` / `courseName` is still
   * in flight (BRIEF_DISCOVER_LOADING_STATES, layer 2c). A neutral shimmer at
   * the given dimensions — never the gradient, never the initials, never an
   * <img>. A fallback may only render once its source has settled. Children
   * (the caller's overlay) still render over the shimmer.
   */
  pending?: boolean;
  /**
   * HERO SCALE (BRIEF_AMATEUR_PAGE). A monogram works at 44px on a row; at
   * 340px it reads as an error. With this set, a course with no photograph gets
   * a FLAT TONE for the scrim to sit over — never initials, never a gradient.
   */
  flatWhenEmpty?: boolean;
  /** Brief 95 §6 (required): the element's rendered CSS width (stored or CSS
   *  width, never measured from the loaded image); the photo loads at that size. */
  cssWidth?: number; // Brief 95 §6: required once the pending-test edit is approved
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function CourseImageFallback({
  courseId,
  courseName,
  imageUrl,
  initialsSize = 22,
  pending = false,
  flatWhenEmpty = false,
  cssWidth,
  style,
  children,
}: Props) {
  const [broken, setBroken] = useState(false);
  const showImage = !!imageUrl && !broken;
  const initials = flatWhenEmpty ? '' : initialsForCourse(courseName);

  if (pending) {
    return (
      <div
        className="clb-shimmer-dark"
        aria-hidden="true"
        style={{ position: 'relative', backgroundColor: MEMBER_CELL, overflow: 'hidden', ...style }}
      >
        {/* BRIEF_COURSES_SKELETONS_4A: the shimmer stands in for the photo only.
            The caller's overlay (scrim, name, chips) is data that has already
            arrived, so it keeps rendering over the shimmer. */}
        {children}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        background: flatWhenEmpty && !showImage ? MEMBER_CELL : gradientForCourse(courseId),
        overflow: 'hidden',
        ...style,
      }}
    >

      {showImage ? (
        <img
          src={cssWidth ? sizedImageSrc(imageUrl as string, cssWidth) : (imageUrl as string)}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
          }}
        />
      ) : (
        initials && (
          <span
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: initialsSize,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: 'rgba(255,255,255,0.85)',
            }}
          >
            {initials}
          </span>
        )
      )}
      {children}
    </div>
  );
}

export default CourseImageFallback;
