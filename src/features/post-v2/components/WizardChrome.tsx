/** Post-only hero/islands. Mirrors IslandBackCapsule markup/folding without
 * registering overlay titles in the route's global back-name store. Posters
 * use the existing videoPoster pipeline; no playback or upload ownership. */
import { useEffect, useRef, useState, type ChangeEvent, type RefObject } from 'react';
import { Camera, Images } from 'lucide-react';
export { WizardIslands } from './WizardIslands';
import { extractPoster, getCachedPoster } from '../lib/videoPoster';
import { fallbackPoster, PlayGlyph, StillShimmer } from './SlideThumb';
import type { StageMediaItem } from '../hooks/useStageComposer';
import { wizardMediaTitle } from '../lib/wizardPresentation';

/** Brief 171: the plain title retains the hero's fold observer; the exported
 * legacy hero remains available to direct callers without changing its look. */
export function WizardHead({ name, media, onFold }: { name: string; media: StageMediaItem[]; onFold: (past: boolean) => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const title = titleRef.current;
    if (!title || typeof IntersectionObserver === 'undefined') return;
    const root = title.closest('.pw-scroll');
    const sat = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (entry) onFold(!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? sat + 64));
    }, { root, rootMargin: `-${sat + 64}px 0px 0px 0px`, threshold: 0 });
    observer.observe(title);
    return () => observer.disconnect();
  }, [onFold, media.length]);
  return <div className="pw-wizard-head" data-testid="composer-hero"><span className="pw-kicker">{name}</span><h1 ref={titleRef}>{wizardMediaTitle(media)}</h1></div>;
}
export function WizardDropArea({ library, camera, onFiles }: { library: RefObject<HTMLInputElement>; camera: RefObject<HTMLInputElement>; onFiles: (e: ChangeEvent<HTMLInputElement>) => void }) {
  return <div className="pw-drop" data-testid="composer-drop"><span className="pw-drop-icon"><Images size={17}/></span><b>Photos or a video</b><span>Up to 10 photos and videos.</span><div className="pw-drop-actions">
    <div className="pw-input-owner"><button type="button" className="pw-pill" onClick={e => { if (e.target !== library.current) library.current?.click(); }}><Images size={17}/>Library<input ref={library} type="file" accept="image/*,video/*" multiple className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={onFiles}/></button></div>
    <div className="pw-input-owner"><button type="button" className="pw-pill pw-pill-outline" onClick={e => { if (e.target !== camera.current) camera.current?.click(); }}><Camera size={17}/>Camera<input ref={camera} type="file" accept="image/*,video/*" capture="environment" className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={onFiles}/></button></div>
  </div></div>;
}

export function WizardPoster({ item }: { item: StageMediaItem }) {
  const time = item.posterTimestamp;
  const key = time != null ? `${item.id}:cover:${time}` : item.id;
  const [poster, setPoster] = useState<string | null>(() => getCachedPoster(key) ?? item.posterUrl ?? null);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (item.type !== 'video') return;
    let live = true;
    const cached = getCachedPoster(key);
    if (cached || (item.posterUrl && time == null)) { setPoster(cached ?? item.posterUrl ?? null); return; }
    setPoster(null); setPending(true);
    void extractPoster(key, item.previewUrl, time ?? .1).then(url => {
      if (live) { setPoster(url ?? fallbackPoster(item)); setPending(false); }
    });
    return () => { live = false; };
  }, [item.id, item.type, item.previewUrl, item.posterUrl, key, time]);
  return item.type === 'image' ? <img src={item.previewUrl} alt="" /> : poster ? <img src={poster} alt="" /> : pending ? <StillShimmer /> : null;
}
export function WizardMediaButtons({ library, camera, onFiles }: {
  library: RefObject<HTMLInputElement>; camera: RefObject<HTMLInputElement>; onFiles: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return <div className="pw-hero-actions">
    <div className="pw-input-owner"><button type="button" className="pw-pill" onClick={e => { if (e.target !== library.current) library.current?.click(); }}><Images size={16} />Choose from library
      <input ref={library} type="file" accept="image/*,video/*" multiple className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={onFiles} />
    </button></div>
    <div className="pw-input-owner"><button type="button" className="pw-pill pw-pill-outline" onClick={e => { if (e.target !== camera.current) camera.current?.click(); }}><Camera size={16} />Take photo or video
      <input ref={camera} type="file" accept="image/*,video/*" capture="environment" className="pw-anchored-input" tabIndex={-1} aria-hidden="true" onChange={onFiles} />
    </button></div>
  </div>;
}
export function WizardHero({ name, media, onOpen, onFold, library, camera, onFiles, shownId }: {
  name: string; media: StageMediaItem[]; onOpen: () => void; onFold: (past: boolean) => void;
  /** Brief 134 §4: the strip's shown shot; falls back to shot 1 (the cover). */
  shownId?: string | null;
  library: RefObject<HTMLInputElement>; camera: RefObject<HTMLInputElement>; onFiles: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shown = media.find(m => m.id === shownId) ?? media[0] ?? null;
  useEffect(() => {
    const title = titleRef.current;
    if (!title || typeof IntersectionObserver === 'undefined') return;
    const root = title.closest('.pw-scroll');
    const sat = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (entry) onFold(!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? sat + 64));
    }, { root, rootMargin: `-${sat + 64}px 0px 0px 0px`, threshold: 0 });
    observer.observe(title);
    return () => observer.disconnect();
  }, [onFold, media.length]);
  return <div className="pw-hero" data-empty={media.length === 0} data-testid="composer-hero">
    {shown && <HeroLayers item={shown} />}
    <div className="pw-hero-shade" />
    {media.length > 0 && <button type="button" className="pw-hero-open" aria-label="Edit first slide" onClick={onOpen} />}
    <div className="pw-hero-copy"><span className="pw-kicker">{name}</span><h1 ref={titleRef} className="pw-title">{wizardMediaTitle(media)}</h1>
      {!media.length && <WizardMediaButtons library={library} camera={camera} onFiles={onFiles} />}
    </div>
  </div>;
}

/** Brief 134 §4: the new shot crossfades over the previous one for 150ms. */
function HeroLayers({ item }: { item: StageMediaItem }) {
  const [prev, setPrev] = useState<StageMediaItem | null>(null);
  const last = useRef(item);
  useEffect(() => {
    if (last.current.id === item.id) { last.current = item; return; }
    setPrev(last.current); last.current = item;
    const t = setTimeout(() => setPrev(null), 150);
    return () => clearTimeout(t);
  }, [item]);
  return <>
    {prev && <div className="pw-hero-photo" data-hero-prev key={`prev-${prev.id}`}><WizardPoster item={prev} /></div>}
    <div className="pw-hero-photo" data-hero-shown={item.id} data-fading={prev ? 'true' : undefined} key={item.id}>
      <WizardPoster item={item} />
      {item.type === 'video' && <span className="pw-hero-play" aria-hidden="true"><PlayGlyph size={44} /></span>}
    </div>
  </>;
}
