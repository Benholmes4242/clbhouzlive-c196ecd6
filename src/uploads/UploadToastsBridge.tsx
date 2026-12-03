// Upload toasts bridge - shows toast notifications for upload events
// Also handles cache invalidation when uploads complete

import { createElement, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { appNavigate } from '@/lib/appNavigate';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import { uploadEventBus } from './uploadEventBus';
import { postKeys } from '@/queryKeys/posts';
import {
  invalidateDiscoverMoments,
  invalidateDiscoverPrompt,
  invalidateDiscoverReviews,
} from '@/components/explore-tab-new/courseled/discoverQueryKeys';
import { deleteDraft } from '@/services/drafts/draftService';
import { uploadManager } from './UploadManager';
import { triggerHaptic } from '@/lib/ui/haptics';
// Brief 95: local equivalents of date-fns format 'EEE d MMM' and 'HH:mm'
// (en-US default locale), so date-fns stays out of launch.
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatDayMonth = (d: Date) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`;
const p2 = (n: number) => String(n).padStart(2, '0');
export const formatHourMinute = (d: Date) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
import { refreshAuthorPosts } from '@/features/post-v2/lib/refreshAuthorPosts';


const TOAST_DURATION_ERROR_MS = 4000;

export function UploadToastsBridge() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const offEnqueued = uploadEventBus.on('upload:enqueued', (_evt) => {
      // No toast on enqueue — banner already reflects queued state.
    });

    const offComplete = uploadEventBus.on('upload:complete', (evt) => {
      // Toast copy per kind.
      if (evt.isScheduled) {
        toast.success('Post scheduled', {
          description: evt.scheduledAt
            ? `Goes live ${formatDayMonth(new Date(evt.scheduledAt))} at ${formatHourMinute(new Date(evt.scheduledAt))}`
            : undefined,
          icon: createElement(Clock, { size: 17, strokeWidth: 1.9 }),
          duration: 4000,
        });
      } else if (evt.uploadType === 'review') {
        toast.success('Your review is live', { duration: 4000 });
        triggerHaptic('success');
      } else {
        const postId = evt.postId;
        toast.success('Your post is live', {
          duration: 4000,
          action: postId ? { label: 'View', onClick: () => appNavigate(`/post/${postId}`) } : undefined,
        });
        triggerHaptic('success');
      }

      // Scheduled list refresh.
      if (evt.isScheduled) {
        queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
        queryClient.invalidateQueries({ queryKey: ['scheduled-posts-count'] });
      }

      // Author-scoped post lists / counts.
      if (evt.actorType && evt.actorId) {
        if (!evt.isScheduled && evt.uploadType === 'post') {
          void refreshAuthorPosts(queryClient, evt.actorType, evt.actorId);
        }
        queryClient.invalidateQueries({
          queryKey: postKeys.actorPosts(evt.actorType, evt.actorId),
        });
        queryClient.invalidateQueries({
          queryKey: postKeys.actorPostsCount(evt.actorType, evt.actorId),
        });
      }

      queryClient.invalidateQueries({ queryKey: postKeys.trending() });

      // Real feed query keys (the ones the feeds actually use).
      queryClient.invalidateQueries({ queryKey: ['videos-feed'] });
      queryClient.invalidateQueries({ queryKey: ['friends-feed'] });
      queryClient.invalidateQueries({ queryKey: ['media-feed'] });

      /**
       * DISCOVER (BRIEF_DISCOVER_REFRESH_POLICY §3b). This is the right moment,
       * not createPost: a post is inserted as `processing` and only becomes
       * `published` with its media rows once finalizePost runs, and Moments
       * reads published posts that hold media. Scheduled posts are not live
       * yet, so they invalidate nothing.
       */
      if (!evt.isScheduled) {
        if (evt.uploadType === 'review') invalidateDiscoverReviews(queryClient);
        else invalidateDiscoverMoments(queryClient);
        // The prompt row asks for a photo of a course; it now has one.
        invalidateDiscoverPrompt(queryClient);
      }

      // Legacy CustomEvent — recentMediaListener + a few hooks still listen.
      if (!evt.isScheduled && evt.uploadType !== 'review' && evt.postId) {
        try {
          window.dispatchEvent(
            new CustomEvent('postCompleted', {
              detail: { optimisticId: null, realPost: { id: evt.postId } },
            }),
          );
        } catch (err) {
          console.warn('[UploadToastsBridge] postCompleted dispatch failed:', err);
        }
      }

      // Delete the resumed draft (if any).
      const job = uploadManager.getJob(evt.jobId);
      const draftId = (job as any)?.draftId as string | undefined;
      if (draftId) {
        void deleteDraft(draftId).catch((err) =>
          console.warn('[UploadToastsBridge] deleteDraft failed:', err),
        );
      }
    });

    const offFailed = uploadEventBus.on('upload:failed', (evt) => {
      toast.error('Upload failed', {
        description: evt.error || 'Tap to retry',
        duration: TOAST_DURATION_ERROR_MS,
      });
    });

    return () => {
      offEnqueued();
      offComplete();
      offFailed();
    };
  }, [queryClient]);

  return null;
}
