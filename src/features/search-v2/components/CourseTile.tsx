import { useEffect, useState } from 'react';
import { CourseImageFallback } from '@/components/whs/CourseImageFallback';

/** Brief 151 §5 — the course photo tile: radius 12, 1px inset edge; no photo
 *  or a failed image → CourseImageFallback in the same tile. */
export function CourseTile({ url, size = 44 }: { url?: string | null; size?: number }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const showPhoto = !!url && !failed;
  return (
    <div
      data-course-tile={showPhoto ? 'photo' : 'fallback'}
      className="relative overflow-hidden shrink-0"
      style={{ width: size, height: size, borderRadius: 12 }}
    >
      {showPhoto ? (
        <img
          src={url!}
          alt=""
          decoding="async"
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <CourseImageFallback />
      )}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ borderRadius: 12, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.10)' }}
      />
    </div>
  );
}
