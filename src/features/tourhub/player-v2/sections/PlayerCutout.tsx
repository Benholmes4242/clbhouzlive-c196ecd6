/** Brief 69: the hero cutout walks the canonical candidate chain on error; when
 * every candidate fails it unmounts and draws nothing (no initials, no box). */
import { useEffect, useMemo, useState } from 'react';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { resolvePlayerAvatarCandidates } from '../../_shared/resolvePlayerAvatar';
export function PlayerCutout({ name, photoUrl, headshotOverride, tour }: { name: string; photoUrl?: string | null; headshotOverride?: string | null; tour: string }) {
  const candidates = useMemo(() => resolvePlayerAvatarCandidates({ name, photoUrl: photoUrl ?? null, tourSlug: tour, headshotOverride: headshotOverride ?? null }), [name, photoUrl, headshotOverride, tour]);
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [candidates]);
  const src = candidates[index];
  if (!src) return null;
  const mask = 'linear-gradient(90deg, transparent 0%, #000 30%), linear-gradient(180deg, #000 72%, transparent 100%)';
  return <img data-player-cutout src={src} alt="" onError={() => setIndex(i => i + 1)} style={{ position: 'absolute', top: CHROME_CLEARANCE, right: -14, height: 240, width: 'auto', WebkitMaskImage: mask, maskImage: mask, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }} />;
}
