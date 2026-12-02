import type { RestingRect } from '@/lib/media/resolveRestingRect';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import { usesGalleryLayout } from '@/lib/media/galleryLayout';
import './fullscreen-notch.css';

/** Legacy slide-local notch protection stands down for all 79B viewer media;
 * the shared gallery top shade protects chrome without a separate notch band. */
export function FullscreenNotchScrim({ rect }: { rect: RestingRect }) {
  const gallery = useFullscreenFeedStore(s => s.courseGallery);
  const syntheticPosts = useFullscreenFeedStore(s => s.syntheticPosts);
  if (usesGalleryLayout({ courseGallery: gallery, syntheticPosts }) || rect.top !== 0) return null;
  return <div aria-hidden="true" data-fullscreen-notch-scrim className="fullscreen-notch-scrim" />;
}