import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { holeMediaPoster } from '@/lib/courseMedia/holePhotoData';
import { Camera, Video } from 'lucide-react';
import { sizedImageSrc } from '@/utils/imageSrc';

export interface CoverShot { id: string; media_url: string; media_type?: string; stream_id?: string | null; poster_url?: string | null; duration_seconds?: number | null; user_id?: string | null; width?: number | null; height?: number | null }
export function readyCoverShots<T extends CoverShot>(shots: readonly T[]): T[] {
  return shots.filter(shot => shot.media_type !== 'video' || shot.duration_seconds != null);
}
/** Brief 62: an unready video is visible only to its uploader (shot/tag user_id). */
export function viewerVisibleShots<T extends CoverShot>(shots: readonly T[], viewerId: string | null | undefined): T[] {
  const ready = new Set(readyCoverShots(shots));
  return shots.filter(shot => ready.has(shot) || (!!viewerId && shot.user_id === viewerId));
}
/** Tagger sources are already eligible; only their thumbnails bypass processing.
 * Public hole/place cards and gallery squares retain the default ready-cover gate. */
/** Brief 93 §4: `cssWidth` is the tile's rendered CSS width (118px hole/place
 *  tiles by default, never the loaded image's width); media.clbhouz.co.uk
 *  covers load at that size, other URLs (Stream posters) pass through. */
export function ReadyShotCover({ shots, fallbackIcon = false, alt = '', alreadyEligible = false, viewerId, onUnavailable, onShown, cssWidth = 118 }: { shots: readonly CoverShot[]; fallbackIcon?: boolean; alt?: string; alreadyEligible?: boolean; viewerId?: string | null; onUnavailable?: () => void; onShown?: (shot: CoverShot) => void; cssWidth?: number }) {
  const { t } = useTranslation('courses');
  // Brief 92: url → shot alongside candidates, so onShown names the shot on screen.
  const shotByUrl = new Map<string, CoverShot>();
  const candidates = [...new Set((alreadyEligible ? shots : readyCoverShots(shots)).flatMap(shot => {
    const poster = holeMediaPoster(shot);
    const generated = shot.media_type === 'video' ? holeMediaPoster({ ...shot, poster_url: null }) : shot.poster_url;
    const urls = [poster, generated].filter((url): url is string => !!url);
    for (const url of urls) if (!shotByUrl.has(url)) shotByUrl.set(url, shot);
    return urls;
  }))];
  const identity = candidates.join('|');
  const [state, setState] = useState({ identity, index: 0, loaded: false });
  const current = state.identity === identity ? state : { identity, index: 0, loaded: false };
  const src = candidates[current.index];
  const image = useRef<HTMLImageElement>(null);
  const shown = useRef(onShown); shown.current = onShown;
  const shownShot = src ? shotByUrl.get(src) : undefined;
  useEffect(() => { if (shownShot) shown.current?.(shownShot); }, [identity, current.index]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0) setState({ identity, index: current.index, loaded: true });
  }, [identity, current.index]);
  const own = !!viewerId && shots.some(shot => shot.user_id === viewerId);
  const unavailable = !src && !fallbackIcon && !own;
  useEffect(() => { if (unavailable) onUnavailable?.(); }, [unavailable, onUnavailable]);
  if (!src) return fallbackIcon ? <span className="course-gallery-thumb-fallback">{shots[0]?.media_type === 'video' ? <Video size={16} /> : <Camera size={16} />}</span> : own ? <span className="media-v2-preparing" data-media-preparing><span className="media-v2-cover-shimmer clb-shimmer-dark" /><span className="media-v2-preparing-label">{t('media.v2.preparing', { defaultValue: 'Preparing your video' })}</span></span> : null;
  return <>
    {!current.loaded && <span className="media-v2-cover-shimmer clb-shimmer-dark" />}
    <img ref={image} className={`media-v2-cover${current.loaded ? ' is-loaded' : ''}`} src={sizedImageSrc(src, cssWidth)} alt={alt} loading="lazy" decoding="async"
      onLoad={() => setState({ identity, index: current.index, loaded: true })}
      onError={() => setState({ identity, index: current.index + 1, loaded: false })} />
  </>;
}
/** Rulings §3: the uploader's own unfinished tag-only video in the Everything
 * grid renders this gallery tile, never the shared feed card's "Processing". */
export function PreparingVideoTile() {
  const { t } = useTranslation('courses');
  return <div className="relative" style={{ aspectRatio: '9 / 14', borderRadius: 4, overflow: 'hidden' }} data-testid="everything-preparing">
    <span className="media-v2-preparing" data-media-preparing><span className="media-v2-cover-shimmer clb-shimmer-dark" /><span className="media-v2-preparing-label">{t('media.v2.preparing', { defaultValue: 'Preparing your video' })}</span></span>
  </div>;
}
/** Tag-only gallery posts (`library:` ids) that still await Stream. Everything
 * keeps such rows only for their uploader (pageGalleryShots keepOwnProcessing). */
export const isOwnPreparingTile = (post?: { id?: string; mediaItems?: readonly { type?: string; isProcessing?: boolean }[] }) =>
  !!post?.id?.startsWith('library:') && post.mediaItems?.length === 1 && post.mediaItems[0]?.type === 'video' && !!post.mediaItems[0]?.isProcessing;
