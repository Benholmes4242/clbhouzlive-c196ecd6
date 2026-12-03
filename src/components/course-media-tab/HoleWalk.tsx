import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReadyShotCover, readyCoverShots, viewerVisibleShots, type CoverShot } from './ReadyShotCover';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import { hardestCaption, holeCardWidth, holeSectionTitle } from '@/lib/courseMedia/media92Rules';
import { A } from '@/features/courses/components/holes/analytical/tokens';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import type { HolePhoto } from '@/lib/courseMedia/holePhotoData';
import { holeMediaPoster } from '@/lib/courseMedia/holePhotoData';
import { deriveHoleWalk } from '@/lib/courseMedia/holeWalk';
import './hole-walk.css';
import './media-v2.css';
import './media92.css';

export function HoleProcessingVideo({ media, label }: { media: { media_url: string; stream_id?: string | null; poster_url?: string | null }; label: string }) {
  return <div className="hole-media-processing">
    <img src={holeMediaPoster({ ...media, media_type: 'video' })} alt={label} onError={event => { event.currentTarget.hidden = true; }} />
    <span className="hole-media-processing-label" style={{ color: A.DIM }}>Preparing your video</span>
  </div>;
}

/** Sparse course rail only. Every photographed hole opens the course gallery;
 * no selected-hole state, inline panel, move-follow focus or page scrolling.
 * Brief 92: card width follows the cover ReadyShotCover is showing (stored
 * width/height only, never natural size), defaulting to the first ready shot. */
export function HoleWalk({ available, holes, rows, viewerId, scored, onAddFirst, onChooseFirst, onOpen }: {
  available: boolean; holes: readonly CourseHole[]; rows: readonly HolePhoto[];
  totalMedia: number; courseName?: string; authors?: ReadonlyMap<string, string>;
  onAddFirst: (hole: number) => void; onChooseFirst?: () => void;
  onOpen?: (hole: number, origin: HTMLElement, entry: string) => void;
  scored?: boolean; viewerId?: string | null;
}) {
  const { t } = useTranslation('courses');
  // Brief 62 addendum §A.3: a hole whose every cover failed drops out of the strip and count.
  const [gone, setGone] = useState<ReadonlySet<number>>(new Set());
  const drop = useCallback((hole: number) => setGone(prev => prev.has(hole) ? prev : new Set([...prev, hole])), []);
  const [shown, setShown] = useState<ReadonlyMap<number, CoverShot>>(new Map());
  const show = useCallback((hole: number, shot: CoverShot) => setShown(prev => prev.get(hole) === shot ? prev : new Map(prev).set(hole, shot)), []);
  if (!available || !holes.length) return null;
  const walk = deriveHoleWalk(holes, viewerVisibleShots(rows, viewerId).filter(row => !gone.has(row.hole_no)));
  if (!walk.photographed) return null;
  const hardest = walk.hardestOpen == null ? null : holes.find(hole => hole.hole_no === walk.hardestOpen) ?? null;
  const caption = hardestCaption(hardest);
  return <div className="hole-walk"><Section86 testId="media-holes">
    <Head86 kicker={t('media.v2.holeByHole', { defaultValue: 'Hole by hole' })} title={holeSectionTitle(walk.photographed, holes.length)} />
    <div className="media-v2-coverage">{walk.tiles.map(item => <Button key={item.hole.hole_no} variant="ghost" data-shot={item.photos.length > 0}
      aria-label={t('media.v2.coverageHole', { hole: item.hole.hole_no, defaultValue: `Coverage hole ${item.hole.hole_no}` })}
      onClick={event => item.photos.length ? onOpen?.(item.hole.hole_no, event.currentTarget, 'coverage') : onAddFirst(item.hole.hole_no)}><i /><span>{item.hole.hole_no}</span></Button>)}</div>
    <div className="media-v2-hole-rail">{walk.tiles.filter(item => item.photos.length).map(item => {
      const no = item.hole.hole_no;
      const cover = shown.get(no) ?? readyCoverShots(item.photos)[0] ?? item.photos[0];
      const width = holeCardWidth(cover);
      return <Button key={no} variant="ghost" className="media-v2-hole-card" style={{ width, flex: `0 0 ${width}px` }} aria-label={`Hole ${no}`} onClick={event => onOpen?.(no, event.currentTarget, 'hole-card')}>
        <ReadyShotCover shots={item.photos} viewerId={viewerId} cssWidth={width} onUnavailable={() => drop(no)} onShown={shot => show(no, shot)} /><span className="media-v2-hole-number">{no}</span>
        <span className="md92-hole-foot">{scored !== false && item.hole.par > 0 ? <b>Par {item.hole.par}</b> : null}<span className="media-v2-hole-count">{t('media.v2.shots', { count: item.photos.length, defaultValue: `${item.photos.length} ${item.photos.length === 1 ? 'shot' : 'shots'}` })}</span></span>
      </Button>;
    })}
    {walk.openCount > 0 && <Button variant="ghost" className="media-v2-add-card" onClick={onChooseFirst} disabled={!onChooseFirst}><i><Plus size={16} /></i><b>{t('media.v2.holesToGo', { count: walk.openCount, defaultValue: `${walk.openCount} ${walk.openCount === 1 ? 'hole' : 'holes'} to go` })}</b><span>{t('media.v2.addFirstShot', { defaultValue: 'Add the first shot of one' })}</span></Button>}
    </div>
    {caption && hardest && <>
      <p className="cp86-said" data-media-hardest><b>{caption.lead}</b>{caption.rest}</p>
      <button type="button" className="cp86-link" onClick={() => onAddFirst(hardest.hole_no)}>{caption.link}</button>
    </>}
  </Section86></div>;
}
