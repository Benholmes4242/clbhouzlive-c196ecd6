/** Brief 34: the one countdown rail card shared by the Courses chart and the profile ten.
 * Geometry/typography live in clbhouz-ten.css (.clb-ten scope); callers supply only the corner,
 * the two figures and the story, so the two surfaces cannot drift. */
import { fullViewportWidth, halfViewportWidth } from '@/utils/imageSrc';
import { useCallback, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { AutoplayLayer } from '@/features/explore-magazine/watch/videoUnit';
import { generateStreamHlsUrl, generateStreamThumbnailUrl } from '@/config/cloudflareStream';
import type { TenCourse } from '@/components/topTen/topTenModel';

/** Brief 70: the owner's own media fills the photo slot only when a caller opts in with `media`.
 * Image: media.url, falling back to the stock photograph on error. Video: poster (else stream thumbnail,
 * else stock) with the shared AutoplayLayer under the fade (one rail registry, muted, no pointer events). */
export type TenOwnerMedia = TenCourse['owner_media'];
export function tenMediaPicture(media: TenOwnerMedia, stock: string | null, failed: boolean): string | null {
  if (!media || failed) return stock;
  if (media.type === 'image') return media.url || stock;
  return media.poster || (media.stream_id ? generateStreamThumbnailUrl(media.stream_id) : null) || stock;
}
export function tenMediaHls(media: TenOwnerMedia): string | null {
  if (!media || media.type !== 'video') return null;
  if (media.stream_id) return generateStreamHlsUrl(media.stream_id);
  return /\.m3u8(\?|$)/i.test(media.url ?? '') ? media.url : null;
}

export interface TenRailFigure { label: string; value: ReactNode; missing?: boolean }
interface Props {
  rank: number;
  courseId: string;
  name: string;
  imageUrl: string | null;
  place: string;
  corner?: ReactNode;
  figures: TenRailFigure[];
  story?: string | null;
  ariaLabel: string;
  onClick: () => void;
  selected?: boolean;
  dimmed?: boolean;
  media?: TenOwnerMedia;
}
export function TenRailCard({ rank, courseId, name, imageUrl, place, corner, figures, story, ariaLabel, onClick, selected, dimmed, media }: Props) {
  const [failed, setFailed] = useState(false);
  const picture = media ? tenMediaPicture(media, imageUrl, failed) : imageUrl;
  const hls = media && !failed ? tenMediaHls(media) : null;
  // Owner media failing to load falls back to stock; the img's error event is caught on the way down.
  const watch = useCallback((el: HTMLButtonElement | null) => {
    if (!el || !media) return;
    el.addEventListener('error', event => { if (event.target instanceof HTMLImageElement && !failed && picture !== imageUrl) setFailed(true); }, { capture: true, once: true });
  }, [media, failed, picture, imageUrl]);
  return <Button ref={media ? watch : undefined} variant="ghost" className="clb-ten-card" aria-label={ariaLabel} onClick={onClick}
    data-ten-rail-rank={rank} {...(selected !== undefined ? { 'data-selected': selected, 'aria-expanded': selected } : {})} {...(dimmed !== undefined ? { 'data-dimmed': dimmed } : {})}>
    <CourseImageFallback key={media ? picture ?? 'none' : undefined} courseId={courseId} courseName={name} imageUrl={picture} cssWidth={fullViewportWidth()} flatWhenEmpty>
      {hls && <span data-ten-owner-video style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}><AutoplayLayer hlsUrl={hls} poster={picture} /></span>}
      <div className="clb-ten-fade" /><span className="clb-ten-rank">{rank}</span>
      {corner}
      <div className="clb-ten-bottom"><div className="clb-ten-name">{name}</div><div className="clb-ten-county">{place}</div>
        <div className="clb-ten-stats">{figures.map(figure => <div className="clb-ten-stat" key={figure.label}><b data-missing={figure.missing || undefined}>{figure.value}</b><small>{figure.label}</small></div>)}{story && <div className="clb-ten-story">{story}</div>}</div>
      </div>
    </CourseImageFallback>
  </Button>;
}
