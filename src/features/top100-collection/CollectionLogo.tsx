/** Brief 259 — a logo box keeps its geometry while the natural image size is
 * measured. Ghosts use the same image as a mask, never a recoloured asset. */
import { useCallback, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { fallbackCourseName, logoDimensions } from './collectionRules';

interface Props {
  src: string | null;
  shortName: string;
  size: number;
  ghost?: boolean;
  ghostOpacity?: number;
  className?: string;
  style?: CSSProperties;
  spotlight?: boolean;
}

/** Brief 279: what was measured is held against the src it was measured for. The old reset-on-mount effect ran
 *  AFTER a cached image's load event (a logo the page had already shown, as on the Complete sheet), wiped the
 *  measurement, and the load never fired again, so the logo stayed hidden at 0x0 behind its cream tile. */
type Measured = { src: string; width: number; height: number } | { src: string; failed: true };

export function CollectionLogo({ src, shortName, size, ghost = false, ghostOpacity = 0.15, className, style, spotlight = false }: Props) {
  const [measured, setMeasured] = useState<Measured | null>(null);
  const current = measured && measured.src === (src ?? '') ? measured : null;
  const natural = current && !('failed' in current) ? current : null;
  const failed = !!current && 'failed' in current;
  const measure = useCallback((image: HTMLImageElement) => {
    const at = image.getAttribute('src') ?? '';
    if (image.naturalWidth > 0 && image.naturalHeight > 0) setMeasured({ src: at, width: image.naturalWidth, height: image.naturalHeight });
    else setMeasured({ src: at, failed: true });
  }, []);
  /* An image already complete when it mounts is measured straight away. */
  const imageRef = useCallback((image: HTMLImageElement | null) => {
    if (image && image.complete && image.naturalWidth > 0) measure(image);
  }, [measure]);
  const dimensions = natural ? logoDimensions(size, natural.width, natural.height) : null;
  const opacity = ghost ? ghostOpacity : 1;
  const hasImage = Boolean(src) && !failed;
  return (
    <span className={cn('tp100-logo', ghost && 'tp100-logo-ghost', className)} data-logo-size={size} data-spotlight-logo={spotlight ? 'true' : undefined}
      style={{ width: size, height: size * 0.72, ...style }}>
      {hasImage && <img ref={imageRef} className="tp100-logo-image" src={src ?? ''} alt="" draggable={false}
        onLoad={(event) => measure(event.currentTarget)}
        onError={() => setMeasured({ src: src ?? '', failed: true })} style={{
        width: dimensions?.width ?? 0, height: dimensions?.height ?? 0,
        opacity: ghost ? 0 : 1, visibility: dimensions ? 'visible' : 'hidden',
      }} />}
      {hasImage && dimensions && ghost && <span className="tp100-logo-mask" aria-hidden="true" style={{
        width: dimensions.width, height: dimensions.height, opacity,
        WebkitMaskImage: `url("${src ?? ''}")`, maskImage: `url("${src ?? ''}")`,
      }} />}
      {!hasImage ? <span className="tp100-logo-fallback" style={{ fontSize: size * 0.12, opacity }}>{fallbackCourseName(shortName)}</span> : !dimensions ? <span className="tp100-logo-loading" aria-hidden="true" /> : null}
    </span>
  );
}
