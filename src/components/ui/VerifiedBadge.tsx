import { cn } from '@/lib/utils';
import { useLayoutEffect, useRef, useState } from 'react';
import './verified-badge.css';

interface VerifiedBadgeProps {
  /** Size of the badge: sm (7px), md (8px), lg (9px), xl (10px) */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Placement context for styling adjustments */
  placement?: 'inline' | 'avatar-corner';
  /** Additional class names */
  className?: string;
}

const sizeConfig = {
  sm: 7,
  md: 8,
  lg: 9,
  xl: 10,
};

/**
 * One solid white verification seal; personal callers resolve PRO/AM first.
 * 
 * Used across personal profiles, business profiles, notifications, and lists.
 * This is the ONLY verified badge component - no shields, no variations.
 */
export function VerifiedBadge({ 
  size = 'md', 
  placement = 'inline',
  className,
}: VerifiedBadgeProps) {
  const iconSize = sizeConfig[size];
  const ref = useRef<SVGSVGElement>(null);
  const [alignment, setAlignment] = useState<{ marginLeft: number; marginTop: number }>();
  // Caller fonts and line heights stay authoritative. For flex rows, measure
  // capital metrics rather than guessing a shared baseline across 11–26px names.
  useLayoutEffect(() => {
    const badge = ref.current;
    const parent = badge?.parentElement;
    const name = badge?.previousElementSibling;
    if (badge && getComputedStyle(badge).textShadow !== 'none') badge.style.filter = 'var(--verified-photo-shadow)';
    if (!badge || !parent || !name || navigator.userAgent.includes('jsdom')) return;
    const update = () => {
      const row = getComputedStyle(parent);
      if (!row.display.includes('flex')) return;
      const font = getComputedStyle(name);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      const metrics = ctx.measureText('H');
      const line = parseFloat(font.lineHeight) || parseFloat(font.fontSize) * 1.2;
      const ascent = metrics.fontBoundingBoxAscent;
      const descent = metrics.fontBoundingBoxDescent;
      const capitalTop = Number.isFinite(ascent) ? (line - ascent - descent) / 2 + ascent - metrics.actualBoundingBoxAscent : parseFloat(font.fontSize) * .12;
      const marginLeft = 2 - (parseFloat(row.columnGap) || 0);
      const marginTop = name.getBoundingClientRect().top - parent.getBoundingClientRect().top + capitalTop;
      setAlignment(old => old?.marginLeft === marginLeft && old.marginTop === marginTop ? old : { marginLeft, marginTop });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(name); observer.observe(parent);
    return () => observer.disconnect();
  }, []);
  
  return (
    <svg
      ref={ref}
      width={iconSize}
      height={iconSize}
      viewBox="2.5 2.5 19 19"
      className={cn(
        'verified-badge shrink-0',
        placement === 'avatar-corner' && 'verified-badge-photo',
        className
      )}
      role="img"
      style={alignment}
      aria-label="Verified"
    >
      <path className="verified-badge-seal" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path className="verified-badge-check" d="m8.6 12.1 2.3 2.3 4.5-4.6" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default VerifiedBadge;
