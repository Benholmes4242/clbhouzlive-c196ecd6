import React from 'react';
import { cn } from '@/lib/utils';
import { formatRatingValue } from '@/utils/formatters';
import { courseSubScoreTone } from '@/features/courses/components/holes/analytical/tokens';


interface CourseCommunityRatingProps {
  rating: number;
  className?: string;
  /** 'row' (Brief 151 §5, opt-in): the search row's right column — 15px / 700, right-aligned, min-width 30. */
  size?: 'sm' | 'md' | 'lg' | 'row';
  /** Show the Clbhouz orange logomark to the left of the rating */
  showLogo?: boolean;
  /** Force the rating text to foreground color regardless of tier */
  forceNeutral?: boolean;
  /** Dark/photographic surface: the non-amber tier renders near-white instead of foreground. */
  onDark?: boolean;
}

/**
 * Displays the community rating score.
 * This is the SINGLE source of truth for rating display in course cards.
 *
 * Display colour comes from the canonical green-or-muted course score rule.
 *
 * `forceNeutral` overrides the band entirely: foreground on light, near-white
 * when `onDark` is also set. Banded ratings always use the lifted dark-surface
 * scale; this replaces the older assumption that the light bands read on dark.
 */
export const CourseCommunityRating: React.FC<CourseCommunityRatingProps> = ({
  rating,
  className = '',
  size = 'md',
  showLogo = false,
  forceNeutral = false,
  onDark = false,
}) => {
  const textClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    row: 'text-[15px]',
  }[size];

  const logoSize = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-[18px] h-[18px]',
    row: 'w-4 h-4',
  }[size];
  const isRow = size === 'row';

  return (
    <div
      className={`flex items-center flex-shrink-0 gap-1.5 ${isRow ? 'justify-end' : ''} ${className}`}
      style={isRow ? { minWidth: 30, textAlign: 'right' } : undefined}
      data-rating-size={isRow ? 'row' : undefined}
    >
      {showLogo && (
        <img
          src="/assets/logomark-orange.png"
          alt=""
          className={cn(logoSize, 'object-contain')}
          aria-hidden="true"
        />
      )}
      <span
        className={cn(
          textClasses,
          isRow ? 'font-bold tabular-nums' : 'font-semibold tabular-nums',
          forceNeutral && !onDark ? 'text-foreground' : ''
        )}
        style={
          forceNeutral
            ? onDark
              ? { color: 'rgba(255,255,255,0.95)' }
              : undefined
             : { color: courseSubScoreTone(rating) }
        }
      >
        {formatRatingValue(rating)}
      </span>

    </div>
  );
};

export default CourseCommunityRating;