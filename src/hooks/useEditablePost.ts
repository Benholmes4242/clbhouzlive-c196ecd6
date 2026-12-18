// useEditablePost — fetches a post + its media + tagged courses for the
// composer's edit mode. Gated on canManage: personal posts require the
// caller to be the author; business posts require owner/admin membership.
//
// Brief 2A: read-only shape; mutations live in useUpdatePost.

import type { ShotTagChoice } from '@/features/post-v2/lib/shotTagWrites';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { orderEditCourseIds } from '@/features/post-v2/lib/editCourses';

/**
 * AUDIENCE COPY RULE — READ BEFORE BUILDING ANY VISIBILITY PICKER.
 *
 * BRIEF_TOUR_OVERVIEW_UPCOMING_HERO, ruling 3. This enum mirrors the DB
 * post_visibility type. It governs WHO SEES THE POST IN THE FEED. It does not
 * protect the FILE: every image and video lives at a bare permanent CDN url
 * outside Supabase, unsigned, retrievable by anyone holding that url.
 *
 * So audience copy MAY NOT use "only", "private", or any word implying the
 * file is restricted, unless signed urls exist by then. If it ever needs
 * saying to a member, it says exactly what is true: who sees the post in the
 * feed. "Friends only" was wrong twice - 'followers' is not friendship, and
 * "only" claimed a restriction nothing enforces.
 *
 * Today there is NO member-facing picker at all: every post is created with
 * 'anyone' (usePostSubmit.ts), so no member has ever been offered an
 * alternative or promised anything.
 */
export type EditablePostVisibility = 'anyone' | 'followers' | 'private';

export interface EditablePostMedia {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  posterUrl: string | null;
  streamId: string | null;
  width: number | null;
  height: number | null;
  /** When null, recrop must be disabled in the UI ("Original unavailable"). */
  originalMediaUrl: string | null;
  displayOrder: number;
  holeNo?: number | null;
  shotTag?: ShotTagChoice | null;
  studioEdits?: Record<string, unknown>;
}

export interface EditablePostCourse {
  courseId: string;
  courseName: string;
  country: string | null;
  subCountry: string | null;
  thumbnail: string | null;
  displayOrder: number;
}

export interface EditablePost {
  id: string;
  caption: string;
  visibility: EditablePostVisibility;
  actorType: 'personal' | 'business';
  actorId: string;
  userId: string;
  /** Posts auto-shared from a review can't be edited via the generic composer. */
  sourceReviewId: string | null;
  media: EditablePostMedia[];
  courses: EditablePostCourse[];
  /** Brief 219: false when the course read failed. An edit save then leaves
   *  course_id, tagged_course_ids and post_courses untouched. */
  coursesLoaded: boolean;
  /** Resolved server-side: post owner OR (business) owner/admin of actor_id. */
  canManage: boolean;
  /** Set when the post exists but the viewer can't manage it. */
  blockedReason: 'not-owner' | 'review-derived' | null;
}

