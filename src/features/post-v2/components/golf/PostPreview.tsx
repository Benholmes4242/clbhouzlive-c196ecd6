/** PREVIEW — the REAL feed card (components/feed/FeedCard) rendered with the
 * draft, full screen, sliding in from the right. No hand-built lookalike:
 * actor, course, caption, media, hole chips and "with" names all go through
 * the card's own props. Back unmounts nothing in the composer underneath.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { ChevronLeft } from 'lucide-react';
import { FeedCard } from '@/components/feed/FeedCard';
import { generateStreamHlsUrl } from '@/config/cloudflareStream';
import type { FeedPost } from '@/components/media-system/types/media';
import { holeMediaKey } from '@/lib/courseMedia/holePhotoData';
import type { StageCourse, StageMediaItem } from '../../hooks/useStageComposer';
import { isHoleTag, type ShotTag, type SlideTag, type WithCandidate } from '../../lib/golfPostRules';
import { GP } from './golfPageTokens';
import { ShareFooter } from './ShareFooter';

const noop = () => {};

export function buildDraftFeedPost(d: {
  caption: string; media: StageMediaItem[]; course: StageCourse | null;
  actor: { id: string; type: 'personal' | 'business'; name: string; avatarUrl: string | null; username: string | null }; userId: string;
}): FeedPost {
  return {
    id: 'draft-preview', userId: d.userId, actorType: d.actor.type, actorId: d.actor.id,
    username: d.actor.username ?? '', displayName: d.actor.name, avatarUrl: d.actor.avatarUrl ?? '', isVerified: false,
    creatorRelation: 'none', caption: d.caption,
    mediaItems: d.media.map((m, i) => ({
      id: m.id, type: m.type, width: m.naturalWidth ?? 1080, height: m.naturalHeight ?? 1350, displayOrder: i,
      ...(m.type === 'image'
        ? { imageUrl: m.previewUrl }
        : m.streamId
          // Edit mode: the real engine plays the stream exactly as in the feed.
          ? { hlsUrl: generateStreamHlsUrl(m.streamId), thumbnailUrl: m.posterUrl ?? undefined }
          // New local video: the blob plays through InlineVideo's local branch.
          : { mp4Url: m.previewUrl, thumbnailUrl: m.posterUrl ?? undefined }),
    })),
    createdAt: new Date().toISOString(), likeCount: 0, commentCount: 0, shareCount: 0, review: null, isReview: false,
    isLikedByMe: false, isFollowedByMe: true, courseName: d.course?.name, courseId: d.course?.id, courseCountry: d.course?.country ?? undefined,
  };
}

/** Local blob videos carry no naturalWidth/Height, so the card would frame
 * them at the 1080×1350 fallback and crop a portrait clip. When Preview
 * opens, probe each blob video's real dimensions from its metadata and hold
 * the card until every probe resolves — or 1500ms at most, keeping the
 * fallback for any still unknown. Dimensions stay local to the preview;
 * composer state is never written. */
function useProbedVideoDims(post: FeedPost, open: boolean): Record<string, { w: number; h: number }> | null {
  const [dims, setDims] = useState<Record<string, { w: number; h: number }> | null>(null);
  useEffect(() => {
    if (!open) { setDims(null); return; }
    const videos = post.mediaItems.filter((m) => m.type === 'video' && typeof (m as { mp4Url?: string }).mp4Url === 'string' && (m as { mp4Url?: string }).mp4Url!.startsWith('blob:'));
    if (videos.length === 0) { setDims({}); return; }
    let cancelled = false;
    const result: Record<string, { w: number; h: number }> = {};
    const pending = new Set(videos.map((v) => v.id));
    const finish = (id: string) => {
      pending.delete(id);
      if (pending.size === 0 && !cancelled) setDims({ ...result });
    };
    const timer = setTimeout(() => { for (const v of videos) finish(v.id); }, 1500);
    const probes: HTMLVideoElement[] = [];
    for (const v of videos) {
      const el = document.createElement('video');
      el.preload = 'metadata';
      el.muted = true;
      el.playsInline = true;
      el.src = (v as { mp4Url?: string }).mp4Url!;
      el.onloadedmetadata = () => {
        if (el.videoWidth > 0 && el.videoHeight > 0) result[v.id] = { w: el.videoWidth, h: el.videoHeight };
        finish(v.id);
      };
      el.onerror = () => finish(v.id);
      probes.push(el);
    }
    return () => {
      cancelled = true;
      clearTimeout(timer);
      for (const el of probes) {
        el.onloadedmetadata = null;
        el.onerror = null;
        el.removeAttribute('src');
        try { el.load(); } catch { /* ignore */ }
      }
    };
  }, [open, post]);
  return dims;
}

