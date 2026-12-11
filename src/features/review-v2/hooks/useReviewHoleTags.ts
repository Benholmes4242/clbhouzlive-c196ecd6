/** Assignments live above step branches, but never in drafts or tables. Submit
 * captures a detached job snapshot so navigation cannot drop optional tags.
 * BRIEF_REVIEW_WIZARD_VIDEO_HOLE_TAGS: shots are every image AND video in tray
 * order; videos never supply EXIF (empty metadata), photos read the File only.
 * Reviews have nothing to do with rounds: no rounds read, and capture() always
 * carries proofScoreId null (hole tagging on trust; proof_score_id is nullable).
 */
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import { composerPhotoMetadata, EMPTY_PHOTO_EXIF, type ComposerHoleJob } from '@/lib/courseMedia/composerHolePhotos';
import type { MediaItem } from '../types';
import { courseWalkHoles } from '@/lib/courseMedia/holeWalk';
import type { CoursePlace } from '@/lib/courseMedia/places';

export function useReviewHoleTags(courseId: string, userId: string | null, items: readonly MediaItem[]) {
  const analysis = useCourseHoleAnalysis(courseId);
  // Brief 160: the Media tab's walk is also the review's tagging catalogue;
  // places remain usable when analysis settles without a hole catalogue.
  const walk = useMemo(() => courseWalkHoles(analysis.data), [analysis.data]);
  const holes = useMemo(() => walk?.holes.map(h => h.hole_no).sort((a, b) => a - b) ?? [], [walk]);
  const pars = useMemo(() => new Map(walk?.holes.filter(h => h.par > 0).map(h => [h.hole_no, h.par]) ?? []), [walk]);
  const ready = analysis.isSuccess || analysis.isError;
  const [places, setPlaces] = useState<Record<string, CoursePlace>>({});
  const shots = items.filter(item => item.type === 'image' || item.type === 'video');
  const [assignments, setAssignments] = useState<Record<string, number>>({});
  const metadata = useQuery({
    queryKey: ['composer-hole-metadata', courseId, userId, shots.map(p => p.id).join('|')],
    enabled: !!userId && holes.length > 0 && shots.length > 0,
    queryFn: async () => Object.fromEntries(await Promise.all(shots.map(async shot => {
      const exif = shot.type === 'video' ? { ...EMPTY_PHOTO_EXIF } : await composerPhotoMetadata(shot.file, shot.uploadedUrl);
      return [shot.id, { exif }];
    }))),
    staleTime: Infinity,
  });
  const capture = (): ComposerHoleJob | undefined => {
    const livePlaces = Object.fromEntries(shots.filter(p => places[p.id] != null).map(p => [p.id, places[p.id]]));
    if (!holes.length && !Object.keys(livePlaces).length) return undefined;
    const live = Object.fromEntries(shots.filter(p => assignments[p.id] != null && holes.includes(assignments[p.id])).map(p => [p.id, assignments[p.id]]));
    return { courseId, assignments: live, places: livePlaces, knownHoles: [...holes], proofScoreId: null };
  };
  return { holes, pars, ready, shots, assignments, places,
    assign: (id: string, hole: number) => { if (!holes.includes(hole)) return; setAssignments(prev => ({ ...prev, [id]: hole })); setPlaces(prev => { const next = { ...prev }; delete next[id]; return next; }); },
    assignPlace: (id: string, place: CoursePlace) => { setPlaces(prev => ({ ...prev, [id]: place })); setAssignments(prev => { const next = { ...prev }; delete next[id]; return next; }); },
    unassign: (id: string) => { setAssignments(prev => { const next = { ...prev }; delete next[id]; return next; }); setPlaces(prev => { const next = { ...prev }; delete next[id]; return next; }); },
    metadata: metadata.data ?? {}, capture };
}