export function useEditablePost(postId: string | null | undefined) {
  const { session } = useSupabaseSession();
  const viewerId = session?.user?.id ?? null;

  return useQuery({
    queryKey: ['editable-post', postId, viewerId],
    enabled: !!postId && !!viewerId,
    staleTime: 30 * 1000,
    queryFn: async (): Promise<EditablePost | null> => {
      if (!postId || !viewerId) return null;

      const { data: post, error: postError } = await supabase
        .from('posts')
        .select(
          'id, user_id, content, visibility, actor_type, actor_id, source_review_id, course_id, tagged_course_ids',
        )
        .eq('id', postId)
        .maybeSingle();

      if (postError) throw postError;
      if (!post) return null;

      // Ownership / management check (BIZ_POSTS_V1). Personal posts need the
      // author. Business posts need a current owner/admin of actor_id, or the
      // author while they're still owner/admin/editor of it — leaving the
      // team ends the author's access.
      let canManage = false;
      if (post.actor_type === 'business' && post.actor_id) {
        const { data: membership } = await supabase
          .from('business_members')
          .select('role')
          .eq('business_id', post.actor_id)
          .eq('user_profile_id', viewerId)
          .maybeSingle();
        const role = membership?.role as string | undefined;
        canManage =
          (!!role && ['owner', 'admin'].includes(role)) ||
          (post.user_id === viewerId && !!role && ['owner', 'admin', 'editor'].includes(role));
      } else {
        canManage = post.user_id === viewerId;
      }

      // Review-derived posts are managed from the review, not here.
      if (post.source_review_id) {
        return {
          id: post.id,
          caption: post.content ?? '',
          visibility: (post.visibility as EditablePostVisibility) ?? 'anyone',
          actorType: (post.actor_type as 'personal' | 'business') ?? 'personal',
          actorId: post.actor_id ?? post.user_id,
          userId: post.user_id,
          sourceReviewId: post.source_review_id,
          media: [],
          courses: [],
          coursesLoaded: false,
          canManage: false,
          blockedReason: 'review-derived',
        };
      }

      if (!canManage) {
        return {
          id: post.id,
          caption: post.content ?? '',
          visibility: (post.visibility as EditablePostVisibility) ?? 'anyone',
          actorType: (post.actor_type as 'personal' | 'business') ?? 'personal',
          actorId: post.actor_id ?? post.user_id,
          userId: post.user_id,
          sourceReviewId: null,
          media: [],
          courses: [],
          coursesLoaded: false,
          canManage: false,
          blockedReason: 'not-owner',
        };
      }

      const [{ data: mediaRows, error: mediaError }, { data: courseRows, error: courseError }] =
        await Promise.all([
          supabase
            .from('post_media')
            .select(
              'id, media_url, media_type, poster_url, stream_id, media_width, media_height, original_media_url, display_order, created_at, hole_no, studio_edits',
            )
            .eq('post_id', post.id)
            .order('display_order', { ascending: true })
            .order('created_at', { ascending: true }),
          supabase
            .from('post_courses')
            .select('course_id, display_order')
            .eq('post_id', post.id)
            .order('display_order', { ascending: true }),
        ]);

      if (mediaError) throw mediaError;

      const media: EditablePostMedia[] = (mediaRows ?? []).map((row: any, idx: number) => ({
        id: row.id,
        mediaUrl: row.media_url,
        holeNo: row.hole_no ?? null,
        shotTag: row.studio_edits?.shotTag ?? null,
        studioEdits: row.studio_edits ?? {},
        mediaType: (row.media_type === 'video' ? 'video' : 'image') as 'image' | 'video',
        posterUrl: row.poster_url ?? null,
        streamId: row.stream_id ?? null,
        width: row.media_width ?? null,
        height: row.media_height ?? null,
        originalMediaUrl: row.original_media_url ?? null,
        displayOrder: typeof row.display_order === 'number' ? row.display_order : idx,
      }));

      // Brief 219: the composer saves a post's course on the post itself, so
      // read it from there first (tagged order, then course_id), then any
      // post_courses rows not already listed (older posts). A failed course
      // read does not fail the edit: it marks the courses as not loaded so the
      // save cannot clear them.
      let courses: EditablePostCourse[] = [];
      let coursesLoaded = !courseError;
      if (coursesLoaded) {
        const ids = orderEditCourseIds(
          (post as { tagged_course_ids?: string[] | null }).tagged_course_ids,
          (post as { course_id?: string | null }).course_id,
          ((courseRows ?? []) as Array<{ course_id: string | null }>).map((r) => r.course_id),
        );
        if (ids.length > 0) {
          const { data: courseData, error: courseDataError } = await supabase
            .from('golf_courses')
            .select('id, name, country, sub_country, thumbnail_image')
            .in('id', ids);
          if (courseDataError) coursesLoaded = false;
          else {
            const byId = new Map(((courseData ?? []) as Array<{ id: string; name: string | null; country: string | null; sub_country: string | null; thumbnail_image: string | null }>).map((c) => [c.id, c]));
            courses = ids.flatMap((id) => {
              const c = byId.get(id);
              return c ? [{ courseId: id, courseName: c.name ?? '', country: c.country ?? null, subCountry: c.sub_country ?? null, thumbnail: c.thumbnail_image ?? null, displayOrder: 0 }] : [];
            }).map((c, displayOrder) => ({ ...c, displayOrder }));
          }
        }
      }

      return {
        id: post.id,
        caption: post.content ?? '',
        visibility: (post.visibility as EditablePostVisibility) ?? 'anyone',
        actorType: (post.actor_type as 'personal' | 'business') ?? 'personal',
        actorId: post.actor_id ?? post.user_id,
        userId: post.user_id,
        sourceReviewId: null,
        media,
        courses,
        coursesLoaded,
        canManage: true,
        blockedReason: null,
      };
    },
  });
}