/** PV1 — the composer's own Share footer, pinned at the bottom of the
 * preview. Optional so existing callers/tests without it render unchanged. */
export interface PreviewShare {
  label: string; subLine: string; disabled: boolean; busy: boolean; onShare: () => void;
}

export function PostPreview({ open, onBack, post, tags, pars, withPeople, share }: {
  open: boolean; onBack: () => void; post: FeedPost; tags: Record<string, ShotTag>; pars: ReadonlyMap<number, number>; withPeople: WithCandidate[];
  share?: PreviewShare;
}) {
  const videoDims = useProbedVideoDims(post, open);
  // Brief 134 §7: the OS back closes the preview (one stack with the sheets).
  const backRef = useRef(onBack); backRef.current = onBack;
  useEffect(() => {
    if (!open) return;
    const entry = pushSheetEntry(() => backRef.current());
    return () => releaseSheetEntry(entry);
  }, [open]);
  // Brief 134 §7: the header clears the islands by 8px, measured from the island bottom.
  const [islandBottom, setIslandBottom] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const read = () => { const el = document.querySelector('[data-island-back]'); setIslandBottom(el ? Math.round(el.getBoundingClientRect().bottom) : null); };
    read(); window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [open]);
  const shownPost = useMemo(() => {
    if (!videoDims) return post;
    let changed = false;
    const mediaItems = post.mediaItems.map((m) => {
      const d = videoDims[m.id];
      if (!d) return m;
      changed = true;
      return { ...m, width: d.w, height: d.h };
    });
    return changed ? { ...post, mediaItems } : post;
  }, [post, videoDims]);
  const slideTags = useMemo(() => {
    const m = new Map<string, SlideTag>();
    for (const item of post.mediaItems) {
      const t = tags[item.id];
      if (!t) continue;
      m.set(holeMediaKey(item), isHoleTag(t) ? { hole: t.hole, par: pars.get(t.hole) ?? null } : { place: t.place });
    }
    return m;
  }, [post.mediaItems, tags, pars]);
  /* PREVIEW_FIX_2 — the card must be touchable so the carousel's swipe and
     dots work; the actions stay inert through their no-op handlers. The one
     remaining escape hatch is real anchors inside the card (course band,
     names, "with" people, hole chips): capture-phase guard keeps any tap on
     an a[href] from navigating away from the composer. */
  const guardLinkClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && typeof t.closest === 'function' && t.closest('a[href]')) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  return (
    <div data-testid="post-preview" aria-hidden={!open} style={{
      position: 'fixed', inset: 0, background: GP.canvas, zIndex: 1,
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      transform: open ? 'none' : 'translateX(100%)', transition: 'transform 280ms cubic-bezier(.2,.8,.2,1)',
      pointerEvents: open ? 'auto' : 'none',
    }}>
      <div data-preview-header style={{ flex: 'none', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', boxSizing: 'border-box', padding: 'max(env(safe-area-inset-top), 47px) 16px 6px', minHeight: islandBottom != null ? islandBottom + 8 : undefined }}>
        <button type="button" aria-label="Back" onClick={onBack} style={{ width: 40, height: 40, borderRadius: '50%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', placeItems: 'center', background: 'transparent', border: 0, cursor: 'pointer' }}>
          <ChevronLeft size={22} color={GP.ink} />
        </button>
        <span style={{ fontSize: 15, fontWeight: 700, color: GP.ink }}>Preview</span>
        <span style={{ width: 40 }} />
      </div>
      {/* The card scrolls above the pinned footer on small phones (PV1). */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {open && videoDims && (
          <div style={{ marginTop: 8 }} onClickCapture={guardLinkClick}>
            <FeedCard
              post={shownPost} liked={false} likeCount={0} commentCount={0}
              onLike={noop} onComment={noop} onShare={noop} onOpenMedia={noop} onProfile={noop}
              isActive mountVideo
              playedWith={withPeople.map((p) => ({ userId: p.id, name: p.name, avatarUrl: p.avatarUrl }))}
              slideTags={slideTags}
            />
          </div>
        )}
      </div>
      {share && (
        <ShareFooter
          label={share.label}
          subLine={share.subLine}
          disabled={share.disabled}
          busy={share.busy}
          onShare={share.onShare}
        />
      )}
    </div>
  );
}
