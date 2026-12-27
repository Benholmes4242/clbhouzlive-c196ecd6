/** Brief 259 — a logo box keeps its geometry while the natural image size is
 * measured. Ghosts use the same image as a mask, never a recoloured asset. */
import { useEffect, useState, type CSSProperties } from 'react';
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

export function CollectionLogo({ src, shortName, size, ghost = false, ghostOpacity = 0.15, className, style, spotlight = false }: Props) {
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { setNatural(null); setFailed(false); }, [src]);
  const dimensions = natural ? logoDimensions(size, natural.width, natural.height) : null;
  const opacity = ghost ? ghostOpacity : 1;
  const hasImage = Boolean(src) && !failed;
  return (
    <span className={cn('tp100-logo', ghost && 'tp100-logo-ghost', className)} data-logo-size={size} data-spotlight-logo={spotlight ? 'true' : undefined}
      style={{ width: size, height: size * 0.72, ...style }}>
      {hasImage && <img className="tp100-logo-image" src={src ?? ''} alt="" draggable={false} onLoad={(event) => {
        const image = event.currentTarget;
        if (image.naturalWidth > 0 && image.naturalHeight > 0) setNatural({ width: image.naturalWidth, height: image.naturalHeight });
        else setFailed(true);
      }} onError={() => setFailed(true)} style={{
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
