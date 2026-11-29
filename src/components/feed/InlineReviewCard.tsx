import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
/**
 * InlineReviewCard — caption-style overlay for the immersive feed.
 *
 * Direction A: no opaque panel. Sits as a light caption over the feed's
 * bottom scrim with a small glass verdict pill. Heavy detail (sub-scores,
 * watermark, serif slab) lives on the review detail page.
 */

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { formatFrostRating, splitCourseName } from '@/lib/frostPanel';
import { CHIP_GLASS_CLASS } from '@/styles/photoScrim';
import { CourseNameLink } from '@/components/shared/CourseNameLink';

const FONTS = {
  sf: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
};

export interface InlineReviewCardProps {
  courseName: string;
  /** CB69 — the course name opens /courses/:courseId; plain text without it. */
  courseId?: string | null;
  /** CB69 — closes the viewer before the course page opens. */
  onBeforeNavigate?: () => void;
  rating: number;
  courseRegion?: string | null;
  courseCountry?: string | null;
  courseSubCountry?: string | null;
  courseRating?: number | null;
  reviewText?: string | null;
  reviewer: {
    /** Reviewer's user id — keys the avatar fallback hue. */
    id?: string | null;
    name: string;
    avatar?: string | null;
  };
  isVisible: boolean;
  onTap: () => void;
  onPressStart?: () => void;

  breakdown?: {
    design?: number | null;
    conditions?: number | null;
    clubhouse?: number | null;
    facilities?: number | null;
  } | null;
  reviewerStats?: {
    coursesRated?: number | null;
  } | null;
  courseSubtitle?: string | null;
  reviewDate?: string | Date | null;
  /** When true, the "Read review" label + chevron render in white (fullscreen). */
  whiteReadReview?: boolean;
}

export const InlineReviewCard: React.FC<InlineReviewCardProps> = ({
  courseName,
  courseId,
  onBeforeNavigate,
  rating,
  courseRegion,
  courseCountry,
  courseSubCountry,
  reviewer,
  isVisible,
  onTap,
  onPressStart,
  reviewerStats,
  courseSubtitle,
  whiteReadReview = false,
}) => {
  const initials = useMemo(
    () =>
      (reviewer.name || 'G')
        .split(/[\s.]/)
        .filter(Boolean)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .slice(0, 2)
        .join(''),
    [reviewer.name],
  );

  const formattedRating = formatFrostRating(rating);

  const { name: titleName, subtitle: derivedSubtitle } = useMemo(
    () => (courseSubtitle ? { name: courseName, subtitle: courseSubtitle } : splitCourseName(courseName)),
    [courseName, courseSubtitle],
  );

  const coursesRated = reviewerStats?.coursesRated ?? null;

  const locationParts = [courseSubCountry || courseRegion, courseCountry].filter(Boolean);
  const locationStr = locationParts.join(', ');

  return (
    // CB69 — a non-button tile (ReviewOverlayCore's pattern) so the course
    // name inside can be a real button.
    <motion.div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          e.stopPropagation();
          onTap();
        }
      }}
      onPointerDown={onPressStart}
      initial={false}
      animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 8 }}
      whileTap={{ opacity: 0.7 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      aria-label={`Open full review of ${titleName}${derivedSubtitle ? ` — ${derivedSubtitle}` : ''} by ${reviewer.name || 'Golfer'}`}
      style={{
        position: 'relative',
        display: 'block',
        width: '100%',
        textAlign: 'left',
        margin: 0,
        padding: 0,
        background: 'transparent',
        border: 'none',
        color: '#fff',
        cursor: 'pointer',
        pointerEvents: isVisible ? 'auto' : 'none',
        fontFamily: FONTS.sf,
        WebkitTapHighlightColor: 'transparent',
        paddingRight: 70,
        textShadow: '0 1px 8px rgba(0,0,0,0.5)',
      }}
    >
      {/* Verdict pill */}
      <div
        className={CHIP_GLASS_CLASS}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: '5px 11px',
          borderRadius: 999,
          marginBottom: 11,
          fontFamily: FONTS.sf,
        }}
      >
        <img
          src="/lovable-uploads/2b0e2d79-6b26-4b6b-a27b-8dd5f8cc5aad.png"
          alt=""
          style={{ width: 14, height: 14, objectFit: 'contain' }}
          aria-hidden="true"
        />
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: '#fff' }}>REVIEW</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>
          {formattedRating}
          <span style={{ fontSize: 11, opacity: 0.6 }}>/10</span>
        </span>
      </div>

      {/* Author row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          minWidth: 0,
          marginBottom: 8,
        }}
      >
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <SquircleAvatar
            size={28}
            src={reviewer.avatar || undefined}
            alt={reviewer.name}
            userId={reviewer.id ?? null}
            fallback={initials}
            hairlineRing
          />
        </div>
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: '#fff',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          <InlineProMemberName userId={reviewer.id}>{reviewer.name || 'Golfer'}</InlineProMemberName>
        </span>
        {coursesRated != null && (
          <span
            style={{
              fontSize: 13,
              color: 'rgba(255,255,255,0.70)',
              fontVariantNumeric: 'tabular-nums',
              whiteSpace: 'nowrap',
            }}
          >
            · {coursesRated} rated
          </span>
        )}
      </div>

      {/* Course name caption */}
      <CourseNameLink
        as="div"
        courseId={courseId}
        onBeforeNavigate={onBeforeNavigate}
        textProps={{ 'data-inline-review-course': '' }}
        style={{
          fontSize: 19,
          fontWeight: 700,
          color: '#fff',
          letterSpacing: '-0.01em',
          lineHeight: 1.15,
        }}
      >
        {titleName}
        {derivedSubtitle && (
          <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.85)' }}> — {derivedSubtitle}</span>
        )}
      </CourseNameLink>

      {locationStr && (
        <div
          style={{
            fontSize: 14,
            color: 'rgba(255,255,255,0.78)',
            marginTop: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minWidth: 0 }}>
            {locationStr}
            <span
              style={{
                color: whiteReadReview ? '#fff' : '#F7931E',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              Read Review{' '}
              <ChevronRight
                size={13}
                color={whiteReadReview ? '#fff' : '#F7931E'}
              />
            </span>
          </span>
        </div>
      )}
    </motion.div>
  );
};

export default InlineReviewCard;
