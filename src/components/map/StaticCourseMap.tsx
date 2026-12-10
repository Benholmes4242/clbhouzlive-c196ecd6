/**
 * Brief 144 — the course's map as an image, never a photo.
 *
 * A #141418 base, a Mapbox static image at the measured size (fades in over
 * 200ms) and the glassy orange pin anchored at its bottom, matching the live
 * marker. On an image error it retries once after 1500ms with &retry=1; after
 * a second failure the base and the pin stay. Being an image, it holds no
 * WebGL context, so it can stay mounted while a live map is open.
 *
 * `size` lets a caller that already measures (the expanded sheet) supply the
 * size; otherwise the component measures itself, starting from a default.
 */
import React from 'react';
import { MapMarkerSVG } from './MapMarker';
import { staticMapUrl } from './staticMapUrl';

export const STATIC_MAP_RETRY_MS = 1500;
const DEFAULT_WIDTH = 640;

interface StaticCourseMapProps {
  lat: number;
  lng: number;
  zoom: number;
  colorful?: boolean;
  markerSize: 'xs' | 'sm';
  height?: number;
  size?: { width: number; height: number } | null;
  alt?: string;
  imgProps?: Record<string, string | boolean>;
  pinProps?: Record<string, string | boolean>;
}

export const StaticCourseMap: React.FC<StaticCourseMapProps> = ({
  lat, lng, zoom, colorful = false, markerSize, height, size, alt = '', imgProps, pinProps,
}) => {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [measured, setMeasured] = React.useState<{ width: number; height: number } | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    if (size || !ref.current || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (!r || r.width <= 0 || r.height <= 0) return;
      setMeasured((p) => (p && p.width === r.width && p.height === r.height ? p : { width: r.width, height: r.height }));
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [size]);

  React.useEffect(() => {
    if (attempt !== 1) return;
    const timer = window.setTimeout(() => setAttempt(2), STATIC_MAP_RETRY_MS);
    return () => window.clearTimeout(timer);
  }, [attempt]);

  const dims = size ?? measured ?? { width: DEFAULT_WIDTH, height: height ?? DEFAULT_WIDTH / 2 };
  const base = staticMapUrl(lat, lng, colorful, dims.width, dims.height, zoom);
  const src = attempt === 2 ? `${base}&retry=1` : base;
  const showImg = attempt !== 1 && attempt !== 3;

  return (
    <div
      ref={ref}
      data-static-course-map
      style={{ position: height == null ? 'absolute' : 'relative', inset: height == null ? 0 : undefined, height, width: '100%', overflow: 'hidden', background: '#141418' }}
    >
      {showImg ? (
        <img
          key={attempt}
          src={src}
          alt={alt}
          data-static-map-image
          {...imgProps}
          onLoad={() => setLoaded(true)}
          onError={() => { setLoaded(false); setAttempt((a) => (a === 0 ? 1 : 3)); }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: loaded ? 1 : 0, transition: 'opacity 200ms ease' }}
        />
      ) : null}
      <div
        data-static-map-pin
        {...pinProps}
        aria-hidden="true"
        style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-100%)', pointerEvents: 'none', lineHeight: 0 }}
      >
        <MapMarkerSVG size={markerSize} />
      </div>
    </div>
  );
};

export default StaticCourseMap;
